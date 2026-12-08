// Edit Recipe page

var form = document.getElementById("edit-form") || document.querySelector("form");
var recipeSelect = document.getElementById("recipe-select");
var selectMessage = document.getElementById("select-message");

var params = new URLSearchParams(window.location.search);
var requestedId = params.get("id");
var selectedRecipeId = null;

function loadAllRecipes() {
  if (typeof getStoredRecipes === "function") {
    return getStoredRecipes();
  }
  try {
    return JSON.parse(localStorage.getItem("recipes")) || [];
  } catch (e) {
    return [];
  }
}

function showSelectMessage(text) {
  if (!selectMessage) return;
  if (text) {
    selectMessage.textContent = text;
    selectMessage.hidden = false;
  } else {
    selectMessage.textContent = "";
    selectMessage.hidden = true;
  }
}

function findRecipeById(recipes, id) {
  if (id === null || id === undefined || id === "") {
    return -1;
  }
  for (var i = 0; i < recipes.length; i++) {
    if (String(recipes[i].id) === String(id)) {
      return i;
    }
  }
  return -1;
}

function populateRecipeDropdown(recipes) {
  if (!recipeSelect) return;

  recipeSelect.innerHTML = "";

  var defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = recipes.length > 0
    ? "-- Choose a recipe --"
    : "-- No recipes available --";
  recipeSelect.appendChild(defaultOption);

  for (var i = 0; i < recipes.length; i++) {
    var option = document.createElement("option");
    option.value = String(recipes[i].id);
    option.textContent = recipes[i].name || ("Recipe " + (i + 1));
    recipeSelect.appendChild(option);
  }

  recipeSelect.disabled = recipes.length === 0;
}

function normalizeCourseValue(course) {
  if (!course) return "";
  var map = {
    "breakfast": "breakfast",
    "main course": "main",
    "main": "main",
    "dessert": "dessert",
    "snack": "snack",
    "appetizer": "snack",
    "drink": "drink"
  };
  return map[String(course).toLowerCase()] || String(course).toLowerCase();
}

function normalizeSelectValue(value) {
  return value ? String(value).toLowerCase() : "";
}

function fillForm(recipe) {
  document.getElementById("name").value = recipe.name || "";
  document.getElementById("course").value = normalizeCourseValue(recipe.course);
  document.getElementById("cuisine").value = normalizeSelectValue(recipe.cuisine);
  document.getElementById("description").value = recipe.description || "";
  document.getElementById("image").value = recipe.image || "";
  document.getElementById("prep-time").value = recipe.prepTime !== undefined ? recipe.prepTime : 10;
  document.getElementById("cook-time").value = recipe.cookTime !== undefined ? recipe.cookTime : 0;
  document.getElementById("servings").value = recipe.servings !== undefined ? recipe.servings : 1;
  document.getElementById("difficulty").value = normalizeSelectValue(recipe.difficulty);

  if (Array.isArray(recipe.instructions)) {
    document.getElementById("instructions").value = recipe.instructions.join("\n");
  } else {
    document.getElementById("instructions").value = recipe.instructions || "";
  }

  for (var j = 0; j < 3; j++) {
    var ing = recipe.ingredients && recipe.ingredients[j];
    if (ing && typeof ing === "object") {
      document.getElementById("ingredient" + (j + 1)).value = ing.name || "";
      document.getElementById("quantity" + (j + 1)).value = ing.quantity || "";
    } else if (typeof ing === "string") {
      document.getElementById("ingredient" + (j + 1)).value = ing;
      document.getElementById("quantity" + (j + 1)).value = "";
    } else {
      document.getElementById("ingredient" + (j + 1)).value = "";
      document.getElementById("quantity" + (j + 1)).value = "";
    }
  }

  document.getElementById("vegetarian").checked = Boolean(recipe.vegetarian);
  document.getElementById("vegan").checked = Boolean(recipe.vegan);
  document.getElementById("gluten-free").checked = Boolean(recipe.glutenFree);
  document.getElementById("dairy-free").checked = Boolean(recipe.dairyFree);
}

function selectRecipeById(id) {
  var recipes = loadAllRecipes();
  var index = findRecipeById(recipes, id);

  if (index === -1) {
    selectedRecipeId = null;
    if (form) form.hidden = true;
    return false;
  }

  selectedRecipeId = recipes[index].id;
  if (recipeSelect) {
    recipeSelect.value = String(selectedRecipeId);
  }
  fillForm(recipes[index]);
  if (form) form.hidden = false;
  showSelectMessage("");
  return true;
}

