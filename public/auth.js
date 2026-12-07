const tabLoginBtn = document.getElementById("tab-login-btn");
const tabSignupBtn = document.getElementById("tab-signup-btn");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const statusMessage = document.getElementById("status-message");
const sessionBox = document.getElementById("session-box");
const sessionUserInfo = document.getElementById("session-user-info");
const signoutBtn = document.getElementById("signout-btn");

function showMessage(text, isSuccess) {
    statusMessage.textContent = text;
    statusMessage.className = "status-message " + (isSuccess ? "status-success" : "status-error");
}

function clearMessage() {
    statusMessage.textContent = "";
    statusMessage.className = "status-message";
}

function renderSessionBox() {
    try {
        const currentUser = JSON.parse(localStorage.getItem("civic_current_user"));
        if (currentUser && currentUser.name) {
            const roleLabel = currentUser.role || "Citizen";
            sessionUserInfo.textContent = "Signed in as " + currentUser.name + " (" + roleLabel + ")";
            sessionBox.classList.remove("hidden");
            return;
        }
    } catch (e) {}
    sessionUserInfo.textContent = "";
    sessionBox.classList.add("hidden");
}

renderSessionBox();

signoutBtn.addEventListener("click", function () {
    localStorage.removeItem("civic_current_user");
    renderSessionBox();
    showMessage("Signed out successfully.", true);
});

tabLoginBtn.addEventListener("click", function () {
    tabLoginBtn.classList.add("active");
    tabSignupBtn.classList.remove("active");
    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
    clearMessage();
});

tabSignupBtn.addEventListener("click", function () {
    tabSignupBtn.classList.add("active");
    tabLoginBtn.classList.remove("active");
    signupForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
    clearMessage();
});

function setError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (message) {
        input.classList.add("input-error");
        errorEl.textContent = message;
    } else {
        input.classList.remove("input-error");
        errorEl.textContent = "";
    }
}

[
    "login-email",
    "login-password",
    "signup-name",
    "signup-email",
    "signup-pincode",
    "signup-password",
    "signup-confirm",
].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener("input", function () {
            setError(id, id + "-error", "");
            clearMessage();
        });
    }
});

loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearMessage();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    let isValid = true;

    if (!email) {
        setError("login-email", "login-email-error", "Email is required");
        isValid = false;
    }

    if (!password) {
        setError("login-password", "login-password-error", "Password is required");
        isValid = false;
    }

    if (!isValid) return;

    try {
        const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email, password: password }),
        });
        const data = await res.json();

        if (res.ok && data.user) {
            localStorage.setItem("civic_current_user", JSON.stringify(data.user));
            renderSessionBox();
            showMessage("Login successful! Redirecting...", true);
            setTimeout(function () {
                window.location.href = "index.html";
            }, 1200);
        } else {
            showMessage(data.error || "Invalid email or password", false);
        }
    } catch (err) {
        showMessage("Unable to connect to server. Please try again.", false);
    }
});

signupForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearMessage();

    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const role = document.getElementById("signup-role").value;
    const pincode = document.getElementById("signup-pincode").value.trim();
    const password = document.getElementById("signup-password").value;
    const confirm = document.getElementById("signup-confirm").value;

    let isValid = true;

    if (!name) {
        setError("signup-name", "signup-name-error", "Full name is required");
        isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        setError("signup-email", "signup-email-error", "Email is required");
        isValid = false;
    } else if (!emailRegex.test(email)) {
        setError("signup-email", "signup-email-error", "Enter a valid email address");
        isValid = false;
    }

    const pinRegex = /^[1-9][0-9]{5}$/;
    if (!pincode) {
        setError("signup-pincode", "signup-pincode-error", "PIN code is required");
        isValid = false;
    } else if (!pinRegex.test(pincode)) {
        setError("signup-pincode", "signup-pincode-error", "Must be a 6-digit PIN code");
        isValid = false;
    }

    if (!password) {
        setError("signup-password", "signup-password-error", "Password is required");
        isValid = false;
    } else if (password.length < 6) {
        setError("signup-password", "signup-password-error", "Password must be at least 6 characters");
        isValid = false;
    }

    if (!confirm) {
        setError("signup-confirm", "signup-confirm-error", "Please confirm your password");
        isValid = false;
    } else if (password !== confirm) {
        setError("signup-confirm", "signup-confirm-error", "Passwords do not match");
        isValid = false;
    }

    if (!isValid) return;

    try {
        const res = await fetch("/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: name,
                email: email,
                role: role,
                pincode: pincode,
                password: password,
            }),
        });
        const data = await res.json();

        if (res.status === 409) {
            setError("signup-email", "signup-email-error", data.error || "Email is already registered");
            return;
        }

        if (!res.ok || !data.user) {
            showMessage(data.error || "Could not create account", false);
            return;
        }

        localStorage.setItem("civic_current_user", JSON.stringify(data.user));
        renderSessionBox();
        showMessage("Account created successfully! Redirecting...", true);
        setTimeout(function () {
            window.location.href = "index.html";
        }, 1200);
    } catch (err) {
        showMessage("Unable to connect to server. Please try again.", false);
    }
});
