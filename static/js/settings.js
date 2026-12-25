
/* =========================================
   STUDYSENSE SETTINGS
========================================= */


/* ================================
   SAVE SETTINGS TO DATABASE
================================ */

async function saveSetting(field, value) {

    try {

        const response = await fetch("/update-settings", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                [field]: value
            })

        });

        const data = await response.json();

        if (!response.ok || !data.success) {

            showMessage(
                data.message || "Unable to save settings."
            );

            return false;
        }

        return true;

    } catch (error) {

        console.error("Settings error:", error);

        showMessage("Unable to connect to server.");

        return false;
    }

}


/* ================================
   CHECKBOX SETTINGS
================================ */

const checkboxSettings = [

    {
        id: "learningReminder",
        field: "learning_reminder",
        name: "Learning reminders"
    },

    {
        id: "quizNotification",
        field: "quiz_notification",
        name: "Quiz notifications"
    },

    {
        id: "projectNotification",
        field: "project_notification",
        name: "Project notifications"
    },

    {
        id: "simpleCode",
        field: "simple_code",
        name: "Simple code explanations"
    }

];


checkboxSettings.forEach(setting => {

    const element =
        document.getElementById(setting.id);

    if (!element) return;

    let previousValue = element.checked;

    element.addEventListener("change", async function () {

        const newValue = this.checked;

        this.disabled = true;

        const success = await saveSetting(
            setting.field,
            newValue
        );

        if (success) {

            previousValue = newValue;

            showMessage(
                `${setting.name} ${
                    newValue ? "enabled." : "disabled."
                }`
            );

        } else {

            this.checked = previousValue;

        }

        this.disabled = false;

    });

});


/* ================================
   DROPDOWN SETTINGS
================================ */

const dropdownSettings = [

    {
        id: "languageSelect",
        field: "preferred_language",
        name: "Preferred language"
    },

    {
        id: "difficultySelect",
        field: "preferred_difficulty",
        name: "Difficulty"
    },

    {
        id: "responseStyle",
        field: "response_style",
        name: "AI response style"
    }

];


dropdownSettings.forEach(setting => {

    const element =
        document.getElementById(setting.id);

    if (!element) return;

    let previousValue = element.value;

    element.addEventListener("change", async function () {

        const newValue = this.value;

        const selectedText =
            this.options[this.selectedIndex].text;

        this.disabled = true;

        const success = await saveSetting(
            setting.field,
            newValue
        );

        if (success) {

            previousValue = newValue;

            showMessage(
                `${setting.name} set to ${selectedText}.`
            );

        } else {

            this.value = previousValue;

        }

        this.disabled = false;

    });

});


/* ================================
   NOTIFICATION BUTTON
================================ */

const notificationBtn =
    document.getElementById("notificationBtn");

if (notificationBtn) {

    notificationBtn.addEventListener("click", () => {

        showMessage("No new notifications.");

    });

}


/* ================================
   DELETE ACCOUNT
================================ */

const deleteAccountBtn =
    document.getElementById("deleteAccountBtn");

if (deleteAccountBtn) {

    deleteAccountBtn.addEventListener("click", () => {

        const confirmed = confirm(
            "Are you sure you want to delete your account?"
        );

        if (confirmed) {

            showMessage(
                "Account deletion will be available after backend integration."
            );

        }

    });

}


/* ================================
   MESSAGE
================================ */

function showMessage(message) {

    const oldMessage =
        document.querySelector(".settings-message");

    if (oldMessage) {
        oldMessage.remove();
    }

    const messageBox =
        document.createElement("div");

    messageBox.className = "settings-message";

    messageBox.textContent = message;

    document.body.appendChild(messageBox);

    setTimeout(() => {

        messageBox.classList.add("show");

    }, 10);

    setTimeout(() => {

        messageBox.classList.remove("show");

        setTimeout(() => {

            messageBox.remove();

        }, 300);

    }, 2500);

}