// Initialize dropdown on page load
var initialRecipes = loadAllRecipes();
populateRecipeDropdown(initialRecipes);

if (initialRecipes.length === 0) {
  if (form) form.hidden = true;
  showSelectMessage("No recipes are currently stored. Please add a recipe first.");
} else if (requestedId !== null && requestedId !== "") {
  if (!selectRecipeById(requestedId)) {
    showSelectMessage("The requested recipe was not found. Please select a recipe to edit.");
  }
} else {
  if (form) form.hidden = true;
  showSelectMessage("Please choose a recipe from the dropdown to load its details.");
}

// Load selected recipe when user changes the dropdown
if (recipeSelect) {
  recipeSelect.addEventListener("change", function () {
    var chosenId = recipeSelect.value;

    if (!chosenId) {
      selectedRecipeId = null;
      if (form) form.hidden = true;
      showSelectMessage("Please choose a recipe from the dropdown to load its details.");
      return;
    }

    if (!selectRecipeById(chosenId)) {
      showSelectMessage("Selected recipe could not be found.");
    }
  });
}

// when the user clicks "Update Recipe"
form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (selectedRecipeId === null || selectedRecipeId === "") {
    showSelectMessage("Please select a recipe to edit before updating.");
    alert("Please select a recipe to edit first.");
    return;
  }

  var name = document.getElementById("name").value.trim();
  var course = document.getElementById("course").value;
  var cuisine = document.getElementById("cuisine").value;
  var description = document.getElementById("description").value.trim();
  var image = document.getElementById("image").value.trim();
  var prepTime = document.getElementById("prep-time").value;
  var cookTime = document.getElementById("cook-time").value;
  var servings = document.getElementById("servings").value;
  var difficulty = document.getElementById("difficulty").value;
  var instructions = document.getElementById("instructions").value.trim();

  // check the values
  if (name === "") {
    alert("Please enter the recipe name.");
    return;
  }

  if (course === "") {
    alert("Please select a course.");
    return;
  }

  if (description === "") {
    alert("Please enter a description.");
    return;
  }

  if (prepTime === "" || Number(prepTime) < 1) {
    alert("Preparation time must be at least 1 minute.");
    return;
  }

  if (cookTime === "" || Number(cookTime) < 0) {
    alert("Cooking time cannot be negative.");
    return;
  }

  if (servings === "" || Number(servings) < 1) {
    alert("Servings must be at least 1.");
    return;
  }

  if (difficulty === "") {
    alert("Please select a difficulty.");
    return;
  }

  if (instructions === "") {
    alert("Please write the instructions.");
    return;
  }

  var ingredients = [];
  for (var k = 1; k <= 3; k++) {
    var ingredientName = document.getElementById("ingredient" + k).value.trim();
    var quantity = document.getElementById("quantity" + k).value.trim();

    if (ingredientName === "" || quantity === "") {
      alert("Please fill ingredient " + k + " and its quantity.");
      return;
    }

    ingredients.push({ name: ingredientName, quantity: quantity });
  }

  // Re-read recipes from localStorage and locate the selected recipe by ID
  var latestRecipes = loadAllRecipes();
  var targetIndex = findRecipeById(latestRecipes, selectedRecipeId);

  if (targetIndex === -1) {
    showSelectMessage("Selected recipe was not found in storage. Update cancelled.");
    alert("Selected recipe was not found. Cannot update.");
    return;
  }

  var existing = latestRecipes[targetIndex];

  var updatedRecipe = {
    id: existing.id,
    icon: existing.icon || "🍽️",
    name: name,
    course: course,
    cuisine: cuisine,
    description: description,
    image: image,
    prepTime: Number(prepTime),
    cookTime: Number(cookTime),
    servings: Number(servings),
    difficulty: difficulty,
    status: existing.status || "Published",
    ingredients: ingredients,
    instructions: instructions,
    vegetarian: document.getElementById("vegetarian").checked,
    vegan: document.getElementById("vegan").checked,
    glutenFree: document.getElementById("gluten-free").checked,
    dairyFree: document.getElementById("dairy-free").checked
  };

  latestRecipes[targetIndex] = updatedRecipe;
  localStorage.setItem("recipes", JSON.stringify(latestRecipes));

  alert("Recipe updated successfully!");
  window.location.href = "admin-recipes.html";
});
