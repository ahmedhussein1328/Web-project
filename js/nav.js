
(function () {
    "use strict";

    const SESSION_KEY = "recipeFinder_session";

    const navLinks = document.querySelector(".nav-links");
    const navButtons = document.querySelector(".nav-buttons");

    // Read the logged-in user's session
    function getSession() {
        try {
            const savedSession = sessionStorage.getItem(SESSION_KEY);

            if (!savedSession) {
                return null;
            }

            const session = JSON.parse(savedSession);

            if (
                !session.id ||
                !session.username ||
                !["user", "admin"].includes(session.role)
            ) {
                return null;
            }

            return session;

        } catch (error) {
            console.error("Error reading session:", error);
            sessionStorage.removeItem(SESSION_KEY);
            return null;
        }
    }

    // Create navigation links
    function addNavLink(text, href, active = false) {
        const li = document.createElement("li");
        const link = document.createElement("a");

        link.textContent = text;
        link.href = href;

        if (active) {
            link.classList.add("active");
        }

        li.appendChild(link);
        navLinks.appendChild(li);
    }

    // Create account buttons
    function addButton(text, className, onClick) {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = text;
        button.className = `btn ${className}`;

        if (onClick) {
            button.addEventListener("click", onClick);
        }

        navButtons.appendChild(button);
    }

    // Logout
    function logout() {
        sessionStorage.removeItem(SESSION_KEY);
        window.location.href = "login.html";
    }

    // Update navbar according to user role
    function updateNavbar() {
        if (!navLinks || !navButtons) {
            return;
        }

        const session = getSession();

        navLinks.innerHTML = "";
        navButtons.innerHTML = "";

        document.body.classList.toggle(
            "authenticated",
            Boolean(session)
        );

        // Visitor
        if (!session) {
            addNavLink("Home", "index.html", true);
            addNavLink("Recipes", "recipes.html");
            addNavLink("Favorites", "favorites.html");

            const login = document.createElement("a");
            login.href = "login.html";
            login.className = "btn btn-outline";
            login.textContent = "Login";

            const signup = document.createElement("a");
            signup.href = "signup.html";
            signup.className = "btn btn-primary";
            signup.textContent = "Sign Up";

            navButtons.appendChild(login);
            navButtons.appendChild(signup);
        }

        // Normal User
        else if (session.role === "user") {
            addNavLink("Home", "index.html", true);
            addNavLink("Recipes", "recipes.html");
            addNavLink("Favorites", "favorites.html");

            const username = document.createElement("span");
            username.className = "nav-username";
            username.textContent = `Hi, ${session.username}`;

            navButtons.appendChild(username);

            addButton("Logout", "btn-outline", logout);
        }

        // Admin
        else if (session.role === "admin") {
            addNavLink("Home", "index.html", true);
            addNavLink("Admin Dashboard", "admin-recipes.html");
            addNavLink("Add Recipe", "add-edit-recipe.html");

            const username = document.createElement("span");
            username.className = "nav-username";
            username.textContent = `Hi, ${session.username}`;

            navButtons.appendChild(username);

            addButton("Logout", "btn-outline", logout);
        }

        // Hide Join Us and Create Account for logged-in users
        const joinButton = document.querySelector(
            ".hero-buttons a[href='signup.html']"
        );

        const createAccountButton = document.querySelector(
            ".cta-content a[href='signup.html']"
        );

        if (session) {
            if (joinButton) {
                joinButton.style.display = "none";
            }

            if (createAccountButton) {
                createAccountButton.style.display = "none";
            }
        }
    }

    updateNavbar();

})();
