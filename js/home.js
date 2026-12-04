document.addEventListener("DOMContentLoaded", function () {

    // WALL BADGE
    const countEl = document.getElementById("artisansCount");

    if (countEl) {
        let current = 1;
        const target = 200;

        const counterTimer = setInterval(function () {

            current++;
            countEl.textContent = current;

            if (current >= target) {
                countEl.textContent = target;
                clearInterval(counterTimer);
            }

        }, 40);
    }


    // SUBSCRIBE FORM
    const subsForm = document.getElementById("subsForm");
    const subsEmail = document.getElementById("subsEmail");
    const subsError = document.getElementById("subsError");
    const subsToast = document.getElementById("subsToast");

    let toastTimer;

    if (subsForm && subsEmail && subsError && subsToast) {

        function isValidSubscribeEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        }

        function validateSubsEmail() {

            const value = subsEmail.value.trim();

            if (value === "") {
                subsError.textContent = "Please enter your email address.";

                subsEmail.classList.add("is-invalid-custom");
                subsEmail.classList.remove("is-valid-custom");

                return false;
            }

            if (!isValidSubscribeEmail(value)) {
                subsError.textContent = "Please enter a valid email address.";

                subsEmail.classList.add("is-invalid-custom");
                subsEmail.classList.remove("is-valid-custom");

                return false;
            }

            subsError.textContent = "";

            subsEmail.classList.remove("is-invalid-custom");
            subsEmail.classList.add("is-valid-custom");

            return true;
        }


        subsEmail.addEventListener("input", validateSubsEmail);


        subsForm.addEventListener("submit", function (e) {

            e.preventDefault();

            if (!validateSubsEmail()) {
                return;
            }

            subsEmail.value = "";

            subsEmail.classList.remove("is-valid-custom");
            subsError.textContent = "";

            subsToast.classList.add("show");

            clearTimeout(toastTimer);

            toastTimer = setTimeout(function () {
                subsToast.classList.remove("show");
            }, 3000);

        });

    }


    // SCROLL UP BUTTON
    const scrollTopBtn = document.getElementById("scrollTopBtn");

    if (scrollTopBtn) {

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

    }

});