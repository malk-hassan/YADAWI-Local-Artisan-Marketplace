
// ================= SCROLL TO TOP =================

const scrollTopBtn = document.getElementById("scrollTopBtn");

if (scrollTopBtn) {
    window.addEventListener("scroll", function () {
        scrollTopBtn.style.display =
            window.scrollY > 250 ? "flex" : "none";
    });

    scrollTopBtn.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}


// ================= COUNTERS =================

function startCounter(id, target, step, interval, plus = false) {
    const counter = document.getElementById(id);

    if (!counter) return;

    let count = 0;

    setInterval(function () {
        if (count >= target) {
            count = 0; // وصل للحد، يبدأ من الأول
        } else {
            count = Math.min(count + step, target);
        }

        counter.textContent =
            count.toLocaleString() + (plus ? "+" : "");

    }, interval);
}

startCounter("counter1", 200, 2, 100, true);
startCounter("counter2", 1500, 15, 100, true);
startCounter("counter3", 12, 1, 800);
startCounter("counter4", 5000, 50, 100);


// ================= CART SETTINGS =================

const FREE_SHIPPING_MIN = 100;
const SHIPPING_FEE = 10;

const money = n => "$" + Number(n).toFixed(2);


// ================= CART STORAGE =================

function getCart() {
    try {
        return JSON.parse(localStorage.getItem("cart") || "[]");
    } catch (error) {
        return [];
    }
}

function findProduct(id) {
    if (typeof products === "undefined") return undefined;

    return products.find(p => Number(p.id) === Number(id));
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart));
    render();
}


// ================= CART BADGE =================

function updateBadge(count) {
    document.querySelectorAll(".nav-icon .icon-count").forEach(badge => {
        badge.textContent = count;
    });
}


// ================= CHANGE QUANTITY =================

function changeQty(id, delta) {
    const cart = getCart();

    const item = cart.find(i => Number(i.id) === Number(id));
    const product = findProduct(id);

    if (!item || !product) return;

    item.qty = Math.min(
        product.stock,
        Math.max(1, Number(item.qty) + delta)
    );

    saveCart(cart);
}


// ================= REMOVE ITEM =================

function removeItem(id) {
    const element = document.querySelector(
        `.cart-item[data-id="${id}"]`
    );

    function done() {
        const cart = getCart().filter(
            item => Number(item.id) !== Number(id)
        );

        saveCart(cart);
    }

    if (element) {
        element.classList.add("removing");
        setTimeout(done, 250);
    } else {
        done();
    }
}


// ================= RENDER CART =================

function render() {
    const list = document.getElementById("cartItems");

    // لو الصفحة مش صفحة السلة، نحدث العدد فقط
    const cart = getCart().filter(item => findProduct(item.id));

    const count = cart.reduce(
        (total, item) => total + Number(item.qty || 0),
        0
    );

    updateBadge(count);

    if (!list) return;

    const summary = document.getElementById("cartSummary");
    const continueBtn = document.getElementById("continueBtn");

    if (cart.length === 0) {
        list.innerHTML = `
            <div class="empty">
                <h2>Your cart is empty</h2>
                <p>Discover handmade pieces from local artisans.</p>
                <a href="shop.html" class="cart-btn">
                    Start Shopping
                </a>
            </div>
        `;

        if (summary) summary.style.display = "none";

        if (continueBtn) continueBtn.style.display = "none";

        return;
    }

    if (summary) summary.style.display = "";

    if (continueBtn) continueBtn.style.display = "";

    let subtotal = 0;

    list.innerHTML = cart.map(item => {
        const product = findProduct(item.id);

        const line = product.price * item.qty;

        subtotal += line;

        return `
            <div class="cart-item" data-id="${product.id}">

                <img class="ci-img"
                     src="${product.images[0]}"
                     alt="${product.name}">

                <div class="ci-info">
                    <h3>${product.name}</h3>
                    <small>by ${product.artisan}</small>
                    <div class="ci-price">${money(product.price)}</div>
                </div>

                <div class="qty">
                    <button
                        onclick="changeQty(${product.id}, -1)"
                        ${item.qty <= 1 ? "disabled" : ""}>
                        −
                    </button>

                    <span>${item.qty}</span>

                    <button
                        onclick="changeQty(${product.id}, 1)"
                        ${item.qty >= product.stock ? "disabled" : ""}>
                        +
                    </button>
                </div>

                <div class="ci-total">
                    ${money(line)}
                </div>

                <button class="ci-remove"
                        onclick="removeItem(${product.id})"
                        aria-label="Remove item">
                    <i class="bi bi-trash"></i>
                </button>

            </div>
        `;
    }).join("");

    const shipping =
        subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;

    const subtotalElement = document.getElementById("sumSubtotal");
    const shippingElement = document.getElementById("sumShipping");
    const totalElement = document.getElementById("sumTotal");
    const shipNote = document.getElementById("shipNote");

    if (subtotalElement) {
        subtotalElement.textContent = money(subtotal);
    }

    if (shippingElement) {
        shippingElement.textContent =
            shipping === 0 ? "Free" : money(shipping);
    }

    if (totalElement) {
        totalElement.textContent = money(subtotal + shipping);
    }

    if (shipNote) {
        shipNote.textContent =
            shipping === 0
                ? "You got free shipping!"
                : `Add ${money(FREE_SHIPPING_MIN - subtotal)} more for free shipping.`;
    }
}


