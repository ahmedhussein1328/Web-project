var navLinks = document.getElementById("nav-links");

var currentUser = JSON.parse(localStorage.getItem("currentUser"));

function showNavbar() {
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
            <li><a href="recipe-form.html">Add Recipe</a></li>
            <li><a href="#" id="logout">Logout</a></li>
        `;
    }

    navLinks.innerHTML = links;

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