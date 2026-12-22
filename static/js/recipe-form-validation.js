(function () {
  "use strict";

  var recipeSelect = document.getElementById("recipe-select");
  if (recipeSelect) {
    recipeSelect.addEventListener("change", function () {
      var template = recipeSelect.dataset.editUrlTemplate;
      if (template && recipeSelect.value) {
        window.location.href = template.replace("/0/", "/" + encodeURIComponent(recipeSelect.value) + "/");
      }
    });
  }

  var form = document.getElementById("recipeForm");
  if (!form) return;

  var nameInput = document.getElementById("name");
  var descInput = document.getElementById("description");
  var container = document.getElementById("ingredientsContainer");
  var addBtn = document.getElementById("addIngredientBtn");
  var template = document.getElementById("emptyIngredientTemplate");
  var totalFormsInput = document.getElementById("id_ingredients-TOTAL_FORMS");

  var checkNameUrl = form.dataset.checkNameUrl;
  var excludeId = form.dataset.excludeId || "";

  function getActiveRows() {
    return Array.from(container.querySelectorAll(".ingredient-row")).filter(function (row) {
      return !row.hidden;
    });
  }

  function validateRecipeName() {
    if (!nameInput) return;
    var val = nameInput.value.trim();
    if (!val) {
      nameInput.setCustomValidity("Recipe name is required.");
    } else if (val.length < 3 || val.length > 60) {
      nameInput.setCustomValidity("Recipe name must be between 3 and 60 characters.");
    } else {
      nameInput.setCustomValidity("");
    }
  }

  function checkRecipeNameUnique() {
    validateRecipeName();
    if (!nameInput || !nameInput.checkValidity() || !checkNameUrl) return;
    var val = nameInput.value.trim();
    var url = checkNameUrl + "?name=" + encodeURIComponent(val);
    if (excludeId) {
      url += "&exclude_id=" + encodeURIComponent(excludeId);
    }
    fetch(url)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.taken) {
          nameInput.setCustomValidity("A recipe with this name already exists.");
        } else {
          validateRecipeName();
        }
      })
      .catch(function () {});
  }

  function validateDescription() {
    if (!descInput) return;
    var val = descInput.value.trim();
    if (!val) {
      descInput.setCustomValidity("Description is required.");
    } else if (val.length < 20) {
      descInput.setCustomValidity("Description must be at least 20 characters.");
    } else {
      descInput.setCustomValidity("");
    }
  }

  function validateIngredients() {
    var rows = getActiveRows();
    var seen = {};
    var valid = true;

    rows.forEach(function (row) {
      var ingName = row.querySelector(".ingredient-name-input");
      var ingQty = row.querySelector(".ingredient-quantity-input");

      if (ingName) {
        var trimmedName = ingName.value.trim();
        if (!trimmedName) {
          ingName.setCustomValidity("Ingredient name is required.");
          valid = false;
        } else if (trimmedName.length < 2 || trimmedName.length > 40) {
          ingName.setCustomValidity("Ingredient name must be between 2 and 40 characters.");
          valid = false;
        } else {
          var key = trimmedName.toLowerCase();
          if (seen[key]) {
            ingName.setCustomValidity("Duplicate ingredient name in the same recipe.");
            valid = false;
          } else {
            seen[key] = true;
            ingName.setCustomValidity("");
          }
        }
      }

      if (ingQty) {
        var trimmedQty = ingQty.value.trim();
        if (!trimmedQty) {
          ingQty.setCustomValidity("Quantity is required.");
          valid = false;
        } else {
          ingQty.setCustomValidity("");
        }
      }
    });

    return valid;
  }

  function attachRowListeners(row) {
    var ingName = row.querySelector(".ingredient-name-input");
    var ingQty = row.querySelector(".ingredient-quantity-input");
    var removeBtn = row.querySelector(".remove-ingredient-btn");

    if (ingName) {
      ingName.addEventListener("input", validateIngredients);
      ingName.addEventListener("change", validateIngredients);
    }
    if (ingQty) {
      ingQty.addEventListener("input", validateIngredients);
      ingQty.addEventListener("change", validateIngredients);
    }
    if (removeBtn) {
      removeBtn.addEventListener("click", function () {
        var activeRows = getActiveRows();
        if (activeRows.length <= 1) {
          window.alert("At least one ingredient is required.");
          return;
        }
        var deleteCheckbox = row.querySelector('input[type="checkbox"][name$="-DELETE"]');
        var idInput = row.querySelector('input[type="hidden"][name$="-id"]');
        if (deleteCheckbox && idInput && idInput.value) {
          deleteCheckbox.checked = true;
          row.hidden = true;
          if (ingName) ingName.required = false;
          if (ingQty) ingQty.required = false;
        } else {
          row.remove();
        }
        validateIngredients();
      });
    }
  }

  if (nameInput) {
    nameInput.addEventListener("input", validateRecipeName);
    nameInput.addEventListener("change", checkRecipeNameUnique);
  }
  if (descInput) {
    descInput.addEventListener("input", validateDescription);
  }

  getActiveRows().forEach(attachRowListeners);

  if (addBtn && template && totalFormsInput) {
    addBtn.addEventListener("click", function () {
      var index = parseInt(totalFormsInput.value, 10);
      var html = template.innerHTML.replace(/__prefix__/g, String(index));
      var wrapper = document.createElement("div");
      wrapper.innerHTML = html.trim();
      var newRow = wrapper.firstElementChild;
      container.appendChild(newRow);
      totalFormsInput.value = String(index + 1);
      attachRowListeners(newRow);
      validateIngredients();
    });
  }

  form.addEventListener("submit", function (e) {
    if (nameInput) {
      nameInput.value = nameInput.value.trim();
      validateRecipeName();
    }
    if (descInput) {
      descInput.value = descInput.value.trim();
      validateDescription();
    }
    getActiveRows().forEach(function (row) {
      var ingName = row.querySelector(".ingredient-name-input");
      var ingQty = row.querySelector(".ingredient-quantity-input");
      if (ingName) ingName.value = ingName.value.trim();
      if (ingQty) ingQty.value = ingQty.value.trim();
    });
    validateIngredients();

    if (!form.checkValidity()) {
      e.preventDefault();
      form.reportValidity();
    }
  });
})();
