var favoritesList = document.getElementById("favoritesList");
var emptyMessage = document.getElementById("emptyMessage");

function escapeHTML(str) {
    var div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
}

function showFavorites() {
    if (!favoritesList || !emptyMessage) {
        return;
    }

    var recipes = getStoredRecipes();
    var user = getCurrentUser();

    favoritesList.innerHTML = "";

    if (!user || !user.id) {
        emptyMessage.textContent = "Please login to view your favorite recipes.";
        emptyMessage.hidden = false;
        return;
    }

    var favorites = getUserFavorites();

    var favoriteRecipes = recipes.filter(function (recipe) {
        return favorites.some(function (favId) {
            return String(favId) === String(recipe.id);
        });
    });

    if (favoriteRecipes.length === 0) {
        emptyMessage.textContent = "You haven't added any favorite recipes yet.";
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    favoriteRecipes.forEach(function (recipe) {
        var card = document.createElement("div");
        card.className = "favorite-card";

        var imageHtml = recipe.image
            ? `<img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.name)}">`
            : "";

        card.innerHTML = `
            ${imageHtml}

            <div class="favorite-info">
                <h2>${escapeHTML(recipe.name)}</h2>
                <p>${escapeHTML(recipe.description || "")}</p>

                <a href="recipe-details.html?id=${encodeURIComponent(recipe.id)}" class="btn">
                    View Recipe
                </a>

                <button type="button" class="btn remove-btn">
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
        return String(item) !== String(id);
    });

    saveUserFavorites(favorites);
    showFavorites();
}

showFavorites();
