================================================================================
IS231 - Web Technology | Phase 3
Project 1: Recipe Finder (Django + SQLite Migration)
================================================================================

1. PROJECT DESCRIPTION
--------------------------------------------------------------------------------
Recipe Finder is a full-stack web application migrated from Phase 2
(HTML/CSS/JavaScript with localStorage/sessionStorage) to Django with SQLite.
It preserves the original Phase 2 visual design, typography, colors, layouts,
and assets while moving all persistence, authentication, session management,
and role-based access control to the Django backend.

2. TECHNOLOGY STACK
--------------------------------------------------------------------------------
- Python 3.14
- Django 6.1.4 (no third-party Django packages)
- SQLite (db.sqlite3)
- HTML5 (Django Templates)
- CSS3 (Preserved Phase 2 stylesheets in static/css/)
- Vanilla JavaScript (Client-side validation & dynamic ingredient formset UI)

3. SETUP & RUN INSTRUCTIONS
--------------------------------------------------------------------------------
1. Create a virtual environment:
   py -m venv .venv

2. Activate the virtual environment (Windows PowerShell):
   .\.venv\Scripts\Activate.ps1

3. Install dependencies:
   pip install -r requirements.txt

4. Apply database migrations:
   python manage.py migrate

5. (Optional) Create a superuser:
   python manage.py createsuperuser

6. Run the development server:
   python manage.py runserver

7. Run automated tests:
   python manage.py test

4. DEMO CREDENTIALS (PRE-SEEDED IN db.sqlite3)
--------------------------------------------------------------------------------
- Superuser (Django Admin):
  Username: superadmin
  Password: SuperAdmin123!

- Administrator (App Dashboard):
  Username: admin_demo
  Password: AdminDemo123!

- Regular User (Browse & Favorites):
  Username: user_demo
  Password: UserDemo123!

5. DATABASE MODELS & RELATIONSHIPS
--------------------------------------------------------------------------------
A. accounts.User (extends AbstractUser; AUTH_USER_MODEL = 'accounts.User')
   - username: CharField (unique, case-insensitive constraint Lower('username'))
   - email: EmailField (unique, case-insensitive constraint Lower('email'))
   - password: CharField (Django PBKDF2 hashed)
   - role: CharField choices=[('user', 'User'), ('admin', 'Administrator')]

B. recipes.Recipe
   - name: CharField(max_length=60, MinLengthValidator(3)),
           UniqueConstraint(Lower('name'))
   - course: CharField choices=[('Appetizer', 'Appetizer'),
             ('Main Course', 'Main Course'), ('Dessert', 'Dessert')]
   - description: TextField(MinLengthValidator(20))
   - created_by: ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
   - Optional presentation fields (with defaults):
     cuisine, image_url, prep_time, cook_time, servings, difficulty

C. recipes.Ingredient
   - recipe: ForeignKey(Recipe, on_delete=models.CASCADE, related_name='ingredients')
   - name: CharField(max_length=40, MinLengthValidator(2))
   - quantity: CharField(max_length=60)

D. recipes.Favorite
   - user: ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
   - recipe: ForeignKey(Recipe, on_delete=models.CASCADE)
   - UniqueConstraint(fields=['user', 'recipe'])

6. NAMED URLS
--------------------------------------------------------------------------------
- recipes:home               -> /
- recipes:browse             -> /recipes/
- recipes:details            -> /recipes/<int:pk>/
- recipes:favorites          -> /favorites/
- recipes:remove_favorite    -> /favorites/<int:pk>/remove/
- recipes:admin_list         -> /manage/recipes/
- recipes:recipe_create      -> /manage/recipes/new/
- recipes:recipe_edit        -> /manage/recipes/<int:pk>/edit/
- recipes:recipe_delete      -> /manage/recipes/<int:pk>/delete/
- recipes:check_recipe_name  -> /manage/recipes/check-name/
- accounts:signup            -> /accounts/signup/
- accounts:login             -> /accounts/login/
- accounts:logout            -> /accounts/logout/
- accounts:check_username    -> /accounts/check-username/
- accounts:check_email       -> /accounts/check-email/

7. TWO-LAYER VALIDATION
--------------------------------------------------------------------------------
A. Client-Side Validation:
   - HTML5 attributes (required, minlength, maxlength, pattern, min, step)
     rendered by Django form widgets in accounts/forms.py and recipes/forms.py.
   - static/js/auth-validation.js:
     * Trims whitespace-only inputs using setCustomValidity().
     * Live password confirmation matching.
     * Async uniqueness checks via /accounts/check-username/ and
       /accounts/check-email/.
   - static/js/recipe-form-validation.js:
     * Trims text fields and rejects whitespace-only values.
     * Dynamic ingredient row cloning from #emptyIngredientTemplate,
       updating id_ingredients-TOTAL_FORMS.
     * Prevents removing the last remaining ingredient row.
     * Prevents duplicate ingredient names (case-insensitive) within a recipe.
     * Async recipe name uniqueness check via /manage/recipes/check-name/.
   - static/js/admin-dashboard.js:
     * Confirmation dialog before POST recipe deletion.

B. Server-Side Validation:
   - accounts/forms.py (SignUpForm, LoginForm):
     * Username: 3-20 chars, [A-Za-z0-9_]+, case-insensitive uniqueness.
     * Email: required, valid format, case-insensitive uniqueness.
     * Password: >= 8 chars, uppercase, lowercase, digit, confirmation match.
     * Role: restricted to 'user' or 'admin' (is_staff/is_superuser forced False).
     * LoginForm: single generic error "Invalid username or password.".
   - recipes/forms.py (RecipeForm, IngredientForm, BaseIngredientFormSet):
     * Recipe name: 3-60 chars, case-insensitive uniqueness.
     * Course: Appetizer, Main Course, or Dessert.
     * Description: minimum 20 characters.
     * IngredientFormSet: min_num=1, validate_min=True, can_delete=True,
       rejects duplicate ingredient names (case-insensitive).

8. PROJECT ASSUMPTIONS
--------------------------------------------------------------------------------
1. Shared Administrator Catalogue: All administrators share a single global
   recipe catalogue and can edit or delete any recipe regardless of creator.
   The original created_by user is preserved.
2. Optional Presentation Fields: Phase 2 UI elements (cuisine, image_url,
   prep_time, cook_time, servings, difficulty) are retained on Recipe with
   sensible defaults so existing cards, detail views, and admin table columns
   preserve the Phase 2 layout without conflicting with the Phase 3 schema.
3. Sessions: SESSION_EXPIRE_AT_BROWSER_CLOSE = True is configured in
   config/settings.py. Authentication uses Django sessions only (no localStorage
   or sessionStorage).
4. Legacy Phase 2 Files: Original root *.html, css/, js/, admin-recipes.css,
   and README.md files are preserved untouched for reference and are no longer
   loaded by the Django application.
================================================================================
