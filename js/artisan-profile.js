const artists = [
    {
        id: 1,
        fname:"Layla",
        name: "Layla Hassan",
        category: "Pottery & Ceramics",
        image: "images/layla.jpeg",
        coverImage: "images/vase.jpeg",
        location: "Cairo, Egypt",
        description: "Layla shapes every piece on the wheel in her sunlit Cairo studio, glazing with earthy tones inspired by the Nile. Each piece is made in small batches, with care for materials, details and the people who will use them every day.",
        isFeatured: true
    },

    {
        id: 2,
        fname:"Omar",
        name: "Omar Farouk",
        category: "Wood Crafts",
        image: "images/omar.jpeg",
        coverImage: "images/chairs.jpeg",
        location: " Alexandria, Egypt",
        description: "A third-generation woodworker, Omar carves olive and walnut into kitchenware made to last for decades. Each piece is made in small batches, with care for materials, details and the people who will use them every day.",
        isFeatured: true
    },

    {
        id: 3,
        fname:"Nour",
        name: "Nour El-Din",
        category: "Textiles",
        image: "images/nour.jpeg",
        coverImage: "images/cloth.jpeg",
        location: " Damietta, Egypt",
        description: "Nour weaves soft linen and cotton on a traditional loom, using natural dyes and patient craftsmanship. Each piece is made in small batches, with care for materials, details and the people who will use them every day",
        isFeatured: true
    },

    {
        id: 4,
        fname:"Mariam",
        name: "Mariam Adel",
        category: "Handmade Jewelry",
        image: "images/mariam2.jpeg",
        coverImage: "images/bag.jpeg",
        location: "Giza, Egypt",
        description: "Mariam hammers silver and strings natural stones into delicate everyday jewelry with a timeless feel. Each piece is made in small batches, with care for materials, details and the people who will use them every day.",
        isFeatured: false
    },

    {
        id: 5,
        fname:"Youssef",
        name: "Youssef Nabil",
        category: "Handmade Bags",
        image: "images/youssef.jpeg",
        coverImage: "images/orange-bag.jpeg",
        location: "Luxor, Egypt",
        description: "Youssef hand-stitches vegetable-tanned leather and woven straw into bags that age beautifully. Each piece is made in small batches, with care for materials, details and the people who will use them every day.",
        isFeatured: false
    },

    {
        id: 6,
        fname:"Salma",
        name: "Salma Mostafa",
        category: "Art & Paintings",
        image: "images/salma.jpeg",
        coverImage: "images/painting.jpeg",
        location: "Aswan, Egypt",
        description: "Salma paints warm, abstract landscapes and botanical studies that bring calm into everyday spaces. Each piece is made in small batches, with care for materials, details and the people who will use them every day.",
        isFeatured: false
    },

    {
        id: 7,
        fname:"Karim",
        name: "Karim Saeed",
        category: "Home Decor",
        image: "images/karim.jpeg",
        coverImage: "images/galeries.jpeg",
        location: "Mansoura, Egypt",
        description: "Karim crafts macramé, baskets and soy candles that make every home feel warm, calm and welcoming. Each piece is made in small batches, with care for materials, details and the people who will use them every day.",
        isFeatured: false
    },

    {
        id: 8,
        fname:"Hana",
        name: "Hana Ibrahim",
        category: "Home Decor & Candles",
        image: "images/hana.jpeg",
        coverImage: "images/salon2.jpeg",
        location: "Port Said, Egypt",
        description: "Hana hand-pours small-batch candles and arranges dried flowers using locally grown, natural materials. Each piece is made in small batches, with care for materials, details and the people who will use them every day.",
        isFeatured: false
    }
];


let params = new URLSearchParams(window.location.search);
let artistId = Number(params.get("id"));

let artist = artists.find(function(item) {
    return item.id === artistId;
});

if (artist) {

    document.getElementById("artistName").textContent =
        artist.name;

    document.getElementById("artistCategory").textContent =
        artist.category;

    document.getElementById("artistDescription").textContent =
        artist.description;

    document.getElementById("artistImage").src =
        artist.image;

    document.getElementById("artistLocation").textContent =
        artist.location ? "📍 " + artist.location : "";

    document.getElementById("aboutName").textContent =
        artist.fname;

    document.getElementById("breadcrumbName").textContent =
        artist.name;

    document.getElementById("cover").style.backgroundImage =
        `url("${artist.coverImage}")`;

} else {
    document.querySelector(".profile-container").innerHTML =
        "<h2>Artist Not Found</h2>";
}
if (window.CraftFav) {
    window.CraftFav.refresh();
}

// ======  artisan-profile.js ======

function renderArtistProducts() {
    if (!artist) return;

    const grid = document.getElementById("productsGrid");
    const norm = (s) => (s || "").trim().toLowerCase();

    const artistProducts = products.filter(function (p) {
        return norm(p.artisan) === norm(artist.name);
    });

    if (artistProducts.length === 0) {
        grid.innerHTML = "<p class='text-center'>No products yet for this artisan.</p>";
        return;
    }

    grid.innerHTML = artistProducts.map(function (p) {
        return `
        <div class="product-card cards" data-id="${p.id}" data-category="${p.category}">
            <div class="product-image">
                <img src="${p.images[0]}" alt="${p.name}">
                <button class="wishlist-btn">
                    <i class="bi bi-heart"></i>
                </button>
            </div>
            <div class="product-info">
                <p class="category">${p.category}</p>
                <a href="product-details.html?id=${p.id}">${p.name}</a>
                <div class="artisan">by ${p.artisan}</div>
                <p class="rating">★ ${p.rating} (${p.reviews})</p>
                <div class="product-bottom">
                    <span class="price">$${p.price.toFixed(2)}</span>
                    <button class="btn add-btn">
                        <i class="bi bi-bag-plus mar"></i><br> Add
                    </button>
                </div>
            </div>
        </div>`;
    }).join("");

    if (window.CraftFav) window.CraftFav.refresh();
}

renderArtistProducts();