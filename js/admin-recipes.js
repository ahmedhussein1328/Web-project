// ===== Data =====
const STORAGE_KEY = "recipes";

const defaultRecipes = [
  { id: 1, icon: "🥞", name: "Fluffy Pancakes",  course: "Breakfast",   cuisine: "American", difficulty: "Easy",   status: "Published" },
  { id: 2, icon: "🍝", name: "Creamy Pasta",     course: "Main Course", cuisine: "Italian",  difficulty: "Medium", status: "Published" },
  { id: 3, icon: "🍰", name: "Chocolate Cake",   course: "Dessert",     cuisine: "American", difficulty: "Medium", status: "Published" },
  { id: 4, icon: "🍚", name: "Egyptian Koshari", course: "Main Course", cuisine: "Egyptian", difficulty: "Medium", status: "Published" },
  { id: 5, icon: "🥭", name: "Mango Smoothie",   course: "Drink",       cuisine: "Other",    difficulty: "Easy",   status: "Draft" }
];

function loadRecipes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error("Could not read recipes:", e);
  }
  return [...defaultRecipes];
}

function saveRecipes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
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


function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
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

  tbody.innerHTML = recipes.map(r => `
    <tr data-id="${r.id}">
      <td><span class="recipe-mark">${r.icon || "🍽️"}</span>${escapeHTML(r.name)}</td>
      <td>${escapeHTML(r.course)}</td>
      <td>${escapeHTML(r.cuisine)}</td>
      <td><span class="difficulty ${r.difficulty.toLowerCase()}">${escapeHTML(r.difficulty)}</span></td>
      <td>
        <span class="status ${r.status.toLowerCase()}"
              data-action="toggle"
              style="cursor:pointer"
              title="Click to change status">${escapeHTML(r.status)}</span>
      </td>
      <td class="actions">
        <a class="action-link edit" href="add-recipe.html?id=${r.id}">Edit</a>
        <a class="action-link delete" href="#" data-action="delete">Delete</a>
      </td>
    </tr>
  `).join("");
}

function renderStats() {
  const categories = new Set(recipes.map(r => r.course));
  const published  = recipes.filter(r => r.status === "Published").length;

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
  const id     = Number(row.dataset.id);
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return;

  if (target.dataset.action === "delete") {
    if (confirm(`Delete "${recipe.name}"?`)) {
      recipes = recipes.filter(r => r.id !== id);
      refresh();
    }
  }

  if (target.dataset.action === "toggle") {
    recipe.status = recipe.status === "Published" ? "Draft" : "Published";
    refresh();
  }
});


refresh();