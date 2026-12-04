// ================= NAVBAR =================

document.addEventListener("DOMContentLoaded", function () {

    const current = location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll(".custom-navbar .nav-link").forEach(function (link) {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === current);
    });

});


// ================= SEARCH =================

document.addEventListener("DOMContentLoaded", function () {

    const nav = document.querySelector(".custom-navbar");
    const searchIcon = document.querySelector(".custom-navbar .bi-search");

    if (!nav || !searchIcon) return;

    const searchLink = searchIcon.closest("a");

    // إنشاء شريط البحث
    const searchBar = document.createElement("div");

    searchBar.className = "search-bar";
    searchBar.id = "searchBar";

    searchBar.innerHTML = `
        <div class="container">
            <div class="search-wrap">

                <input
                    type="text"
                    id="searchInput"
                    placeholder="Search handmade products, artisans..."
                    autocomplete="off"
                >

                <button type="button" id="searchBtn">
                    Search
                </button>

            </div>
        </div>
    `;

    // إضافة شريط البحث أسفل Navbar
    nav.insertAdjacentElement("afterend", searchBar);

    const searchInput = document.getElementById("searchInput");
    const searchBtn = document.getElementById("searchBtn");

    // منتجات صفحة Shop
    const cards = document.querySelectorAll(".product-card.cards");
    const isShopPage = cards.length > 0;

    // إنشاء رسالة عدم وجود نتائج
    let noResults = null;

    if (isShopPage) {

        noResults = document.createElement("div");

        noResults.id = "noResults";
        noResults.className = "search-hidden";

        noResults.innerHTML = `
            <i class="bi bi-search"></i>
            <h5>No products found</h5>
            <p>Try a different product, category or artisan name.</p>
        `;

        const productRow = cards[0].closest(".row");

        if (productRow) {
            productRow.after(noResults);
        }

    }

    // البحث داخل المنتجات
    function applySearch() {

        const words = searchInput.value
            .trim()
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean);

        let visible = 0;

        cards.forEach(card => {

            const col = card.closest(".col-sm-6") || card;

            const info = card.querySelector(".product-info");

            const text = (info ? info.textContent : card.textContent)
                .toLowerCase();

            const match = words.every(word => text.includes(word));

            col.classList.toggle("search-hidden", !match);

            if (match) {
                visible++;
            }

        });

        if (noResults) {
            noResults.classList.toggle("search-hidden", visible > 0);
        }

    }

    // فتح شريط البحث
    function openSearch() {

        searchBar.classList.add("open");
        searchLink.classList.add("active-search");

        setTimeout(function () {
            searchInput.focus();
        }, 250);

    }

    // إغلاق شريط البحث
    function closeSearch() {

        searchBar.classList.remove("open");
        searchLink.classList.remove("active-search");

        searchInput.value = "";

        if (isShopPage) {
            applySearch();
        }

    }

    // الضغط على أيقونة البحث
    searchLink.addEventListener("click", function (e) {

        e.preventDefault();

        if (searchBar.classList.contains("open")) {
            closeSearch();
        } else {
            openSearch();
        }

    });

    // تنفيذ البحث
    function searchProducts() {

        const value = searchInput.value.trim();

        if (value === "") return;

        if (isShopPage) {

            applySearch();

        } else {

            window.location.href =
                "shop.html?search=" + encodeURIComponent(value);

        }

    }

    // البحث عند الكتابة في صفحة Shop
    if (isShopPage) {
        searchInput.addEventListener("input", applySearch);
    }

    // الضغط على زر Search
    searchBtn.addEventListener("click", searchProducts);

    // البحث عند الضغط على Enter
    searchInput.addEventListener("keydown", function (e) {

        if (e.key === "Enter") {
            e.preventDefault();
            searchProducts();
        }

        if (e.key === "Escape") {
            closeSearch();
        }

    });

    // استقبال كلمة البحث القادمة من صفحة أخرى
    if (isShopPage) {

        const params = new URLSearchParams(location.search);
        const searchValue = params.get("search");

        if (searchValue) {

            searchInput.value = searchValue;

            openSearch();

            applySearch();

        }

    }

});


// ================= CART =================

