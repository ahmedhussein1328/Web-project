
function getStoredRecipes() {
    return JSON.parse(localStorage.getItem("recipes")) || [];
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser"));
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

    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveUserFavorites(favorites) {
    var key = getFavoritesKey();

    if (!key) {
        return false;
    }

    localStorage.setItem(key, JSON.stringify(favorites));
    return true;
}
