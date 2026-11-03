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
