// Front-end filtering + sync with recipes stored in localStorage.
(function () {
  var form = document.getElementById('filter-form');
  var nameInput = document.getElementById('search-name');
  var ingInput = document.getElementById('search-ingredient');
  var courseSelect = document.getElementById('filter-course');
  var grid = document.getElementById('recipe-grid');
  var empty = document.getElementById('empty-state');
  var count = document.getElementById('results-count');

  var courseLabels = {
    breakfast: 'Breakfast',
    main: 'Main Course',
    dessert: 'Dessert',
    snack: 'Snack',
    drink: 'Drink'
  };

  function formatCourse(course) {
    if (!course) return '';
    return courseLabels[String(course).toLowerCase()] || course;
  }

  function formatIngredientText(ingredients) {
    if (!Array.isArray(ingredients)) return '';
    return ingredients.map(function (item) {
      return typeof item === 'string' ? item : (item.name || '');
    }).join(', ').toLowerCase();
  }

  function escapeHTML(str) {
    var div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  function syncStoredRecipes() {
    if (typeof getStoredRecipes !== 'function' || !grid) {
      return;
    }

    var stored = getStoredRecipes();
    var staticIds = ['pasta', 'chicken', 'pancakes', 'salad'];
    var adminSampleIds = ['koshary', 'chocolate-cake', 'mango-smoothie'];

    // Update or remove the 4 built-in static cards if edited/deleted in admin
    var existingCards = grid.querySelectorAll('.recipe-card');
    existingCards.forEach(function (card) {
      var link = card.querySelector('a.btn');
      if (!link) return;
      var href = link.getAttribute('href') || '';
      var hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;

      var id = href.substring(hashIndex + 1);
      var match = stored.find(function (r) { return String(r.id) === id; });

      if (!match || match.status === 'Draft') {
        card.remove();
        return;
      }

      var courseLabel = formatCourse(match.course);
      card.dataset.name = match.name || '';
      card.dataset.course = courseLabel;
      card.dataset.ingredients = formatIngredientText(match.ingredients);

      var tag = card.querySelector('.course-tag');
      var title = card.querySelector('h2');
      var desc = card.querySelector('p');
      var img = card.querySelector('img');
      if (tag) tag.textContent = courseLabel;
      if (title) title.textContent = match.name || '';
      if (desc) desc.textContent = match.description || '';
      if (img && match.image) {
        img.src = match.image;
        img.alt = match.name || '';
      }
    });

    // Append newly added published recipes from Add Recipe / Edit Recipe
    stored.forEach(function (recipe) {
      var idStr = String(recipe.id);
      if (staticIds.indexOf(idStr) !== -1 || adminSampleIds.indexOf(idStr) !== -1) {
        return;
      }
      if (recipe.status === 'Draft') {
        return;
      }

      var courseLabel = formatCourse(recipe.course);
      var card = document.createElement('article');
      card.className = 'recipe-card';
      card.dataset.name = recipe.name || '';
      card.dataset.course = courseLabel;
      card.dataset.ingredients = formatIngredientText(recipe.ingredients);

      var imgHtml = recipe.image
        ? '<img src="' + escapeHTML(recipe.image) + '" alt="' + escapeHTML(recipe.name) + '">'
        : '';

      card.innerHTML =
        imgHtml +
        '<div class="recipe-card-body">' +
          '<span class="course-tag">' + escapeHTML(courseLabel) + '</span>' +
          '<h2>' + escapeHTML(recipe.name) + '</h2>' +
          '<p>' + escapeHTML(recipe.description || '') + '</p>' +
          '<a href="recipe-details.html?id=' + encodeURIComponent(recipe.id) + '" class="btn">View Recipe</a>' +
        '</div>';

      grid.appendChild(card);
    });
  }

  syncStoredRecipes();
  var cards = document.querySelectorAll('.recipe-card');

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
