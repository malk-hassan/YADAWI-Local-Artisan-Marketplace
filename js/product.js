const productDetails = document.getElementById("productDetails");
const productBreadcrumb = document.getElementById("productBreadcrumb");

// قراءة الـ id من الرابط
const productId = Number(new URLSearchParams(window.location.search).get("id"));
const product = products.find(p => p.id === productId);

let quantity = 1;

if (!product) {
  productDetails.innerHTML = `
    <div class="col-12 product-not-found">
      <h2>Product Not Found</h2>
      <p>This product doesn't exist. Please choose one from the shop.</p>
      <a href="shop.html">Back to Shop</a>
    </div>`;
} else {
  renderProduct(product);
}

function stars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function renderProduct(p) {
  document.title = p.name + " | CraftLocal";
  productBreadcrumb.textContent = p.name;

  const thumbs = p.images.length > 1
    ? p.images.map((src, i) =>
        `<img src="${src}" class="${i === 0 ? "active" : ""}" alt="${p.name} ${i + 1}">`).join("")
    : "";

  const specs = Object.entries(p.specs).map(([k, v]) =>
    `<div class="spec-row"><strong>${k}</strong><span>${v}</span></div>`).join("");

  productDetails.innerHTML = `
    <div class="col-lg-6">
      <div class="product-gallery">
        <div class="main-image"><img id="mainImage" src="${p.images[0]}" alt="${p.name}"></div>
        <div class="thumbnails" id="thumbnails">${thumbs}</div>
      </div>
    </div>

    <div class="col-lg-6">
      <div class="product-info">
        <span class="product-category">${p.category}</span>
        <h1 class="product-title">${p.name}</h1>
        <div class="product-rating">${stars(p.rating)} <span>${p.rating} (${p.reviews} reviews)</span></div>
        <p class="product-price">$${p.price.toFixed(2)}</p>
        <p class="product-description">${p.description}</p>
        <p class="stock-info"><i class="bi bi-check-circle"></i> <strong>Available quantity:</strong> ${p.stock} in stock</p>

        <div class="product-buttons">
          <div class="quantity-box">
            <button type="button" id="minus">-</button>
            <span id="quantity">1</span>
            <button type="button" id="plus">+</button>
          </div>
          <button type="button" class="add-cart" id="addCart"><i class="bi bi-bag-plus"></i> Add to Cart</button>
          <button type="button" class="favorite-btn" id="addFav"><i class="bi bi-heart"></i> Add to Favourite</button>
        </div>

        <!-- اسم الحرفي فقط -->
        <div class="artisan-card">
          <div>
            <p>MADE BY</p>
            <h4>${p.artisan}</h4>
          </div>
        </div>

        <div class="specifications">
          <h3>Specifications</h3>
          ${specs}
        </div>
      </div>
    </div>`;

  // الكمية (بتقف عند المخزون)
  const qtyEl = document.getElementById("quantity");
  document.getElementById("plus").addEventListener("click", () => {
    if (quantity < p.stock) qtyEl.textContent = ++quantity;
  });
  document.getElementById("minus").addEventListener("click", () => {
    if (quantity > 1) qtyEl.textContent = --quantity;
  });


  
  // إضافة المنتج للسلة من صفحة التفاصيل
document.getElementById("addCart").addEventListener("click", function () {

    const added = CraftCart.add(p.id, quantity);

    if (added > 0) {

        const oldHTML = this.innerHTML;

        this.innerHTML = '<i class="bi bi-check2"></i> Added to Cart';

        this.disabled = true;

        setTimeout(() => {
            this.innerHTML = oldHTML;
            this.disabled = false;
        }, 1000);

    } else {

        alert("Maximum stock reached!");

    }

});
  
  const favBtn = document.getElementById("addFav");

  function paintFav() {
    const on = CraftFav.isFav(p.id);
    favBtn.classList.toggle("active", on);
    favBtn.querySelector("i").className = on ? "bi bi-heart-fill" : "bi bi-heart";
  }

  paintFav();

  favBtn.addEventListener("click", () => {
    CraftFav.toggle(p.id);
    paintFav();
  });
}



