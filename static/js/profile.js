
// ========================================
// STUDYSENSE AI - PROFILE JAVASCRIPT
// ========================================
console.log("PROFILE FILE EXECUTED");
document.addEventListener("DOMContentLoaded", () => {

    console.log("Profile JS Loaded!");

    // ========================================
    // PERSONAL INFORMATION
    // ========================================

    const editBtn = document.getElementById("editProfileBtn");
    const cancelBtn = document.getElementById("cancelBtn");
    const saveBtn = document.getElementById("saveBtn");
    const saveArea = document.getElementById("saveArea");

    const inputs = document.querySelectorAll(
        ".personal-card .input-wrapper input"
    );

    let originalValues = [];

    // Edit Profile

    editBtn.addEventListener("click", () => {

        originalValues = Array.from(inputs).map(
            input => input.value
        );

        inputs.forEach(input => {
            input.disabled = input.id === "emailInput";
        });

        saveArea.classList.add("show");
        editBtn.style.display = "none";

        document.getElementById("nameInput").focus();

    });

    // Cancel Editing

    cancelBtn.addEventListener("click", () => {

        inputs.forEach((input, index) => {
            input.value = originalValues[index];
            input.disabled = true;
        });

        saveArea.classList.remove("show");
        editBtn.style.display = "";

    });

    // Save Personal Information

    saveBtn.addEventListener("click", async () => {

        const profileData = {

            name: document.getElementById("nameInput").value.trim(),

            phone: document.getElementById("phoneInput").value.trim(),

            college: document.getElementById("collegeInput").value.trim(),

            course: document.getElementById("courseInput").value.trim(),

            year: document.getElementById("yearInput").value.trim()

        };

        if (!profileData.name) {
            showMessage("Name cannot be empty.");
            return;
        }

        saveBtn.disabled = true;
        cancelBtn.disabled = true;

        try {

            const response = await fetch("/update-profile", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(profileData)

            });

            const result = await response.json();

            if (response.ok && result.success) {

                document.getElementById("profileName").textContent =
                    profileData.name;

                inputs.forEach(input => {
                    input.value = input.value.trim();
                    input.disabled = true;
                });

                saveArea.classList.remove("show");
                editBtn.style.display = "";

                showMessage(result.message);

            } else {

                showMessage(result.message || "Unable to save profile.");

            }

        } catch (error) {

            console.error("Profile error:", error);

            showMessage("Unable to save profile.");

        } finally {

            saveBtn.disabled = false;
            cancelBtn.disabled = false;

        }

    });


    // ========================================
    // LEARNING PREFERENCES
    // ========================================

    const languageSelect =
        document.getElementById("languageSelect");

    const skillSelect =
        document.getElementById("skillSelect");

    const goalSelect =
        document.getElementById("goalSelect");

    const savePreferencesBtn =
        document.getElementById("savePreferencesBtn");

    if (
        savePreferencesBtn &&
        languageSelect &&
        skillSelect &&
        goalSelect
    ) {

        console.log("Learning Preferences JS Loaded!");

        savePreferencesBtn.addEventListener("click", async () => {

            console.log("Save Preferences clicked!");

            const preferences = {

                preferred_language: languageSelect.value,

                skill_level: skillSelect.value,

                learning_goal: goalSelect.value

            };

            if (
                !preferences.preferred_language ||
                !preferences.skill_level ||
                !preferences.learning_goal
            ) {

                showMessage("Please select all preferences.");
                return;

            }

            savePreferencesBtn.disabled = true;

            try {

                const response = await fetch("/update-preferences", {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(preferences)

                });

                console.log("Response status:", response.status);

                const result = await response.json();

                console.log("Preferences response:", result);

                if (response.ok && result.success) {

                    showMessage("Preferences saved successfully!");

                } else {

                    showMessage(
                        result.message || "Unable to save preferences."
                    );

                }

            } catch (error) {

                console.error("Preferences error:", error);

                showMessage("Unable to save preferences. Check console.");

            } finally {

                savePreferencesBtn.disabled = false;

            }

        });

    } else {

        console.error("Learning preference elements not found.");

    }

});


/* ================================
   PROFILE NOTIFICATION TOGGLE
================================ */

/* ================================
   PROFILE NOTIFICATION TOGGLE
================================ */

document.addEventListener("DOMContentLoaded", function () {

    const notificationToggle =
        document.getElementById("notificationToggle");

    if (!notificationToggle) return;

    let previousValue = notificationToggle.checked;

    notificationToggle.addEventListener("change", async function () {

        const newValue = this.checked;

        this.disabled = true;

        try {

            const response = await fetch("/update-settings", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    notifications_enabled: newValue
                })

            });

            const result = await response.json();

            if (response.ok && result.success) {

                previousValue = newValue;

                showMessage(
                    newValue
                        ? "Notifications enabled."
                        : "Notifications disabled."
                );

            } else {

                this.checked = previousValue;

                showMessage(
                    result.message || "Unable to save notification settings."
                );

            }

        } catch (error) {

            console.error("Notification error:", error);

            this.checked = previousValue;

            showMessage("Unable to save notification settings.");

        } finally {

            this.disabled = false;

        }

    });

});

// ========================================
// TOAST MESSAGE
// ========================================

function showMessage(message) {

    const oldToast = document.querySelector(".profile-message");

    if (oldToast) {
        oldToast.remove();
    }

    const toast = document.createElement("div");

    toast.className = "profile-message";
    toast.textContent = message;

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 300);

    }, 3000);

}
