(function () {
  "use strict";

  var signupForm = document.getElementById("signupForm");
  if (signupForm) {
    var usernameInput = document.getElementById("username");
    var emailInput = document.getElementById("email");
    var passwordInput = document.getElementById("password");
    var confirmInput = document.getElementById("confirm-password");

    var checkUsernameUrl = signupForm.dataset.checkUsernameUrl;
    var checkEmailUrl = signupForm.dataset.checkEmailUrl;

    function validateUsernameFormat() {
      if (!usernameInput) return;
      var val = usernameInput.value.trim();
      if (!val) {
        usernameInput.setCustomValidity("Username is required.");
      } else if (val.length < 3 || val.length > 20) {
        usernameInput.setCustomValidity("Username must be between 3 and 20 characters.");
      } else if (!/^[A-Za-z0-9_]+$/.test(val)) {
        usernameInput.setCustomValidity("Username may contain only letters, numbers, and underscores.");
      } else {
        usernameInput.setCustomValidity("");
      }
    }

    function checkUsernameUnique() {
      validateUsernameFormat();
      if (!usernameInput || !usernameInput.checkValidity() || !checkUsernameUrl) return;
      var val = usernameInput.value.trim();
      fetch(checkUsernameUrl + "?username=" + encodeURIComponent(val))
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.taken) {
            usernameInput.setCustomValidity("This username is already taken.");
          } else {
            validateUsernameFormat();
          }
        })
        .catch(function () {});
    }

    function checkEmailUnique() {
      if (!emailInput) return;
      var val = emailInput.value.trim();
      if (!val) {
        emailInput.setCustomValidity("Email is required.");
        return;
      }
      emailInput.setCustomValidity("");
      if (!emailInput.checkValidity() || !checkEmailUrl) return;
      fetch(checkEmailUrl + "?email=" + encodeURIComponent(val))
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.taken) {
            emailInput.setCustomValidity("This email is already registered.");
          } else {
            emailInput.setCustomValidity("");
          }
        })
        .catch(function () {});
    }

    function validatePasswordMatch() {
      if (!passwordInput || !confirmInput) return;
      if (confirmInput.value && passwordInput.value !== confirmInput.value) {
        confirmInput.setCustomValidity("Passwords do not match.");
      } else {
        confirmInput.setCustomValidity("");
      }
    }

    if (usernameInput) {
      usernameInput.addEventListener("input", validateUsernameFormat);
      usernameInput.addEventListener("change", checkUsernameUnique);
    }
    if (emailInput) {
      emailInput.addEventListener("input", function () {
        emailInput.setCustomValidity("");
      });
      emailInput.addEventListener("change", checkEmailUnique);
    }
    if (passwordInput) {
      passwordInput.addEventListener("input", validatePasswordMatch);
    }
    if (confirmInput) {
      confirmInput.addEventListener("input", validatePasswordMatch);
      confirmInput.addEventListener("change", validatePasswordMatch);
    }

    signupForm.addEventListener("submit", function (e) {
      if (usernameInput) {
        usernameInput.value = usernameInput.value.trim();
        validateUsernameFormat();
      }
      if (emailInput) {
        emailInput.value = emailInput.value.trim();
      }
      validatePasswordMatch();
      if (!signupForm.checkValidity()) {
        e.preventDefault();
        signupForm.reportValidity();
      }
    });
  }

  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    var loginUsername = document.getElementById("username");
    var loginPassword = document.getElementById("password");

    if (loginUsername) {
      loginUsername.addEventListener("input", function () {
        loginUsername.setCustomValidity(loginUsername.value.trim() ? "" : "Username is required.");
      });
    }
    if (loginPassword) {
      loginPassword.addEventListener("input", function () {
        loginPassword.setCustomValidity(loginPassword.value ? "" : "Password is required.");
      });
    }

    loginForm.addEventListener("submit", function (e) {
      if (loginUsername) {
        loginUsername.value = loginUsername.value.trim();
        loginUsername.setCustomValidity(loginUsername.value ? "" : "Username is required.");
      }
      if (!loginForm.checkValidity()) {
        e.preventDefault();
        loginForm.reportValidity();
      }
    });
  }
})();
