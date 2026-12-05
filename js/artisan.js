// 200
let counter1 = document.getElementById("counter1");
let k1 = 0;
let y1 = setInterval(printtest1, 100);
function printtest1() {
    k1 += 2;                                  
    counter1.innerHTML = k1 + "+";
    if (k1 >= 200) {
        clearInterval(y1);
        setTimeout(() => {                     
            k1 = 0;
            y1 = setInterval(printtest1, 100);
        }, 1500);
    }
}
// 1500
let counter2 = document.getElementById("counter2");
let k2 = 0;
let y2 = setInterval(printtest2, 100);
function printtest2(){
    k2 += 15;                                 // 1500 ÷ 100 خطوة = 15
    counter2.innerHTML = k2.toLocaleString() + "+";
    if (k2 >= 1500) {
        clearInterval(y2);
        setTimeout(() => {
            k2 = 0;
            y2 = setInterval(printtest2, 100);
        }, 1500);
    }
}
// 12
let counter3 = document.getElementById("counter3");
let k3 = 0;
let y3 = setInterval(printtest3, 800);     
function printtest3(){
    k3++;                                     
    counter3.innerHTML = k3;
    if (k3 >= 12) {
        clearInterval(y3);
        setTimeout(() => {
            k3 = 0;
            y3 = setInterval(printtest3, 800);
        }, 1500);
    }
}


const scrollTopBtn = document.getElementById("scrollTopBtn");

if (scrollTopBtn) {
    window.addEventListener("scroll", function () {
        if (window.scrollY > 250) {
            scrollTopBtn.style.display = "flex";
        } else {
            scrollTopBtn.style.display = "none";
        }
    });

    scrollTopBtn.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}
// =====================================================
//  If the person is already logged in, skip to home
// =====================================================
if (localStorage.getItem('currentUser')) {
  window.location.href = 'home.html';
}

// =====================================================
//  Shared: switch between Sign up and Log in views
// =====================================================
const signupView = document.getElementById('signupView');
const loginView = document.getElementById('loginView');

function showView(name) {
  signupView.hidden = name !== 'signup';
  loginView.hidden = name !== 'login';
}

// Any link with data-view="..." switches the view
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-view]');
  if (!link) return;
  e.preventDefault();
  showView(link.dataset.view);
});

// =====================================================
//  Shared: localStorage helpers
// =====================================================
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem('users')) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function emailExists(email) {
  return getUsers().some((u) => u.email === email.trim().toLowerCase());
}

// =====================================================
//  Shared: show / hide password buttons
// =====================================================
document.querySelectorAll('.toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Hide' : 'Show';
  });
});

// =====================================================
//  SIGN UP
// =====================================================
const form = document.getElementById('registerForm');
const successMsg = document.getElementById('successMsg');
const strengthBar = document.querySelector('#strength span');
const strengthText = document.getElementById('strengthText');

const fields = {
  fullName: document.getElementById('fullName'),
  phone: document.getElementById('phone'),
  email: document.getElementById('email'),
  password: document.getElementById('password'),
  confirmPassword: document.getElementById('confirmPassword'),
  terms: document.getElementById('terms'),
};

// Remembers which fields the person has already left (blur) or submitted
let touched = {};

