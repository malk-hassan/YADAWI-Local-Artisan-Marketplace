document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("contactForm");

    const userName = document.getElementById("userName");
    const userEmail = document.getElementById("userEmail");
    const subject = document.getElementById("subject");
    const message = document.getElementById("message");

    const nameError = document.getElementById("nameError");
    const emailError = document.getElementById("emailError");
    const subjectError = document.getElementById("subjectError");
    const messageError = document.getElementById("messageError");
    const formSuccess = document.getElementById("formSuccess");

    
    function showError(input, errorElement, msg) {
        errorElement.textContent = msg;
        input.classList.add("input-error");
        input.classList.remove("input-valid");
    }

    function showValid(input, errorElement) {
        errorElement.textContent = "";
        input.classList.remove("input-error");
        input.classList.add("input-valid");
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function validateName() {
        const value = userName.value.trim();
        if (value === "") {
            showError(userName, nameError, "Please enter your name.");
            return false;
        }
        if (value.length < 3) {
            showError(userName, nameError, "Name must be at least 3 characters.");
            return false;
        }
        showValid(userName, nameError);
        return true;
    }

    function validateEmail() {
        const value = userEmail.value.trim();
        if (value === "") {
            showError(userEmail, emailError, "Please enter your email.");
            return false;
        }
        if (!isValidEmail(value)) {
            showError(userEmail, emailError, "Please enter a valid email address.");
            return false;
        }
        showValid(userEmail, emailError);
        return true;
    }

    function validateSubject() {
        const value = subject.value.trim();
        if (value === "") {
            showError(subject, subjectError, "Please enter a subject.");
            return false;
        }
        if (value.length < 4) {
            showError(subject, subjectError, "Subject must be at least 4 characters.");
            return false;
        }
        showValid(subject, subjectError);
        return true;
    }

    function validateMessage() {
        const value = message.value.trim();
        if (value === "") {
            showError(message, messageError, "Please enter your message.");
            return false;
        }
        if (value.length < 10) {
            showError(message, messageError, "Message must be at least 10 characters.");
            return false;
        }
        showValid(message, messageError);
        return true;
    }

    userName.addEventListener("input", validateName);
    userEmail.addEventListener("input", validateEmail);
    subject.addEventListener("input", validateSubject);
    message.addEventListener("input", validateMessage);


    form.addEventListener("submit", function (e) {
        e.preventDefault();

        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isSubjectValid = validateSubject();
        const isMessageValid = validateMessage();

        if (isNameValid && isEmailValid && isSubjectValid && isMessageValid) {
            formSuccess.textContent = "Message sent. We will reply soon!";
            formSuccess.style.display = "block";

            form.reset();
            [userName, userEmail, subject, message].forEach((field) => {
                field.classList.remove("input-valid");
            });

            setTimeout(() => {
                formSuccess.style.display = "none";
            }, 3000);
        } else {
            formSuccess.style.display = "none";
        }
    });
});

const scrollTopBtn = document.getElementById("scrollTopBtn");

window.addEventListener("scroll", function () {
  if (window.scrollY > 250) {
    scrollTopBtn.style.display = "flex";
    scrollTopBtn.style.alignItems = "center";
    scrollTopBtn.style.justifyContent = "center";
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