// ================= CHECKOUT BUTTON =================

const checkoutBtn = document.getElementById("checkoutBtn");

if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
        if (getCart().length === 0) {
            alert("Your cart is empty!");
            return;
        }

        window.location.href = "checkout.html";
    });
}


// ================= CHECKOUT VALIDATION =================

const rules = {
    firstName: [
        v => v.trim().length >= 2,
        "Please enter your first name"
    ],

    lastName: [
        v => v.trim().length >= 2,
        "Please enter your last name"
    ],

    email: [
        v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
        "Please enter a valid email"
    ],

    phone: [
        v => /^\+?\d{8,15}$/.test(v.replace(/[\s-]/g, "")),
        "Please enter a valid phone number"
    ],

    street: [
        v => v.trim().length >= 4,
        "Please enter your address"
    ],

    city: [
        v => v.trim().length >= 2,
        "Required"
    ],

    state: [
        v => v.trim().length >= 2,
        "Required"
    ],

    postal: [
        v => v.trim().length >= 3,
        "Required"
    ]
};


function validateField(id, showEmpty = true) {
    const input = document.getElementById(id);

    if (!input || !rules[id]) return false;

    const box = input.closest(".field");

    if (!box) return false;

    const [test, message] = rules[id];

    const error = box.querySelector(".error");

    if (error) {
        error.textContent = message;
    }

    if (!input.value.trim() && !showEmpty) {
        box.classList.remove("valid", "invalid");
        return false;
    }

    const valid = test(input.value);

    box.classList.toggle("valid", valid);
    box.classList.toggle("invalid", !valid);

    return valid;
}


// ================= VALIDATION EVENTS =================

Object.keys(rules).forEach(id => {
    const input = document.getElementById(id);

    if (!input) return;

    input.addEventListener("blur", function () {
        validateField(id);
    });

    input.addEventListener("input", function () {
        validateField(id, false);
    });
});


// ================= PAYMENT OPTIONS =================

document.querySelectorAll(".pay-option").forEach(option => {
    option.addEventListener("click", function () {
        document.querySelectorAll(".pay-option").forEach(item => {
            item.classList.remove("selected");
        });

        option.classList.add("selected");

        const radio = option.querySelector("input");

        if (radio) {
            radio.checked = true;
        }
    });
});


// ================= CHECKOUT SUMMARY =================

function renderSummary() {
    const itemsElement = document.getElementById("co-items");

    if (!itemsElement) return;

    const cart = getCart();

    if (cart.length === 0) {
        window.location.replace("cart.html");
        return;
    }

    let subtotal = 0;

    itemsElement.innerHTML = cart.map(item => {
        const product = findProduct(item.id);

        if (!product) return "";

        const line = product.price * item.qty;

        subtotal += line;

        return `
            <div class="co-item">
                <img src="${product.images[0]}" alt="${product.name}">

                <div>
                    <strong>${product.name}</strong>
                    <p>Qty ${item.qty}</p>
                </div>

                <span>${money(line)}</span>
            </div>
        `;
    }).join("");

    const shipping =
        subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;

    const subtotalElement = document.getElementById("subtotal");
    const shippingElement = document.getElementById("shipping");
    const totalElement = document.getElementById("total");

    if (subtotalElement) {
        subtotalElement.textContent = money(subtotal);
    }

    if (shippingElement) {
        shippingElement.textContent =
            shipping === 0 ? "Free" : money(shipping);
    }

    if (totalElement) {
        totalElement.textContent = money(subtotal + shipping);
    }
}


// ================= CHECKOUT FORM =================

const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {
    renderSummary();

    checkoutForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const cart = getCart();

        if (cart.length === 0) {
            window.location.href = "cart.html";
            return;
        }

        let allValid = true;

        Object.keys(rules).forEach(id => {
            if (!validateField(id)) {
                allValid = false;
            }
        });

        if (!allValid) return;

        const order = {
            id: "CL-" + Math.floor(
                100000 + Math.random() * 900000
            ),

            products: cart,

            date: new Date().toLocaleDateString()
        };

        localStorage.setItem(
            "lastOrder",
            JSON.stringify(order)
        );

        localStorage.removeItem("cart");

        window.location.href = "confirmation.html";
    });
}


// ================= CONFIRMATION =================

const orderNumber = document.getElementById("order-number");

if (orderNumber) {
    const savedOrder = localStorage.getItem("lastOrder");

    if (savedOrder) {
        const order = JSON.parse(savedOrder);
        orderNumber.textContent = order.id;
    }
}


// ================= INITIALIZE =================

render();
