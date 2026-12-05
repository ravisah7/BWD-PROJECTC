(function() {
    const sessionKey = "hostelDekhoGuestName";
    const loginForm = document.getElementById("loginForm");
    const loginStatus = document.getElementById("loginStatus");
    const isProtectedPage = document.body.classList.contains("hostel-home-page") ||
        document.body.classList.contains("food-menu-page");

    function showLoginError(message) {
        if (loginStatus) {
            loginStatus.hidden = false;
            loginStatus.textContent = message;
        }
    }

    if (loginForm) {
        if (new URLSearchParams(window.location.search).get("storage") === "unavailable") {
            showLoginError("Browser storage is unavailable. Enable it to continue.");
        }

        try {
            if (sessionStorage.getItem(sessionKey)) {
                window.location.replace(loginForm.action);
                return;
            }
        } catch (error) {
            console.error("Could not check the login session.", error);
            showLoginError("Could not check your session. Enable browser storage to continue.");
        }

        loginForm.addEventListener("submit", function(event) {
            event.preventDefault();
            const nameInput = document.getElementById("visitorName");
            const visitorName = nameInput.value.trim();

            if (!visitorName) {
                nameInput.setCustomValidity("Enter your name to continue.");
                nameInput.reportValidity();
                return;
            }

            nameInput.setCustomValidity("");

            try {
                sessionStorage.setItem(sessionKey, visitorName);
            } catch (error) {
                console.error("Could not save the login session.", error);
                showLoginError("Could not start your session. Enable browser storage to continue.");
                return;
            }

            window.location.assign(loginForm.action);
        });
    }

    if (isProtectedPage) {
        try {
            if (!sessionStorage.getItem(sessionKey)) {
                window.location.replace("login.html");
            }
        } catch (error) {
            console.error("Could not verify the login session.", error);
            window.location.replace("login.html?storage=unavailable");
        }
    }
})();