const CraftCart = (function () {

    const KEY = "craftlocal_cart";

    const FREE_SHIPPING_OVER = 100;
    const SHIPPING_FEE = 10;

    // قراءة بيانات السلة من localStorage
    function read() {

        let raw = {};

        try {
            raw = JSON.parse(localStorage.getItem(KEY)) || {};
        } catch (e) {}

        const clean = {};

        Object.keys(raw).forEach(id => {

            const n = Math.floor(Number(raw[id]));

            if (n >= 1) {
                clean[id] = n;
            }

        });

        return clean;
    }

    // حفظ بيانات السلة
    function write(cart) {

        try {
            localStorage.setItem(KEY, JSON.stringify(cart));
        } catch (e) {}

        updateBadge();

        document.dispatchEvent(new CustomEvent("cart:changed"));
    }

    // معرفة مخزون المنتج
    function stockOf(id) {

        const p = products.find(x => x.id === Number(id));

        if (!p) {
            return 0;
        }

        const s = Number(p.stock);

        return Number.isFinite(s) ? s : Infinity;
    }

    // إضافة منتج للسلة
    function add(id, qty) {

        id = Number(id);

        qty = Math.max(1, Math.floor(Number(qty)) || 1);

        const cart = read();

        const before = cart[id] || 0;

        const after = Math.min(before + qty, stockOf(id));

        if (after <= 0) {
            return 0;
        }

        cart[id] = after;

        write(cart);

        return after - before;
    }

    // تغيير كمية المنتج
    function setQty(id, qty) {

        id = Number(id);

        const cart = read();

        qty = Math.min(
            Math.floor(Number(qty)) || 0,
            stockOf(id)
        );

        if (qty <= 0) {
            delete cart[id];
        } else {
            cart[id] = qty;
        }

        write(cart);
    }

    // حذف منتج
    function remove(id) {

        const cart = read();

        delete cart[Number(id)];

        write(cart);
    }

    // تفريغ السلة
    function clear() {
        write({});
    }

    // إرجاع المنتجات الموجودة في السلة
    function items() {

        const cart = read();

        return Object.keys(cart)
            .map(id => {

                const product = products.find(
                    p => p.id === Number(id)
                );

                return product
                    ? {
                        product,
                        qty: cart[id],
                        lineTotal: product.price * cart[id]
                    }
                    : null;

            })
            .filter(Boolean);
    }

    // حساب عدد المنتجات
    function count() {

        const c = read();

        return Object.keys(c).reduce(
            (n, id) => n + c[id],
            0
        );
    }

    // حساب المجموع الفرعي
    function subtotal() {

        return items().reduce(
            (s, i) => s + i.lineTotal,
            0
        );
    }

    // حساب الشحن
    function shipping() {

        const s = subtotal();

        return s === 0 || s >= FREE_SHIPPING_OVER
            ? 0
            : SHIPPING_FEE;
    }

    // حساب الإجمالي
    function total() {
        return subtotal() + shipping();
    }

    // تحديث رقم السلة في Navbar
    function updateBadge() {

        const n = count();

        document.querySelectorAll(".nav-icon .bi-bag")
            .forEach(icon => {

                const badge = icon.closest("a")
                    .querySelector(".icon-count");

                if (badge) {
                    badge.textContent = n;
                }

            });
    }

    document.addEventListener("DOMContentLoaded", updateBadge);

    window.addEventListener("storage", updateBadge);

    return {
        add,
        setQty,
        remove,
        clear,
        items,
        count,
        subtotal,
        shipping,
        total,
        FREE_SHIPPING_OVER,
        SHIPPING_FEE
    };

})();


// ================= CART PAGE =================

