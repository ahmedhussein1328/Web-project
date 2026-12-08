var navLinks = document.getElementById("nav-links");

var currentUser = null;
try {
    currentUser = JSON.parse(localStorage.getItem("currentUser"));
} catch (e) {
    currentUser = null;
}

function showNavbar() {
    if (!navLinks) {
        return;
    }

    var page = window.location.pathname.split("/").pop() || "index.html";
    if (page === "Home.html") {
        page = "index.html";
    }

    var links = `
        <li><a href="index.html">Home</a></li>
        <li><a href="recipes.html">Recipes</a></li>
    `;

    if (!currentUser) {
        links += `
            <li><a href="login.html">Login</a></li>
            <li><a href="signup.html">Sign Up</a></li>
        `;
    } else if (currentUser.role === "admin") {
        links += `
            <li><a href="admin-recipes.html">Dashboard</a></li>
            <li><a href="#" id="logout">Logout</a></li>
        `;
    } else {
        links += `
            <li><a href="favorites.html">Favorites</a></li>
            <li><a href="#" id="logout">Logout</a></li>
        `;
    }

    navLinks.innerHTML = links;

    var anchors = navLinks.querySelectorAll("a");
    anchors.forEach(function (anchor) {
        if (anchor.getAttribute("href") === page) {
            anchor.classList.add("active");
            anchor.setAttribute("aria-current", "page");
        }
    });

    var logout = document.getElementById("logout");

    if (logout) {
        logout.addEventListener("click", function (e) {
            e.preventDefault();
            localStorage.removeItem("currentUser");
            window.location.href = "index.html";
        });
    }
}

showNavbar();
