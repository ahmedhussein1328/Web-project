================================================================================

IS231 - Web Technology | Phase 2

Project 1: Recipe Finder

================================================================================



1. STORAGE KEYS & DATA SCHEMA (TABLES)

--------------------------------------------------------------------------------

All application data is persisted in the browser's `localStorage` using a project

prefix (`recipeFinder_`) to avoid key collisions, while active login sessions

are managed via `sessionStorage`.



A. localStorage Keys & Record Structures:

   1. `recipeFinder_users` (JSON Array of User objects)

      - `id`: Number (System-generated unique ID via counter)

      - `username`: String (3-20 chars, unique, case-insensitive)

      - `email`: String (Valid email format, unique, case-insensitive)

      - `password`: String (SHA-256 hashed string via Web Crypto API)

      - `role`: String ("user" or "admin")



   2. `recipeFinder_recipes` (JSON Array of Recipe objects)

      - `id`: Number (System-generated unique ID via counter)

      - `name`: String (3-60 chars, unique, case-insensitive)

      - `course`: String ("Appetizer", "Main Course", or "Dessert")

      - `ingredients`: Array of Objects -> `{ name: String, quantity: String }`

      - `description`: String (Min 20 chars; contains description & instructions)

      - `createdBy`: Number (User ID of the administrator who created the recipe)



   3. `recipeFinder_favorites` (JSON Array of Favorite objects)

      - `id`: Number (System-generated unique ID via counter)

      - `userId`: Number (Foreign key referencing `users.id`)

      - `recipeId`: Number (Foreign key referencing `recipes.id`)



   4. ID Counters (Prevent ID reuse after deletion):

      - `recipeFinder_users_nextId`: Number

      - `recipeFinder_recipes_nextId`: Number

      - `recipeFinder_favorites_nextId`: Number



B. sessionStorage Key & Structure:

   1. `recipeFinder_session` (JSON Object - cleared on tab close or logout)

      - `id`: Number (Logged-in user's ID)

      - `username`: String (Logged-in user's username)

      - `role`: String ("user" or "admin")

      *(Note: Passwords are never stored in sessionStorage).*



================================================================================

2. FORM VALIDATION RULES (TWO-LAYER VALIDATION)

--------------------------------------------------------------------------------

HTML5 built-in validation handles format, length, and required checks, while

JavaScript handles cross-field checks, storage uniqueness, whitespace trimming,

and dynamic rows using `setCustomValidity()`.



A. Sign-Up Form (`signup.html`):

   - HTML5 Attributes:

     * Username: `required`, `minlength="3"`, `maxlength="20"`,

       `pattern="[A-Za-z0-9_]+"` with descriptive `title`.

     * Email: `type="email"`, `required`.

     * Password: `required`, `minlength="8"`,

       `pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}"` with descriptive `title`.

     * Confirm Password: `type="password"`, `required`.

     * Role: `required` selection restricted to "User" or "Administrator".

   - JavaScript Validation:

     * Trims all text inputs and rejects whitespace-only values.

     * Ensures `Confirm Password` matches `Password` (re-checked dynamically on

       input/change of either password field).

     * Verifies `Username` is unique (case-insensitive) across stored users.

     * Verifies `Email` is unique (case-insensitive) across stored users.



B. Login Form (`login.html`):

   - HTML5 Attributes:

     * Username: `required`.

     * Password: `required`.

   - JavaScript Validation:

     * Trims username input and hashes password using SHA-256 to match against

       stored user credentials.

     * Displays a single generic error message ("Invalid username or password")

       without revealing which field failed.



C. Add / Edit Recipe Form (`recipe-form.html` / `Edit.html`):

   - HTML5 Attributes:

     * Recipe Name: `required`, `minlength="3"`, `maxlength="60"`.

     * Course: `required` `<select>` with an empty default option, followed by

       "Appetizer", "Main Course", and "Dessert".

     * Ingredient Name (per row): `required`, `minlength="2"`, `maxlength="40"`.

     * Ingredient Quantity (per row): `required`.

     * Description & Instructions: `<textarea>` with `required`, `minlength="20"`.

   - JavaScript Validation:

     * Trims all text fields (name, ingredient names, quantities, description)

       and rejects whitespace-only inputs.

     * Ensures `Recipe Name` is unique (case-insensitive) among all stored

       recipes, skipping the current recipe record when in Edit mode.

     * Enforces at least one ingredient row at all times (prevents removal of

       the last remaining row).

     * Dynamically added ingredient rows inherit all HTML5 validation attributes.

     * Prevents duplicate ingredient names (case-insensitive) within the same

       recipe.



D. Browse & Search Form (`recipes.html`):

   - HTML5 Attributes:

     * Standard text inputs for Recipe Name and Ingredient, and `<select>` for

       Course (all optional to allow flexible filtering).

   - JavaScript Logic:

     * Trims search queries and performs case-insensitive partial matching

       across active filters combined with logical AND.



================================================================================

3. PROJECT ASSUMPTIONS

--------------------------------------------------------------------------------

1. Shared Admin Catalogue: All administrators share a single global recipe

   catalogue and are permitted to edit or delete any recipe regardless of which

   administrator originally created it. The original creator's ID (`createdBy`)

   remains preserved in the record.

2. Empty Search Behavior: Leaving all search/filter fields empty (or clicking

   the "Clear" button) displays the complete list of stored recipes.

3. Multi-Criteria Search: When multiple search filters (Recipe Name, Ingredient,

   Course) are filled simultaneously, results must satisfy all active criteria

   (AND logic). The ingredient filter checks every ingredient item inside a

   recipe's ingredients array.

4. Cascade Deletion: Deleting a recipe permanently removes the recipe from

   `recipeFinder_recipes` and automatically cleans up all associated records

   in `recipeFinder_favorites` so no orphaned favorites remain.

5. Fresh State: No demo accounts or recipes are hard-coded; a brand-new browser

   session starts completely empty and displays clean empty-state messages until

   users and recipes are registered via the UI.



================================================================================

4. SECURITY NOTE ON PASSWORD STORAGE (PHASE 2 vs. PHASE 3)

--------------------------------------------------------------------------------

In Phase 2, passwords are hashed client-side using the browser's built-in Web

Crypto API (`SHA-256`) before being saved to `localStorage`. However, storing

credentials or password hashes in `localStorage` is fundamentally unsafe for

production applications because `localStorage` is accessible via browser

Developer Tools (DevTools) and is vulnerable to Cross-Site Scripting (XSS)

attacks—any injected JavaScript on the page can read the entire storage.

Furthermore, client-side hashing without server-side salting and rate-limiting

is susceptible to offline brute-force or rainbow-table attacks. In Phase 3,

this client-side storage layer will be replaced with a proper backend server and

database where passwords are salted and hashed securely on the server (e.g.,

using bcrypt/Argon2) and authentication is managed via secure HTTP-only cookies

or server-validated tokens.

================================================================================