(function () {

    const KEY = 'craftlocal_favourites';

    /* STORAGE */

    const load = () => {
        try {
            return JSON.parse(localStorage.getItem(KEY)) || [];
        } catch (e) {
            return [];
        }
    };

    const save = (list) => {
        try {
            localStorage.setItem(KEY, JSON.stringify(list));
        } catch (e) { }

        updateBadges();
    };

    const isFav = (id) => load().some((p) => String(p.id) === String(id));


    /* HEART ICON */

    const HEART =
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' +
        '<path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 2.7 4.5 6.4 4.5c2 0 3.6 1.1 4.6 2.7h2c1-1.6 2.6-2.7 4.6-2.7 3.7 0 5.5 3.8 4 7.2C19.5 16.4 12 21 12 21z"/></svg>';


    /* NAVBAR COUNTER */

    function updateBadges() {

        const n = load().length;

        document.querySelectorAll(
            '.fav-count, .nav-icon[href*="fav"] .icon-count, a[href*="fav.html"] .icon-count'
        ).forEach((el) => {

            el.textContent = n;

        });

    }


    /* PRODUCT DATA */

    function getProductData(card) {

        const id = card.dataset.id;

        if (typeof products === 'undefined') return null;

        const product = products.find(
            (p) => String(p.id) === String(id)
        );

        if (!product) return null;

        return {
            id: String(product.id),
            name: product.name,
            category: product.category,
            artisan: product.artisan,
            price: product.price,
            image: product.images && product.images.length
                ? product.images[0]
                : '',
            description: product.description,
            url: `product-details.html?id=${product.id}`
        };

    }


    /* HEART BUTTON */

    function paintBtn(btn, active) {

        btn.classList.toggle('active', active);

        const icon = btn.querySelector('i');

        if (icon) {
            icon.classList.toggle('bi-heart-fill', active);
            icon.classList.toggle('bi-heart', !active);
        }

    }


    function setupButtons() {

        document.querySelectorAll('.wishlist-btn, .fav-btn').forEach((btn) => {

            if (btn.dataset.bound) return;

            btn.dataset.bound = "1";

            const card = btn.closest('[data-id]');

            if (!card) return;

            const product = getProductData(card);

            if (!product) return;

            paintBtn(btn, isFav(product.id));

            btn.addEventListener('click', function (e) {

                e.preventDefault();
                e.stopPropagation();

                let list = load();

                const exists = list.some(
                    (p) => String(p.id) === String(product.id)
                );

                if (exists) {

                    list = list.filter(
                        (p) => String(p.id) !== String(product.id)
                    );

                    paintBtn(btn, false);

                } else {

                    list.push(product);

                    paintBtn(btn, true);

                }

                save(list);

            });

        });

    }


    /* FAVORITES PAGE */

    function renderPage() {

        const box = document.getElementById('favourites-container');

        if (!box) return;

        const list = load();

        if (!list.length) {

            box.innerHTML = `
                <div class="fav-empty">

                    <div class="fav-empty-icon">
                        ${HEART.replace('width="20" height="20"', 'width="80" height="80"')}
                    </div>

                    <h2>No favourites yet</h2>

                    <p>Tap the heart on any product to save it here.</p>

                    <a href="shop.html" class="btn-primary">
                        Start Shopping
                    </a>

                </div>
            `;

            return;

        }


        box.innerHTML = `

            <div class="fav-toolbar">

                <span>${list.length} item${list.length > 1 ? 's' : ''} saved</span>

                <button class="fav-clear" id="fav-clear">
                    Clear all
                </button>

            </div>

            <div class="fav-grid">

                ${list.map((p) => `

                    <article class="fav-card" data-id="${p.id}">

                        <div class="fav-img">

                            ${p.image ? `<img src="${p.image}" alt="${p.name}">` : ''}

                            <button class="fav-remove" data-remove="${p.id}" aria-label="Remove">
                                &times;
                            </button>

                        </div>

                        <div class="fav-info">

                            <span class="fav-category">
                                ${p.category || ''}
                            </span>

                            <h3>${p.name}</h3>

                            <p class="fav-artisan">
                                by ${p.artisan || ''}
                            </p>

                            <div class="fav-bottom">

                                <p class="fav-price">
                                    $${Number(p.price).toFixed(2)}
                                </p>

                                <button class="fav-add" data-add="${p.id}">
                                    <i class="bi bi-bag-plus"></i>
                                    Add
                                </button>

                            </div>

                            <a href="#" class="fav-delete" data-remove="${p.id}">
                                <i class="bi bi-trash"></i>
                                Remove
                            </a>

                        </div>

                    </article>

                `).join('')}

            </div>

        `;


        /* REMOVE */
        /* ADD TO CART */

        box.querySelectorAll('[data-add]').forEach((btn) => {

            btn.addEventListener('click', function () {

                const added = CraftCart.add(btn.dataset.add, 1);

                const old = btn.innerHTML;

                btn.innerHTML = added
                    ? '<i class="bi bi-check2"></i> Added'
                    : 'Max stock';

                btn.disabled = true;

                setTimeout(function () {
                    btn.innerHTML = old;
                    btn.disabled = false;
                }, 1000);

            });

        });

        box.querySelectorAll('[data-remove]').forEach((btn) => {

            btn.addEventListener('click', function (e) {

                e.preventDefault();

                const id = btn.dataset.remove;

                save(
                    load().filter((p) => String(p.id) !== String(id))
                );

                renderPage();

            });

        });


        /* CLEAR ALL */

        const clearBtn = document.getElementById('fav-clear');

        if (clearBtn) {

            clearBtn.addEventListener('click', function () {

                if (confirm('Remove all favourites?')) {

                    save([]);

                    renderPage();

                }

            });

        }

    }


    /* STORAGE EVENT */

    window.addEventListener('storage', function (e) {

        if (e.key === KEY) {

            updateBadges();

            renderPage();

        }

    });


    /* API لصفحة التفاصيل */

    window.CraftFav = {

        isFav: isFav,

        refresh: setupButtons,

        toggle: function (id) {

            const product = getProductData({
                dataset: { id: id }
            });

            if (!product) return false;

            let list = load();

            const exists = list.some(
                (p) => String(p.id) === String(product.id)
            );

            if (exists) {

                list = list.filter(
                    (p) => String(p.id) !== String(product.id)
                );

            } else {

                list.push(product);

            }

            save(list);

            return !exists;

        }

    };


    /* START */

    document.addEventListener('DOMContentLoaded', function () {

        setupButtons();

        updateBadges();

        renderPage();

    });

})();


// ================= SCROLL TO TOP =================

document.addEventListener("DOMContentLoaded", function () {

    const scrollTopBtn = document.getElementById("scrollTopBtn");

    if (!scrollTopBtn) return;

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

});