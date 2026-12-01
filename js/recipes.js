
var recipes = JSON.parse(localStorage.getItem("recipes")) || [];

var form = document.getElementById("filter-form");
var nameInput = document.getElementById("search-name");
var ingInput = document.getElementById("search-ingredient");
var courseSelect = document.getElementById("filter-course");
var grid = document.getElementById("recipe-grid");
var empty = document.getElementById("empty-state");
var count = document.getElementById("results-count");

function showRecipes() {
    var name = nameInput.value.trim().toLowerCase();
    var ingredient = ingInput.value.trim().toLowerCase();
    var course = courseSelect.value.toLowerCase();

    var filteredRecipes = recipes.filter(function (recipe) {
        var recipeName = (recipe.name || "").toLowerCase();

        var recipeIngredients = Array.isArray(recipe.ingredients)
            ? recipe.ingredients.join(" ").toLowerCase()
            : "";

        var recipeCourse = (recipe.course || "").toLowerCase();

        return recipeName.includes(name) &&
            recipeIngredients.includes(ingredient) &&
            (course === "" || recipeCourse === course);
    });

    grid.innerHTML = "";

    filteredRecipes.forEach(function (recipe) {
        var card = document.createElement("article");
        card.className = "recipe-card";

        var image = document.createElement("img");
        image.src = recipe.image || "";
        image.alt = recipe.name || "Recipe";

        var body = document.createElement("div");
        body.className = "recipe-card-body";

        var tag = document.createElement("span");
        tag.className = "course-tag";
        tag.textContent = recipe.course || "";

        var title = document.createElement("h2");
        title.textContent = recipe.name || "";

        var description = document.createElement("p");
        description.textContent = recipe.description || "";

        var link = document.createElement("a");
        link.href = "recipe-details.html?id=" + encodeURIComponent(recipe.id);
        link.className = "btn";
        link.textContent = "View Recipe";

        body.appendChild(tag);
        body.appendChild(title);
        body.appendChild(description);
        body.appendChild(link);

        card.appendChild(image);
        card.appendChild(body);

        grid.appendChild(card);
    });

    empty.hidden = filteredRecipes.length !== 0;
    grid.hidden = filteredRecipes.length === 0;

    count.textContent = filteredRecipes.length === 0
        ? "No recipes match your search"
        : "Showing " + filteredRecipes.length +
        (filteredRecipes.length === 1 ? " recipe" : " recipes");
}

function clearFilters() {
    form.reset();
    showRecipes();
}

form.addEventListener("submit", function (e) {
    e.preventDefault();
    showRecipes();
});

form.addEventListener("reset", function () {
    setTimeout(showRecipes, 0);
});

nameInput.addEventListener("input", showRecipes);
ingInput.addEventListener("input", showRecipes);
courseSelect.addEventListener("change", showRecipes);

document.getElementById("empty-reset").addEventListener("click", clearFilters);

var params = new URLSearchParams(window.location.search);

nameInput.value = params.get("name") || "";
ingInput.value = params.get("ingredient") || "";
courseSelect.value = params.get("course") || "";

showRecipes();
