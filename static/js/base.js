
document.addEventListener("DOMContentLoaded", function () {

    /* ===========================
       COMMON THEME SYSTEM
    =========================== */

    const themeBtn = document.getElementById("themeToggle");

    const themeIcon = themeBtn
        ? themeBtn.querySelector("i")
        : null;

    const appearanceBtn =
        document.getElementById("appearanceButton");

    const darkModeToggle =
        document.getElementById("darkModeToggle");

    const savedTheme = localStorage.getItem("theme");


    function applyTheme(theme) {

        const isLight = theme === "light";

        document.body.classList.toggle("light-mode", isLight);

        localStorage.setItem("theme", theme);


        // Topbar icon

        if (themeIcon) {

            themeIcon.classList.toggle("fa-sun", isLight);
            themeIcon.classList.toggle("fa-moon", !isLight);

        }


        // Profile Appearance button

        if (appearanceBtn) {

            appearanceBtn.textContent =
                isLight ? "Dark" : "Light";

        }


        // Settings Dark Mode switch

        if (darkModeToggle) {

            darkModeToggle.checked = !isLight;

        }

    }


    function toggleTheme() {

        const isLight =
            document.body.classList.contains("light-mode");

        applyTheme(isLight ? "dark" : "light");

    }


    // Load saved theme

    applyTheme(savedTheme === "dark" ? "dark" : "light");


    // Topbar button

    if (themeBtn) {

        themeBtn.addEventListener("click", toggleTheme);

    }


    // Profile button

    if (appearanceBtn) {

        appearanceBtn.addEventListener("click", toggleTheme);

    }


    // Settings switch

    if (darkModeToggle) {

        darkModeToggle.addEventListener("change", function () {

            applyTheme(this.checked ? "dark" : "light");

        });

    }


    /* ===========================
       DAILY STREAK POPUP
    =========================== */

    const streakBtn =
        document.getElementById("streakBtn");

    const streakPopup =
        document.getElementById("streakPopup");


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

            streakBtn.setAttribute(
                "aria-expanded",
                "false"
            );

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

            if (
                event.key === "Escape" &&
                !streakPopup.hidden
            ) {

                closeStreakPopup();

                streakBtn.focus();

            }

        });


        /* ===========================
           HIGHLIGHT CURRENT DAY (IST)
        =========================== */

        const streakDays =
            streakPopup.querySelectorAll(".day-circle");


        const today = new Intl.DateTimeFormat("en-US", {

            weekday: "short",

            timeZone: "Asia/Kolkata"

        }).format(new Date());


        const weekDays = [

            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"

        ];


        const dayIndex = weekDays.indexOf(today);


        // Remove previous current-day highlighting

        streakDays.forEach(day => {

            day.classList.remove("today");

        });


        // Highlight today's date

        if (streakDays[dayIndex]) {

            streakDays[dayIndex].classList.add("today");

        }

    }

});
