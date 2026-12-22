(function () {
  "use strict";

  var deleteForms = document.querySelectorAll(".delete-recipe-form");
  deleteForms.forEach(function (form) {
    form.addEventListener("submit", function (e) {
      var name = form.dataset.recipeName || "this recipe";
      if (!window.confirm('Delete "' + name + '"? This will also remove it from user favorites.')) {
        e.preventDefault();
      }
    });
  });
})();