// Validation rules: each returns an error message or ''
const validators = {
  fullName(v) {
    v = v.trim();
    if (!v) return 'Full name is required.';
    if (v.length < 3) return 'Name must be at least 3 characters.';
    if (!/^[\p{L}\s'-]+$/u.test(v)) return 'Name can only contain letters.';
    return '';
  },
  phone(v) {
    v = v.trim();
    if (!v) return 'Phone number is required.';
    if (!/^\+?\d{9,15}$/.test(v.replace(/[\s-]/g, ''))) return 'Enter a valid number with 9 to 15 digits.';
    return '';
  },
  email(v) {
    v = v.trim();
    if (!v) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter a valid email like name@example.com.';
    if (emailExists(v)) return 'This email is already registered. Try logging in.';
    return '';
  },
  password(v) {
    if (!v) return 'Password is required.';
    if (v.length < 8) return 'Password must be at least 8 characters.';
    if (!/[a-z]/.test(v) || !/[A-Z]/.test(v)) return 'Use both uppercase and lowercase letters.';
    if (!/\d/.test(v)) return 'Add at least one number.';
    return '';
  },
  confirmPassword(v) {
    if (!v) return 'Please confirm your password.';
    if (v !== fields.password.value) return 'Passwords do not match.';
    return '';
  },
  terms() {
    return fields.terms.checked ? '' : 'You must agree to the terms to continue.';
  },
};

// Show validation result on a field (red / green border + message)
function showResult(name, message) {
  const input = fields[name];
  const group = input.closest('.field');
  document.getElementById(name + 'Error').textContent = message;
  group.classList.toggle('invalid', !!message);
  group.classList.toggle('valid', !message && input.type !== 'checkbox');
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

// Remove red / green state from a field
function clearResult(name) {
  const input = fields[name];
  input.closest('.field').classList.remove('valid', 'invalid');
  document.getElementById(name + 'Error').textContent = '';
  input.removeAttribute('aria-invalid');
}

// Validate one field.
// quiet = true  -> turn green as soon as it passes, but don't show an error
//                  until the person has left the field once.
function validateField(name, { quiet = false } = {}) {
  const input = fields[name];
  const value = input.type === 'checkbox' ? input.checked : input.value;
  const message = validators[name](value);

  if (quiet && message && !touched[name]) {
    clearResult(name);
    return false;
  }

  showResult(name, message);
  return !message;
}

// Password strength meter
function updateStrength(v) {
  let score = 0;
  if (v.length >= 8) score++;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  if (v.length >= 12) score++;

  const levels = [
    { w: '0%',   c: 'transparent', t: '' },
    { w: '25%',  c: '#a8473a', t: 'Weak' },
    { w: '50%',  c: '#c98a2e', t: 'Fair' },
    { w: '75%',  c: '#8a9a4b', t: 'Good' },
    { w: '100%', c: '#5d7a4f', t: 'Strong' },
  ];
  const level = levels[v ? Math.min(Math.max(score - 1, 1), 4) : 0];
  strengthBar.style.width = level.w;
  strengthBar.style.background = level.c;
  strengthText.textContent = level.t ? 'Password strength: ' + level.t : '';
}

// Events
Object.keys(fields).forEach((name) => {
  const input = fields[name];
  const isCheckbox = input.type === 'checkbox';

  // When the person leaves the field: show the real result (error or green)
  input.addEventListener('blur', () => {
    if (isCheckbox) return;
    touched[name] = true;
    validateField(name);
  });

  // While typing: turn green as soon as the field passes validation
  input.addEventListener(isCheckbox ? 'change' : 'input', () => {
    if (isCheckbox) touched[name] = true;

    if (name === 'password') {
      updateStrength(input.value);
      // The confirm field depends on the password, so re-check it too
      if (fields.confirmPassword.value) validateField('confirmPassword', { quiet: true });
    }

    validateField(name, { quiet: true });
  });
});

// Sign up submit
form.addEventListener('submit', (e) => {
  e.preventDefault();
  successMsg.textContent = '';

  // On submit every field counts as touched, so all errors show
  Object.keys(fields).forEach((name) => (touched[name] = true));
  const allValid = Object.keys(fields).map((name) => validateField(name)).every(Boolean);

  if (!allValid) {
    const firstInvalid = form.querySelector('.field.invalid input');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  // Save the new user in localStorage
  const users = getUsers();
  users.push({
    fullName: fields.fullName.value.trim(),
    phone: fields.phone.value.trim(),
    email: fields.email.value.trim().toLowerCase(),
    password: fields.password.value,
  });
  saveUsers(users);

  // Put the non-sensitive data in the URL of the same page
  const params = new URLSearchParams({
    fullName: fields.fullName.value.trim(),
    phone: fields.phone.value.trim(),
    email: fields.email.value.trim(),
  });
  history.pushState(null, '', '?' + params.toString());

  successMsg.innerHTML = 'Account created successfully ✔ <a href="#" data-view="login">Log in now</a>';

  form.reset();
  touched = {};
  updateStrength('');
  form.querySelectorAll('.field').forEach((f) => f.classList.remove('valid', 'invalid'));
  form.querySelectorAll('.toggle').forEach((b) => (b.textContent = 'Show'));
});

// =====================================================
//  LOG IN
// =====================================================
const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const loginSuccessMsg = document.getElementById('loginSuccessMsg');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Show / clear an error under an input (uses the input id + "Error")
// Empty message = green border, message = red border
function setError(input, message) {
  const group = input.closest('.field');
  document.getElementById(input.id + 'Error').textContent = message;
  group.classList.toggle('invalid', !!message);
  group.classList.toggle('valid', !message);
}

// Remove red / green state from a login field
function clearLoginField(input) {
  input.closest('.field').classList.remove('valid', 'invalid');
  document.getElementById(input.id + 'Error').textContent = '';
}

// While typing: green as soon as the value passes the basic check
loginEmail.addEventListener('input', () => {
  loginSuccessMsg.textContent = '';
  if (emailPattern.test(loginEmail.value.trim())) {
    setError(loginEmail, '');
  } else {
    clearLoginField(loginEmail);
  }
});

loginPassword.addEventListener('input', () => {
  loginSuccessMsg.textContent = '';
  if (loginPassword.value.length > 0) {
    setError(loginPassword, '');
  } else {
    clearLoginField(loginPassword);
  }
});

// Log in submit
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  loginSuccessMsg.textContent = '';

  const email = loginEmail.value.trim().toLowerCase();
  const password = loginPassword.value;
  let valid = true;

  // Basic checks
  if (!email) {
    setError(loginEmail, 'Email is required.');
    valid = false;
  } else if (!emailPattern.test(email)) {
    setError(loginEmail, 'Enter a valid email like name@example.com.');
    valid = false;
  }

  if (!password) {
    setError(loginPassword, 'Password is required.');
    valid = false;
  }

  if (!valid) return;

  // 1) Is the email registered?
  const user = getUsers().find((u) => u.email === email);
  if (!user) {
    setError(loginEmail, 'No account found with this email. Please sign up first.');
    loginEmail.focus();
    return;
  }

  // 2) Is the password correct?
  if (user.password !== password) {
    setError(loginPassword, 'Incorrect password.');
    loginPassword.focus();
    return;
  }

  // Success: remember who is logged in (without the password)
  localStorage.setItem('currentUser', JSON.stringify({
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
  }));

  setError(loginEmail, '');
  setError(loginPassword, '');
  loginSuccessMsg.textContent = 'Welcome back, ' + user.fullName + ' ✔';

  // Go to the home page
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 800);
});