(function () {

    const cartItemsEl = document.getElementById("cartItems");
    const cartSummaryEl = document.getElementById("cartSummary");

    if (!cartItemsEl || !cartSummaryEl) {
        return;
    }

    const continueBtn = document.getElementById("continueBtn");

    const itemsCol = cartItemsEl.closest('[class*="col-lg-"]');
    const summaryCol = cartSummaryEl.closest('[class*="col-lg-"]');

    const money = n => "$" + n.toFixed(2);

    // عرض السلة
    function renderCart() {

        const items = CraftCart.items();

        // لو السلة فارغة
        if (items.length === 0) {

            cartItemsEl.innerHTML = `
                <div class="cart-content">
                    <i class="bi bi-bag nav-icon"></i>
                    <h3>Your cart is empty</h3>
                    <p>Looks like you haven't added anything yet.</p>
                    <a href="shop.html" class="cart-btn">
                        Continue Shopping
                    </a>
                </div>
            `;

            if (itemsCol) {
                itemsCol.classList.replace("col-lg-8", "col-lg-12");
            }

            if (summaryCol) {
                summaryCol.style.display = "none";
            }

            if (continueBtn) {
                continueBtn.style.display = "none";
            }

            return;
        }

        if (itemsCol) {
            itemsCol.classList.replace("col-lg-12", "col-lg-8");
        }

        if (summaryCol) {
            summaryCol.style.display = "";
        }

        cartSummaryEl.style.display = "";

        if (continueBtn) {
            continueBtn.style.display = "";
        }

        cartItemsEl.innerHTML = items.map(({ product: p, qty, lineTotal }) => `

            <div class="cart-item" data-id="${p.id}">

                <a href="product-details.html?id=${p.id}" class="cart-item-img">
                    <img src="${p.images[0]}" alt="${p.name}">
                </a>

                <div class="cart-item-info">

                    <a href="product-details.html?id=${p.id}" class="cart-item-name">
                        ${p.name}
                    </a>

                    <small>by ${p.artisan}</small>

                    <strong class="cart-item-price">
                        ${money(p.price)}
                    </strong>

                    ${qty >= p.stock
                        ? `<small class="cart-max">Max available: ${p.stock}</small>`
                        : ""
                    }

                </div>

                <div class="cart-qty">

                    <button type="button" data-action="minus" aria-label="Decrease">
                        &minus;
                    </button>

                    <span>${qty}</span>

                    <button type="button"
                        data-action="plus"
                        aria-label="Increase"
                        ${qty >= p.stock ? "disabled" : ""}>
                        +
                    </button>

                </div>

                <div class="cart-line-total">
                    ${money(lineTotal)}
                </div>

                <button type="button"
                    class="cart-remove"
                    data-action="remove"
                    aria-label="Remove ${p.name}">

                    <i class="bi bi-trash"></i>

                </button>

            </div>

        `).join("");

        const shipping = CraftCart.shipping();

        document.getElementById("sumSubtotal").textContent =
            money(CraftCart.subtotal());

        document.getElementById("sumShipping").textContent =
            shipping === 0 ? "Free" : money(shipping);

        document.getElementById("sumTotal").textContent =
            money(CraftCart.total());

        document.getElementById("shipNote").textContent =
            `Free shipping on orders over $${CraftCart.FREE_SHIPPING_OVER}.`;
    }

    // أزرار زيادة وتقليل وحذف المنتجات
    cartItemsEl.addEventListener("click", e => {

        const btn = e.target.closest("[data-action]");

        if (!btn) {
            return;
        }

        const id = Number(btn.closest(".cart-item").dataset.id);

        const current = CraftCart.items().find(
            i => i.product.id === id
        );

        if (!current) {
            return;
        }

        if (btn.dataset.action === "plus") {
            CraftCart.setQty(id, current.qty + 1);
        }

        if (btn.dataset.action === "minus") {
            CraftCart.setQty(id, current.qty - 1);
        }

        if (btn.dataset.action === "remove") {
            CraftCart.remove(id);
        }

        renderCart();
    });

    // الانتقال إلى Checkout
    const checkoutBtn = document.getElementById("checkoutBtn");

    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            window.location.href = "checkout.html";
        });
    }

    renderCart();

})();


// ================= ADD TO CART BUTTON =================

document.addEventListener("click", function (e) {

    const btn = e.target.closest(".add-btn");

    if (!btn) {
        return;
    }

    e.preventDefault();
    e.stopPropagation();

    const card = btn.closest(".cards, .craft-card");

    const id = Number(card.dataset.id);

    if (!id) {
        console.warn("cart.js: الكارد ملوش data-id", card);
        return;
    }

    const added = CraftCart.add(id, 1);

    const old = btn.innerHTML;

    btn.innerHTML = added
        ? '<i class="bi bi-check2"></i><br> Added'
        : "Max stock";

    btn.disabled = true;

    setTimeout(function () {

        btn.innerHTML = old;
        btn.disabled = false;

    }, 1000);

}, true);


// ================= CHECKOUT =================

