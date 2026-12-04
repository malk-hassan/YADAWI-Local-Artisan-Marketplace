
// ================= FILTER PRODUCTS =================

let productCols = document.querySelectorAll(".col-sm-6");

let filterInput = document.querySelectorAll(".buutton");

let priceInputs = document.querySelectorAll('input[name="price"]');

let clearBtn = document.querySelector(".clear-filter");


// ================= FILTER FUNCTION =================

function filterProducts() {

    let selectedd = document.querySelectorAll(".buutton:checked");

    let categories = [];

    selectedd.forEach(function (item) {
        categories.push(item.id);
    });


    // Get selected price safely
    let selectedPriceInput = document.querySelector(
        'input[name="price"]:checked'
    );

    let selectedPrice = selectedPriceInput
        ? selectedPriceInput.id
        : "allPrices";


    productCols.forEach(function (product) {

        let card = product.querySelector(".cards");

        if (!card) return;

        let category = card.dataset.category;

        let priceElement = card.querySelector(".price");

        if (!priceElement) return;

        let price = parseFloat(
            priceElement.textContent.replace(/[^0-9.]/g, "")
        );


        // Category Filter
        let categoryMatch =
            categories.length === 0 ||
            categories.includes(category);


        // Price Filter
        let priceMatch = true;

        if (selectedPrice === "under30") {

            priceMatch = price < 30;

        }

        else if (selectedPrice === "price30") {

            priceMatch = price >= 30 && price <= 60;

        }

        else if (selectedPrice === "price60") {

            priceMatch = price > 60 && price <= 100;

        }

        else if (selectedPrice === "over100") {

            priceMatch = price > 100;

        }


        // Show or Hide Products
        if (categoryMatch && priceMatch) {

            product.style.display = "";

        }

        else {

            product.style.display = "none";

        }

    });

}


// ================= CATEGORY EVENTS =================

filterInput.forEach(function (input) {

    input.addEventListener("change", filterProducts);

});


// ================= PRICE EVENTS =================

priceInputs.forEach(function (input) {

    input.addEventListener("change", filterProducts);

});


// ================= CLEAR FILTER =================

if (clearBtn) {

    clearBtn.addEventListener("click", function () {

        filterInput.forEach(function (input) {

            input.checked = false;

        });


        let allPrices = document.getElementById("allPrices");

        if (allPrices) {

            allPrices.checked = true;

        }


        filterProducts();

    });

}


// ================= GET CATEGORY FROM FOOTER LINK =================

let params = new URLSearchParams(window.location.search);

let urlCategory = params.get("category");


if (urlCategory) {

    filterInput.forEach(function (input) {

        if (input.id === urlCategory) {

            input.checked = true;

        }

    });

    filterProducts();

}
