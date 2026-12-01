
function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

function showMessage(element, message, success) {
    element.textContent = message;
    element.style.color = success ? "green" : "red";
}

// Sign Up

var signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
        e.preventDefault();

        var name = document.getElementById("fullname").value.trim();
        var email = document.getElementById("email").value.trim().toLowerCase();
        var password = document.getElementById("password").value;
        var confirmPassword = document.getElementById("confirm-password").value;
        var role = document.getElementById("role").value;
        var message = document.getElementById("signupMessage");

        if (password !== confirmPassword) {
            showMessage(message, "Passwords do not match.", false);
            return;
        }

        var users = getUsers();

        var existingUser = users.find(function (user) {
            return user.email === email;
        });

        if (existingUser) {
            showMessage(message, "This email is already registered.", false);
            return;
        }

        var newUser = {
            id: String(Date.now()),
            name: name,
            email: email,
            password: password,
            role: role
        };

        users.push(newUser);

        localStorage.setItem("users", JSON.stringify(users));

        showMessage(message, "Account created successfully! You can login now.", true);

        signupForm.reset();
    });
}

// Login

var loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        var email = document.getElementById("email").value.trim().toLowerCase();
        var password = document.getElementById("password").value;
        var message = document.getElementById("loginMessage");

        var users = getUsers();

        var user = users.find(function (item) {
            return item.email === email && item.password === password;
        });

        if (!user) {
            showMessage(message, "Invalid email or password.", false);
            return;
        }

        var currentUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        showMessage(message, "Login successful!", true);
        if (user.role === "admin") {
            window.location.href = "admin-recipes.html";
        } else {
            window.location.href = "recipes.html";
        }
    });
}
