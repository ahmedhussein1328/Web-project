
function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("users")) || [];
    } catch (e) {
        return [];
    }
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

        if (!name) {
            showMessage(message, "Please enter your full name.", false);
            return;
        }

        if (!email) {
            showMessage(message, "Please enter your email.", false);
            return;
        }

        if (password.length < 8) {
            showMessage(message, "Password must be at least 8 characters.", false);
            return;
        }

        if (password !== confirmPassword) {
            showMessage(message, "Passwords do not match.", false);
            return;
        }

        if (!role) {
            showMessage(message, "Please select an account type.", false);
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
        var roleSelect = document.getElementById("role");
        var role = roleSelect ? roleSelect.value : "";
        var message = document.getElementById("loginMessage");

        if (!email || !password) {
            showMessage(message, "Please enter your email and password.", false);
            return;
        }

        var users = getUsers();

        var user = users.find(function (item) {
            return item.email === email && item.password === password;
        });

        if (!user) {
            showMessage(message, "Invalid email or password.", false);
            return;
        }

        if (role && user.role !== role) {
            showMessage(message, "Selected role does not match this account.", false);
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
