
document.addEventListener("DOMContentLoaded", function () {

    // ==================================
    // SHOW / HIDE PASSWORD
    // ==================================

    const toggleButtons = document.querySelectorAll(
        ".toggle-password"
    );

    toggleButtons.forEach(button => {

        button.addEventListener("click", function () {

            const input = this.parentElement.querySelector("input");
            const icon = this.querySelector("i");

            const isHidden = input.type === "password";

            input.type = isHidden ? "text" : "password";

            icon.classList.toggle("fa-eye", !isHidden);
            icon.classList.toggle("fa-eye-slash", isHidden);

            this.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );

        });

    });


    // ==================================
    // PASSWORD VALIDATION
    // ==================================

    const currentPassword = document.getElementById(
        "currentPassword"
    );

    const newPassword = document.getElementById(
        "newPassword"
    );

    const confirmPassword = document.getElementById(
        "confirmPassword"
    );

    if (!currentPassword || !newPassword || !confirmPassword) {
        return;
    }

    function validatePasswords() {

        newPassword.setCustomValidity("");
        confirmPassword.setCustomValidity("");

        // Check password length
        if (newPassword.value.length > 0 &&
            newPassword.value.length < 8) {

            newPassword.setCustomValidity(
                "Password must contain at least 8 characters."
            );

        }

        // Check whether new password is different
        else if (newPassword.value &&
                 newPassword.value === currentPassword.value) {

            newPassword.setCustomValidity(
                "New password must be different from current password."
            );

        }

        // Check whether passwords match
        if (confirmPassword.value &&
            newPassword.value !== confirmPassword.value) {

            confirmPassword.setCustomValidity(
                "New passwords do not match."
            );

        }

    }

    currentPassword.addEventListener("input", validatePasswords);
    newPassword.addEventListener("input", validatePasswords);
    confirmPassword.addEventListener("input", validatePasswords);

});
