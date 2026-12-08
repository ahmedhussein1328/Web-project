// ===== Data =====
function loadRecipes() {
  if (typeof getStoredRecipes === "function") {
    return getStoredRecipes();
  }
  try {
    const saved = localStorage.getItem("recipes");
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error("Could not read recipes:", e);
  }
  return [];
}

function saveRecipes() {
  try {
    localStorage.setItem("recipes", JSON.stringify(recipes));
  } catch (e) {
    console.error("Could not save recipes:", e);
  }
}

let recipes = loadRecipes();

const tbody      = document.getElementById("recipeBody");
const statTotal  = document.getElementById("statTotal");
const statCats   = document.getElementById("statCategories");
const statPub    = document.getElementById("statPublished");
const shownCount = document.getElementById("shownCount");

const courseLabels = {
  breakfast: "Breakfast",
  main: "Main Course",
  dessert: "Dessert",
  snack: "Snack",
  drink: "Drink"
};

function formatCourse(course) {
  if (!course) return "Other";
  return courseLabels[String(course).toLowerCase()] || course;
}

function capitalize(str, fallback) {
  if (!str) return fallback;
  const s = String(str);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

function renderTable() {
  if (recipes.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding:30px;">
          No recipes yet. Click "Add New Recipe" to create one.
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = recipes.map(r => {
    const course = formatCourse(r.course);
    const cuisine = capitalize(r.cuisine, "Other");
    const difficulty = capitalize(r.difficulty, "Easy");
    const status = r.status || "Published";

    return `
      <tr data-id="${escapeHTML(r.id)}">
        <td><span class="recipe-mark">${r.icon || "🍽️"}</span>${escapeHTML(r.name)}</td>
        <td>${escapeHTML(course)}</td>
        <td>${escapeHTML(cuisine)}</td>
        <td><span class="difficulty ${difficulty.toLowerCase()}">${escapeHTML(difficulty)}</span></td>
        <td>
          <span class="status ${status.toLowerCase()}"
                data-action="toggle"
                style="cursor:pointer"
                title="Click to change status">${escapeHTML(status)}</span>
        </td>
        <td class="actions">
          <a class="action-link edit" href="Edit.html?id=${encodeURIComponent(r.id)}">Edit</a>
          <a class="action-link delete" href="#" data-action="delete">Delete</a>
        </td>
      </tr>
    `;
  }).join("");
}

function renderStats() {
  const categories = new Set(recipes.map(r => formatCourse(r.course)));
  const published  = recipes.filter(r => (r.status || "Published") === "Published").length;

  statTotal.textContent  = recipes.length;
  statCats.textContent   = categories.size;
  statPub.textContent    = published;
  shownCount.textContent = recipes.length;
}

function refresh() {
  renderTable();
  renderStats();
  saveRecipes();
}

tbody.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;

  e.preventDefault();

  const row    = target.closest("tr");
  const id     = row.dataset.id;
  const recipe = recipes.find(r => String(r.id) === String(id));
  if (!recipe) return;

  if (target.dataset.action === "delete") {
    if (confirm(`Delete "${recipe.name}"?`)) {
      recipes = recipes.filter(r => String(r.id) !== String(id));
      refresh();
    }
  }

  if (target.dataset.action === "toggle") {
    const currentStatus = recipe.status || "Published";
    recipe.status = currentStatus === "Published" ? "Draft" : "Published";
    refresh();
  }
});

refresh();
