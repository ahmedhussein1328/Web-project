var container = document.getElementById("recipe-container");
var emptyMessage = document.getElementById("empty-message");

function escapeHTML(str) {
    var div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
}

function getRecipeId() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("id");

    if (!id && window.location.hash) {
        id = window.location.hash.substring(1);
    }

    return id || "pasta";
}

function formatIngredients(list) {
    if (!Array.isArray(list)) {
        return "";
    }

    return list.map(function (item) {
        if (typeof item === "string") {
            return "<li>" + escapeHTML(item) + "</li>";
        }
        var text = item.quantity ? item.quantity + " " + item.name : item.name;
        return "<li>" + escapeHTML(text) + "</li>";
    }).join("");
}

function formatInstructions(instructions) {
    var steps = [];

    if (Array.isArray(instructions)) {
        steps = instructions;
    } else if (typeof instructions === "string") {
        steps = instructions.split(/\r?\n/).map(function (line) {
            return line.replace(/^\s*\d+[.)]\s*/, "").trim();
        }).filter(function (line) {
            return line !== "";
        });
    }

    return steps.map(function (item) {
        return "<li>" + escapeHTML(item) + "</li>";
    }).join("");
}

function showRecipe() {
    if (!container || !emptyMessage) {
        return;
    }

    var recipes = getStoredRecipes();
    var recipeId = getRecipeId();

    var recipe = recipes.find(function (item) {
        return String(item.id) === String(recipeId);
    });

    if (!recipe) {
        container.innerHTML = "";
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    var prepTime = Number(recipe.prepTime) || 0;
    var cookTime = Number(recipe.cookTime) || 0;
    var totalTime = prepTime + cookTime;

    var ingredients = formatIngredients(recipe.ingredients);
    var instructions = formatInstructions(recipe.instructions);
    var imageHtml = recipe.image
        ? `<img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(recipe.name)}">`
        : "";

    container.innerHTML = `
        <section class="recipe-section" style="display: block;">
            <div class="recipe-top">
                ${imageHtml}

                <div class="recipe-info">
                    <h2>${escapeHTML(recipe.name)}</h2>
                    <p class="recipe-description">${escapeHTML(recipe.description || "")}</p>

                    <div class="recipe-time">
                        <span>Preparation Time: ${prepTime} minutes</span>
                        <span>Cooking Time: ${cookTime} minutes</span>
                        <span>Total Time: ${totalTime} minutes</span>
                    </div>

                    <button type="button" id="favoriteButton" class="btn" style="margin-top: 16px;">
                        Add to Favorites
                    </button>
                </div>
            </div>

            <div class="recipe-body">
                <div class="ingredients">
                    <h3>Ingredients</h3>
                    <ul>${ingredients}</ul>
                </div>

                <div class="instructions">
                    <h3>Instructions</h3>
                    <ol>${instructions}</ol>
                </div>
            </div>

            <a href="favorites.html" class="btn back-btn">Back to Favorites</a>
        </section>
    `;

    document.getElementById("favoriteButton").addEventListener("click", function () {
        addToFavorites(recipe.id);
    });

    updateFavoriteButton(recipe.id);
}

function isFavorite(favorites, id) {
    return favorites.some(function (item) {
        return String(item) === String(id);
    });
}

function updateFavoriteButton(id) {
    var button = document.getElementById("favoriteButton");
    var user = getCurrentUser();

    if (!button) {
        return;
    }

    if (!user || !user.id) {
        button.textContent = "Login to Add Favorites";
        button.disabled = true;
        return;
    }

    var favorites = getUserFavorites();

    if (isFavorite(favorites, id)) {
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

    if (isFavorite(favorites, id)) {
        favorites = favorites.filter(function (item) {
            return String(item) !== String(id);
        });
    } else {
        favorites.push(id);
    }

    saveUserFavorites(favorites);
    updateFavoriteButton(id);
}

window.addEventListener("hashchange", showRecipe);
showRecipe();
