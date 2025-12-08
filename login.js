import { auth } from "./firebase.js";

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const errorMessage = document.getElementById("errorMessage");
const errorText = document.getElementById("errorText");

// Check if already logged in
auth.isAuthenticated().then(isAuth => {
    if (isAuth) {
        // Already logged in, redirect to main popup
        window.location.href = "popup.html";
    }
});

// Handle login form submission
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    // Hide previous errors
    errorMessage.classList.remove("show");
    
    // Disable form
    loginBtn.disabled = true;
    loginBtn.innerHTML = '<span class="spinner"></span> Logging in...';
    emailInput.disabled = true;
    passwordInput.disabled = true;

    try {
        // Attempt to sign in
        const result = await auth.signIn(email, password);

        if (result.success) {
            // Login successful
            loginBtn.innerHTML = '✅ Success!';
            loginBtn.style.background = '#4CAF50';
            
            // Wait a bit then redirect
            setTimeout(() => {
                window.location.href = "popup.html";
            }, 500);
        } else {
            // Login failed
            showError(result.error);
            resetForm();
        }
    } catch (error) {
        showError(error.message || "An error occurred");
        resetForm();
    }
});

function showError(message) {
    // Map Firebase error codes to user-friendly messages
    const errorMap = {
        'INVALID_PASSWORD': 'Invalid email or password',
        'EMAIL_NOT_FOUND': 'Invalid email or password',
        'USER_DISABLED': 'This account has been disabled',
        'INVALID_EMAIL': 'Invalid email format',
        'INVALID_LOGIN_CREDENTIALS': 'Invalid email or password',
        'TOO_MANY_ATTEMPTS_TRY_LATER': 'Too many failed attempts. Try again later.',
    };

    // Check if error message contains known error codes
    let displayMessage = message;
    for (const [code, msg] of Object.entries(errorMap)) {
        if (message.includes(code)) {
            displayMessage = msg;
            break;
        }
    }

    errorText.textContent = displayMessage;
    errorMessage.classList.add("show");
}

function resetForm() {
    loginBtn.disabled = false;
    loginBtn.innerHTML = '🔓 Login';
    emailInput.disabled = false;
    passwordInput.disabled = false;
    passwordInput.focus();
}

// Auto-focus email field
emailInput.focus();