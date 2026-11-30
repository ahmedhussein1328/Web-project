
var recipeData = [
    {
        id: "pasta",
        name: "Creamy Garlic Pasta",
        image: "images/pasta.jpg",
        description: "A creamy and delicious pasta recipe.",
        prepTime: 10,
        cookTime: 20,
        course: "Main Course",
        ingredients: [
            "200g pasta",
            "1 cup cooking cream",
            "2 cloves garlic",
            "2 tbsp butter",
            "Salt and black pepper",
            "Grated cheese"
        ],
        instructions: [
            "Boil the pasta in salted water.",
            "Melt the butter in a pan.",
            "Add the garlic and cook until fragrant.",
            "Pour in the cooking cream and stir.",
            "Add salt and black pepper.",
            "Mix the pasta with the sauce and add grated cheese."
        ]
    },
    {
        id: "chicken",
        name: "Grilled Chicken",
        image: "images/chicken.jpg",
        description: "Juicy chicken with tasty spices.",
        prepTime: 15,
        cookTime: 25,
        course: "Main Course",
        ingredients: [
            "2 chicken breasts",
            "2 tbsp olive oil",
            "2 garlic cloves",
            "1 tsp paprika",
            "Salt and black pepper",
            "Half a lemon"
        ],
        instructions: [
            "Mix olive oil, garlic, paprika, salt, pepper and lemon juice.",
            "Coat the chicken with the mixture.",
            "Leave the chicken to marinate.",
            "Heat the grill pan.",
            "Grill the chicken until fully cooked.",
            "Serve hot."
        ]
    },
    {
        id: "pancakes",
        name: "Fluffy Pancakes",
        image: "images/pancakes.jpg",
        description: "Soft pancakes for a lovely breakfast.",
        prepTime: 10,
        cookTime: 15,
        course: "Dessert",
        ingredients: [
            "1 cup flour",
            "1 cup milk",
            "1 egg",
            "2 tbsp sugar",
            "1 tsp baking powder",
            "1 tbsp melted butter",
            "Vanilla"
        ],
        instructions: [
            "Mix the flour, sugar and baking powder.",
            "Add the milk and egg.",
            "Add melted butter and vanilla.",
            "Mix until the batter is smooth.",
            "Heat a non-stick pan.",
            "Pour some batter into the pan.",
            "Flip when bubbles appear and cook the other side."
        ]
    },
    {
        id: "salad",
        name: "Fresh Vegetable Salad",
        image: "images/salad.jpg",
        description: "A fresh and healthy mix of vegetables.",
        prepTime: 15,
        cookTime: 0,
        course: "Appetizer",
        ingredients: [
            "2 tomatoes",
            "1 cucumber",
            "1 lettuce",
            "1 carrot",
            "2 tbsp olive oil",
            "1 tbsp lemon juice",
            "Salt and black pepper"
        ],
        instructions: [
            "Wash all the vegetables.",
            "Cut the tomatoes and cucumber.",
            "Chop the lettuce.",
            "Grate the carrot.",
            "Put all vegetables in a bowl.",
            "Add olive oil, lemon juice, salt and pepper.",
            "Mix everything together."
        ]
    }
];

if (localStorage.getItem("recipes") === null) {
    localStorage.setItem("recipes", JSON.stringify(recipeData));
}

// Front-end only: filters the cards already on the page (no database).
(function () {
  var form = document.getElementById('filter-form');
  var nameInput = document.getElementById('search-name');
  var ingInput = document.getElementById('search-ingredient');
  var courseSelect = document.getElementById('filter-course');
  var cards = document.querySelectorAll('.recipe-card');
  var grid = document.getElementById('recipe-grid');
  var empty = document.getElementById('empty-state');
  var count = document.getElementById('results-count');

  function applyFilters() {
    var name = nameInput.value.trim().toLowerCase();
    var ing = ingInput.value.trim().toLowerCase();
    var course = courseSelect.value;
    var shown = 0;

    cards.forEach(function (card) {
      var okName = card.dataset.name.toLowerCase().indexOf(name) !== -1;
      var okIng = card.dataset.ingredients.toLowerCase().indexOf(ing) !== -1;
      var okCourse = course === '' || card.dataset.course === course;
      var match = okName && okIng && okCourse;
      card.hidden = !match;
      if (match) shown++;
    });

    empty.hidden = shown !== 0;
    grid.hidden = shown === 0;
    count.textContent = shown === 0
      ? 'No recipes match your search'
      : 'Showing ' + shown + (shown === 1 ? ' recipe' : ' recipes');
  }

  function clearFilters() {
    form.reset();
    applyFilters();
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); applyFilters(); });
  form.addEventListener('reset', function () { setTimeout(applyFilters, 0); });
  nameInput.addEventListener('input', applyFilters);
  ingInput.addEventListener('input', applyFilters);
  courseSelect.addEventListener('change', applyFilters);
  document.getElementById('empty-reset').addEventListener('click', clearFilters);

  // Support ?name=...&ingredient=...&course=... (e.g. coming from the home page)
  var params = new URLSearchParams(window.location.search);
  nameInput.value = params.get('name') || '';
  ingInput.value = params.get('ingredient') || '';
  courseSelect.value = params.get('course') || '';
  applyFilters();
})();
