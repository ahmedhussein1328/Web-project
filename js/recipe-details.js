
var recipes = getStoredRecipes();

var container = document.getElementById("recipe-container");
var emptyMessage = document.getElementById("empty-message");

var params = new URLSearchParams(window.location.search);
var recipeId = params.get("id");

function showRecipe() {
    var recipe = recipes.find(function (item) {
        return String(item.id) === String(recipeId);
    });

    if (!recipe) {
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    var ingredients = recipe.ingredients.map(function (item) {
        return "<li>" + item + "</li>";
    }).join("");

    var instructions = recipe.instructions.map(function (item) {
        return "<li>" + item + "</li>";
    }).join("");

    container.innerHTML = `
        <section class="recipe-section">
            <div class="recipe-top">
                <img src="${recipe.image}" alt="${recipe.name}">

                <div class="recipe-info">
                    <h1>${recipe.name}</h1>
                    <p class="recipe-description">${recipe.description}</p>

                    <div class="recipe-time">
                        <span>Preparation Time: ${recipe.prepTime} minutes</span>
                        <span>Cooking Time: ${recipe.cookTime} minutes</span>
                        <span>Total Time: ${recipe.prepTime + recipe.cookTime} minutes</span>
                    </div>

                    <button id="favoriteButton" class="btn">
                        Add to Favorites
                    </button>
                </div>
            </div>

            <div class="ingredients">
                <h2>Ingredients</h2>
                <ul>${ingredients}</ul>
            </div>

            <div class="instructions">
                <h2>Instructions</h2>
                <ol>${instructions}</ol>
            </div>
        </section>
    `;

    document.getElementById("favoriteButton").addEventListener("click", function () {
        addToFavorites(recipe.id);
    });

    updateFavoriteButton(recipe.id);
}

function updateFavoriteButton(id) {
    var button = document.getElementById("favoriteButton");
    var user = getCurrentUser();

    if (!user || !user.id) {
        button.textContent = "Login to Add Favorites";
        button.disabled = true;
        return;
    }

    var favorites = getUserFavorites();

    if (favorites.includes(id)) {
        button.textContent = "Remove from Favorites";
    } else {
        button.textContent = "Add to Favorites";
    }

}

function addToFavorites(id) {
    var user = getCurrentUser();

    if (!user || !user.id) {
        alert("Please login first.");
        return;
    }

    var favorites = getUserFavorites();

    if (favorites.includes(id)) {
        favorites = favorites.filter(function (item) {
            return item !== id;
        });
    } else {
        favorites.push(id);
    }

    saveUserFavorites(favorites);
    updateFavoriteButton(id);

}

showRecipe();