(function () {

    const form = document.getElementById("checkoutForm");

    if (!form) {
        return;
    }

    const money = n => "$" + n.toFixed(2);

    // حماية النصوص قبل إضافتها إلى HTML
    const esc = s => String(s).replace(/[&<>"']/g, c =>
        ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c])
    );

    const items = CraftCart.items();

    if (items.length === 0) {
        location.replace("cart.html");
        return;
    }

    // عرض ملخص الطلب
    document.getElementById("summaryItems").innerHTML =
        items.map(({ product: p, qty, lineTotal }) => `

            <div class="summary-item">

                <img src="${p.images[0]}" alt="${esc(p.name)}">

                <div>
                    <div class="summary-name">${esc(p.name)}</div>
                    <small>Qty ${qty}</small>
                </div>

                <strong>${money(lineTotal)}</strong>

            </div>

        `).join("");

    const ship = CraftCart.shipping();

    document.getElementById("sumSubtotal").textContent =
        money(CraftCart.subtotal());

    document.getElementById("sumShipping").textContent =
        ship === 0 ? "Free" : money(ship);

    document.getElementById("sumTotal").textContent =
        money(CraftCart.total());


    // التحقق من البيانات
    const required = msg => v => v.trim() ? "" : msg;

    const rules = {

        firstName: required("Please enter your first name."),

        lastName: required("Please enter your last name."),

        email: v =>
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
                ? ""
                : "Please enter a valid email.",

        phone: v => {

            const digits = v
                .replace(/[\s\-()]/g, "")
                .replace(/^\+/, "");

            return /^\d{8,15}$/.test(digits)
                ? ""
                : "Please enter a valid phone number.";
        },

        address: required("Please enter your address."),

        city: required("Please enter your city."),

        state: required("Required."),

        zip: required("Required.")

    };


    // التحقق من حقل معين
    function validate(name) {

        const wrap = form.querySelector(
            `.field[data-field="${name}"]`
        );

        if (!wrap) {
            return false;
        }

        const input = wrap.querySelector("input");

        const icon = wrap.querySelector(".input-wrap i");

        const error = rules[name](input.value);

        wrap.classList.toggle("is-invalid", !!error);

        wrap.classList.toggle("is-valid", !error);

        wrap.querySelector(".field-error").textContent = error;

        if (icon) {
            icon.className = "bi " +
                (error ? "bi-exclamation-circle" : "bi-check-lg");
        }

        return !error;
    }


    // إعادة الحقل إلى حالته الطبيعية
    function resetField(name) {

        const wrap = form.querySelector(
            `.field[data-field="${name}"]`
        );

        if (!wrap) {
            return;
        }

        wrap.classList.remove("is-valid", "is-invalid");

        wrap.querySelector(".field-error").textContent = "";

        const icon = wrap.querySelector(".input-wrap i");

        if (icon) {
            icon.className = "bi";
        }
    }


    // متابعة الكتابة والخروج من الحقل
    Object.keys(rules).forEach(name => {

        const input = form.querySelector(`[name="${name}"]`);

        if (!input) {
            return;
        }

        let touched = false;

        input.addEventListener("blur", () => {

            touched = true;

            validate(name);

        });

        input.addEventListener("input", () => {

            const valid = !rules[name](input.value);

            if (valid) {
                validate(name);
            }

            else if (touched) {
                validate(name);
            }

            else {
                resetField(name);
            }

        });

    });


    // اختيار طريقة الدفع
    form.querySelectorAll('input[name="payment"]').forEach(radio => {

        radio.addEventListener("change", () => {

            form.querySelectorAll(".pay-option").forEach(label => {

                label.classList.toggle(
                    "selected",
                    label.querySelector("input").checked
                );

            });

        });

    });


    // إرسال الطلب
    form.addEventListener("submit", e => {

        e.preventDefault();

        const results = Object.keys(rules).map(name => [
            name,
            validate(name)
        ]);

        const firstBad = results.find(r => !r[1]);

        if (firstBad) {

            form.querySelector(
                `[name="${firstBad[0]}"]`
            ).focus();

            return;
        }

        const data = Object.fromEntries(
            new FormData(form).entries()
        );

        const order = {

            number: "YD-" + Date.now().toString().slice(-7),

            customer: data,

            items: items.map(i => ({
                id: i.product.id,
                name: i.product.name,
                qty: i.qty,
                lineTotal: i.lineTotal
            })),

            subtotal: CraftCart.subtotal(),

            shipping: ship,

            total: CraftCart.total(),

            date: new Date().toISOString()

        };

        try {
            localStorage.setItem(
                "craftlocal_last_order",
                JSON.stringify(order)
            );
        } catch (err) {}

        CraftCart.clear();

        showConfirmation(order);

    });


    // شاشة تأكيد الطلب
    function showConfirmation(order) {

        document.getElementById("checkoutMain").innerHTML = `

            <div class="checkout-steps">

                <div class="step done">
                    <span class="step-number">1</span>
                    <span>Cart</span>
                </div>

                <div class="step-line"></div>

                <div class="step done">
                    <span class="step-number">2</span>
                    <span>Details</span>
                </div>

                <div class="step-line"></div>

                <div class="step active">
                    <span class="step-number">3</span>
                    <span>Confirmation</span>
                </div>

            </div>

            <div class="cart-content confirm-box">

                <i class="bi bi-check-circle nav-icon confirm-icon"></i>

                <h3>Thank you for your order!</h3>

                <p>
                    Your order <strong>${order.number}</strong>
                    has been placed successfully.
                    We have sent confirmation to your email.
                </p>

                <a href="home.html" class="cart-btn">Back to Home</a>

                <a href="shop.html" class="cart-btn">Keep Shopping</a>

            </div>

        `;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }

})();