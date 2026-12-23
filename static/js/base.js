
document.addEventListener("DOMContentLoaded", function () {

    /* ===========================
       Theme Toggle
    =========================== */

    const themeBtn = document.getElementById("themeToggle");
    const themeIcon = themeBtn ? themeBtn.querySelector("i") : null;
    const savedTheme = localStorage.getItem("theme");

    // Default to light mode
    if (savedTheme !== "dark") {
        document.body.classList.add("light-mode");

        if (themeIcon) {
            themeIcon.classList.remove("fa-moon");
            themeIcon.classList.add("fa-sun");
        }

    } else {
        document.body.classList.remove("light-mode");

        if (themeIcon) {
            themeIcon.classList.remove("fa-sun");
            themeIcon.classList.add("fa-moon");
        }
    }

    if (themeBtn) {

        themeBtn.addEventListener("click", function () {

            document.body.classList.toggle("light-mode");

            if (document.body.classList.contains("light-mode")) {

                localStorage.setItem("theme", "light");

                if (themeIcon) {
                    themeIcon.classList.remove("fa-moon");
                    themeIcon.classList.add("fa-sun");
                }

            } else {

                localStorage.setItem("theme", "dark");

                if (themeIcon) {
                    themeIcon.classList.remove("fa-sun");
                    themeIcon.classList.add("fa-moon");
                }
            }
        });
    }

    /* ===========================
       Daily Streak Popup
    =========================== */

    const streakBtn = document.getElementById("streakBtn");
    const streakPopup = document.getElementById("streakPopup");

    if (streakBtn && streakPopup) {
        streakPopup.hidden = true;
        streakBtn.setAttribute("aria-expanded", "false");

        // Open or close the popup
        function toggleStreakPopup() {

            streakPopup.hidden = !streakPopup.hidden;

            streakBtn.setAttribute(
                "aria-expanded",
                String(!streakPopup.hidden)
            );
        }

        // Close the popup
        function closeStreakPopup() {

            streakPopup.hidden = true;

            streakBtn.setAttribute("aria-expanded", "false");
        }

        // Click on streak button
        streakBtn.addEventListener("click", function (event) {

            event.stopPropagation();

            toggleStreakPopup();
        });

        // Prevent closing when clicking inside the popup
        streakPopup.addEventListener("click", function (event) {

            event.stopPropagation();
        });

        // Close when clicking outside
        document.addEventListener("click", function (event) {

            if (
                !streakPopup.contains(event.target) &&
                !streakBtn.contains(event.target)
            ) {
                closeStreakPopup();
            }
        });

        // Close when pressing Escape
        document.addEventListener("keydown", function (event) {

            if (event.key === "Escape" && !streakPopup.hidden) {

                closeStreakPopup();
                streakBtn.focus();
            }
        });

        /* ===========================
           Highlight Current Day
        =========================== */

        const streakDays = streakPopup.querySelectorAll(".day-circle");

        // JavaScript: Sunday = 0
        // Our calendar: Monday = 0

        const today = new Date().getDay();
        const dayIndex = (today + 6) % 7;

        if (streakDays[dayIndex]) {

            streakDays[dayIndex].classList.add("today");
        }
    }

});
