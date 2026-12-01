// Add Recipe page

var form = document.querySelector("form");

form.addEventListener("submit", function (event) {
  // stop the page from reloading
  event.preventDefault();

  // get the values from the form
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

  // get the 3 ingredients and quantities using a loop
  var ingredients = [];
  for (var i = 1; i <= 3; i++) {
    var ingredientName = document.getElementById("ingredient" + i).value.trim();
    var quantity = document.getElementById("quantity" + i).value.trim();

    if (ingredientName === "" || quantity === "") {
      alert("Please fill ingredient " + i + " and its quantity.");
      return;
    }

    ingredients.push({ name: ingredientName, quantity: quantity });
  }

  // put everything in one object
  var recipe = {
    id: Date.now(),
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

  // get the old recipes from localStorage (or an empty list)
  var recipes = JSON.parse(localStorage.getItem("recipes")) || [];

  // add the new recipe and save
  recipes.push(recipe);
  localStorage.setItem("recipes", JSON.stringify(recipes));

  alert("Recipe saved successfully!");
  form.reset();

  // go back to the dashboard
  window.location.href = "admin-recipes.html";
});