// Edit Recipe page

var form = document.querySelector("form");

// get the recipe id from the link, for example Edit.html?id=123
var params = new URLSearchParams(window.location.search);
var recipeId = params.get("id");

// if there is no id, we edit the sample Koshary recipe
if (recipeId === null) {
  recipeId = "koshary";
}

// get all saved recipes
var recipes = JSON.parse(localStorage.getItem("recipes")) || [];

// look for the recipe with this id
var foundIndex = -1;
for (var i = 0; i < recipes.length; i++) {
  if (String(recipes[i].id) === String(recipeId)) {
    foundIndex = i;
  }
}

// if the recipe was saved before, fill the form with its data
// (if not, the form keeps the Koshary values written in the HTML)
if (foundIndex !== -1) {
  fillForm(recipes[foundIndex]);
}

function fillForm(recipe) {
  document.getElementById("name").value = recipe.name;
  document.getElementById("course").value = recipe.course;
  document.getElementById("cuisine").value = recipe.cuisine;
  document.getElementById("description").value = recipe.description;
  document.getElementById("image").value = recipe.image;
  document.getElementById("prep-time").value = recipe.prepTime;
  document.getElementById("cook-time").value = recipe.cookTime;
  document.getElementById("servings").value = recipe.servings;
  document.getElementById("difficulty").value = recipe.difficulty;
  document.getElementById("instructions").value = recipe.instructions;

  for (var j = 0; j < 3; j++) {
    document.getElementById("ingredient" + (j + 1)).value = recipe.ingredients[j].name;
    document.getElementById("quantity" + (j + 1)).value = recipe.ingredients[j].quantity;
  }

  document.getElementById("vegetarian").checked = recipe.vegetarian;
  document.getElementById("vegan").checked = recipe.vegan;
  document.getElementById("gluten-free").checked = recipe.glutenFree;
  document.getElementById("dairy-free").checked = recipe.dairyFree;
}

// when the user clicks "Update Recipe"
form.addEventListener("submit", function (event) {
  event.preventDefault();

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

  var updatedRecipe = {
    id: recipeId,
    name: name,
    course: course,
    cuisine: cuisine,
    description: description,
    image: image,
    prepTime: prepTime,
    cookTime: cookTime,
    servings: servings,
    difficulty: difficulty,
    ingredients: ingredients,
    instructions: instructions,
    vegetarian: document.getElementById("vegetarian").checked,
    vegan: document.getElementById("vegan").checked,
    glutenFree: document.getElementById("gluten-free").checked,
    dairyFree: document.getElementById("dairy-free").checked
  };

  // keep the original id type if the recipe already exists
  if (foundIndex !== -1) {
    updatedRecipe.id = recipes[foundIndex].id;
    recipes[foundIndex] = updatedRecipe;   // replace the old recipe
  } else {
    recipes.push(updatedRecipe);           // first time saving the sample
  }

  localStorage.setItem("recipes", JSON.stringify(recipes));

  alert("Recipe updated successfully!");
  window.location.href = "admin-recipes.html";
});
