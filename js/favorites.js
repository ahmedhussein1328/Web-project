var recipes = getStoredRecipes();

var favoritesList = document.getElementById("favoritesList");
var emptyMessage = document.getElementById("emptyMessage");

function showFavorites() {
    var user = getCurrentUser();

    if (!user || !user.id) {
        emptyMessage.textContent = "Please login to view your favorite recipes.";
        emptyMessage.hidden = false;
        return;
    }

    var favorites = getUserFavorites();

    var favoriteRecipes = recipes.filter(function (recipe) {
        return favorites.includes(recipe.id);
    });

    favoritesList.innerHTML = "";

    if (favoriteRecipes.length === 0) {
        emptyMessage.textContent = "You haven't added any favorite recipes yet.";
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    favoriteRecipes.forEach(function (recipe) {
        var card = document.createElement("div");
        card.className = "favorite-card";

        card.innerHTML = `
            <img src="${recipe.image}" alt="${recipe.name}">

            <div class="favorite-info">
                <h2>${recipe.name}</h2>
                <p>${recipe.description}</p>

                <a href="recipe-details.html?id=${encodeURIComponent(recipe.id)}" class="btn">
                    View Recipe
                </a>

                <button class="btn remove-btn">
                    Remove from Favorites
                </button>
            </div>
        `;

        card.querySelector(".remove-btn").addEventListener("click", function () {
            removeFavorite(recipe.id);
        });

        favoritesList.appendChild(card);
    });
}

function removeFavorite(id) {
    var favorites = getUserFavorites();

    favorites = favorites.filter(function (item) {
        return item !== id;
    });

    saveUserFavorites(favorites);
    showFavorites();
}

showFavorites();
