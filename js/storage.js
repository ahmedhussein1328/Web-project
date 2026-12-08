var DEFAULT_RECIPES = [
    {
        id: "pasta",
        icon: "🍝",
        name: "Creamy Garlic Pasta",
        course: "Main Course",
        cuisine: "Italian",
        difficulty: "Medium",
        status: "Published",
        description: "A delicious creamy pasta made with fresh ingredients and a rich, smooth sauce.",
        image: "images/pasta.jpg",
        prepTime: 10,
        cookTime: 20,
        servings: 2,
        ingredients: [
            { name: "Pasta", quantity: "200g" },
            { name: "Cooking cream", quantity: "1 cup" },
            { name: "Garlic", quantity: "2 cloves" },
            { name: "Butter", quantity: "2 tablespoons" },
            { name: "Salt and black pepper", quantity: "To taste" },
            { name: "Grated cheese", quantity: "1/2 cup" }
        ],
        instructions: [
            "Boil the pasta in salted water until cooked.",
            "Melt butter in a pan and add minced garlic.",
            "Add cooking cream and stir well.",
            "Add salt, pepper, and grated cheese.",
            "Add the cooked pasta and mix everything together.",
            "Serve hot and enjoy!"
        ],
        vegetarian: true,
        vegan: false,
        glutenFree: false,
        dairyFree: false
    },
    {
        id: "chicken",
        icon: "🍗",
        name: "Grilled Chicken",
        course: "Main Course",
        cuisine: "American",
        difficulty: "Medium",
        status: "Published",
        description: "Juicy grilled chicken seasoned with delicious spices and served with fresh vegetables.",
        image: "images/chicken.jpg",
        prepTime: 15,
        cookTime: 25,
        servings: 2,
        ingredients: [
            { name: "Chicken breasts", quantity: "2" },
            { name: "Olive oil", quantity: "2 tablespoons" },
            { name: "Garlic", quantity: "2 cloves" },
            { name: "Paprika", quantity: "1 teaspoon" },
            { name: "Salt and black pepper", quantity: "To taste" },
            { name: "Lemon", quantity: "Half" }
        ],
        instructions: [
            "Mix olive oil, garlic, paprika, salt, and pepper.",
            "Add lemon juice to the mixture.",
            "Coat the chicken with the seasoning.",
            "Leave the chicken to marinate for 15 minutes.",
            "Grill the chicken until fully cooked.",
            "Serve with your favorite vegetables."
        ],
        vegetarian: false,
        vegan: false,
        glutenFree: true,
        dairyFree: true
    },
    {
        id: "pancakes",
        icon: "🥞",
        name: "Fluffy Pancakes",
        course: "Dessert",
        cuisine: "American",
        difficulty: "Easy",
        status: "Published",
        description: "Soft and fluffy pancakes perfect for breakfast, served with honey or fresh fruits.",
        image: "images/pancakes.jpg",
        prepTime: 10,
        cookTime: 15,
        servings: 2,
        ingredients: [
            { name: "Flour", quantity: "1 cup" },
            { name: "Milk", quantity: "1 cup" },
            { name: "Egg", quantity: "1" },
            { name: "Sugar", quantity: "2 tablespoons" },
            { name: "Baking powder", quantity: "1 teaspoon" },
            { name: "Melted butter", quantity: "1 tablespoon" },
            { name: "Vanilla extract", quantity: "1 teaspoon" }
        ],
        instructions: [
            "Mix flour, sugar, and baking powder in a bowl.",
            "Add milk, egg, melted butter, and vanilla.",
            "Whisk until the mixture becomes smooth.",
            "Heat a non-stick pan over medium heat.",
            "Pour some batter into the pan.",
            "Flip when bubbles appear and cook the other side.",
            "Serve with honey or fresh fruits."
        ],
        vegetarian: true,
        vegan: false,
        glutenFree: false,
        dairyFree: false
    },
    {
        id: "salad",
        icon: "🥗",
        name: "Fresh Vegetable Salad",
        course: "Appetizer",
        cuisine: "Other",
        difficulty: "Easy",
        status: "Published",
        description: "A healthy and refreshing salad made with fresh vegetables and a light lemon dressing.",
        image: "images/salad.jpg",
        prepTime: 15,
        cookTime: 0,
        servings: 2,
        ingredients: [
            { name: "Tomatoes", quantity: "2" },
            { name: "Cucumber", quantity: "1" },
            { name: "Lettuce", quantity: "1" },
            { name: "Carrot", quantity: "1" },
            { name: "Olive oil", quantity: "2 tablespoons" },
            { name: "Lemon juice", quantity: "1 tablespoon" },
            { name: "Salt and black pepper", quantity: "To taste" }
        ],
        instructions: [
            "Wash all the vegetables carefully.",
            "Cut the tomatoes and cucumber into small pieces.",
            "Chop the lettuce and grate the carrot.",
            "Put all vegetables in a large bowl.",
            "Add olive oil, lemon juice, salt, and pepper.",
            "Mix well and serve fresh."
        ],
        vegetarian: true,
        vegan: true,
        glutenFree: true,
        dairyFree: true
    },
    {
        id: "koshary",
        icon: "🍚",
        name: "Egyptian Koshari",
        course: "Main Course",
        cuisine: "Egyptian",
        difficulty: "Medium",
        status: "Published",
        description: "Egypt's famous street food made with rice, lentils, pasta and a spicy tomato sauce.",
        image: "",
        prepTime: 20,
        cookTime: 40,
        servings: 4,
        ingredients: [
            { name: "Rice", quantity: "2 cups" },
            { name: "Lentils", quantity: "1 cup" },
            { name: "Tomato sauce", quantity: "200 ml" }
        ],
        instructions: "1. Boil the rice and lentils separately.\n2. Cook the pasta.\n3. Prepare the tomato sauce with garlic and vinegar.\n4. Layer everything in a bowl and top with sauce and fried onions.",
        vegetarian: true,
        vegan: true,
        glutenFree: false,
        dairyFree: true
    },
    {
        id: "chocolate-cake",
        icon: "🍰",
        name: "Chocolate Cake",
        course: "Dessert",
        cuisine: "American",
        difficulty: "Medium",
        status: "Published",
        description: "Rich and moist chocolate cake perfect for celebrations.",
        image: "",
        prepTime: 20,
        cookTime: 35,
        servings: 8,
        ingredients: [
            { name: "Flour", quantity: "2 cups" },
            { name: "Cocoa powder", quantity: "1/2 cup" },
            { name: "Sugar", quantity: "1.5 cups" }
        ],
        instructions: "1. Mix dry ingredients.\n2. Add wet ingredients and whisk.\n3. Bake at 180C for 35 minutes.",
        vegetarian: true,
        vegan: false,
        glutenFree: false,
        dairyFree: false
    },
    {
        id: "mango-smoothie",
        icon: "🥭",
        name: "Mango Smoothie",
        course: "Drink",
        cuisine: "Other",
        difficulty: "Easy",
        status: "Draft",
        description: "Refreshing sweet mango smoothie blended with yogurt and honey.",
        image: "",
        prepTime: 5,
        cookTime: 0,
        servings: 2,
        ingredients: [
            { name: "Ripe mango", quantity: "2 cups" },
            { name: "Yogurt", quantity: "1/2 cup" },
            { name: "Milk", quantity: "1/2 cup" }
        ],
        instructions: "1. Peel and chop the mango.\n2. Blend all ingredients until smooth.\n3. Serve chilled.",
        vegetarian: true,
        vegan: false,
        glutenFree: true,
        dairyFree: false
    }
];

function getStoredRecipes() {
    var saved = localStorage.getItem("recipes");

    if (saved === null) {
        localStorage.setItem("recipes", JSON.stringify(DEFAULT_RECIPES));
        return DEFAULT_RECIPES.slice();
    }

    try {
        return JSON.parse(saved) || [];
    } catch (e) {
        return [];
    }
}

function saveStoredRecipes(recipes) {
    localStorage.setItem("recipes", JSON.stringify(recipes));
}

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("currentUser"));
    } catch (e) {
        return null;
    }
}

function getFavoritesKey() {
    var user = getCurrentUser();

    if (!user || !user.id) {
        return null;
    }

    return "favorites_" + user.id;
}

function getUserFavorites() {
    var key = getFavoritesKey();

    if (!key) {
        return [];
    }

    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (e) {
        return [];
    }
}

function saveUserFavorites(favorites) {
    var key = getFavoritesKey();

    if (!key) {
        return false;
    }

    localStorage.setItem(key, JSON.stringify(favorites));
    return true;
}

var adminLogout = document.getElementById("admin-logout");
if (adminLogout) {
    adminLogout.addEventListener("click", function () {
        localStorage.removeItem("currentUser");
    });
}
