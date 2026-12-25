console.log("Dashboard JS Loaded!");


// =====================================
// Greeting
// =====================================

const heroTitle = document.querySelector(".hero h1");

const hour = new Date().getHours();

let greeting = "Welcome Back";

if (hour < 12) {
    greeting = "Good Morning";
}
else if (hour < 17) {
    greeting = "Good Afternoon";
}
else {
    greeting = "Good Evening";
}

if (heroTitle) {

    const userName = heroTitle.dataset.username || "Learner";

    heroTitle.textContent = `${greeting}, ${userName}! 👋`;

}


// =====================================
// Animated Counter
// =====================================

const counters = document.querySelectorAll(".stat-card h3");

const speed = 30;

counters.forEach(counter => {

    const target = Number(counter.innerText);

    let count = 0;

    const update = () => {

        if (target === 0) {
            counter.innerText = "0";
            return;
        }

        count += Math.ceil(target / speed);

        if (count >= target) {
            counter.innerText = target;
        }
        else {
            counter.innerText = count;
            requestAnimationFrame(update);
        }
    };

    update();

});


// =====================================
// DARK / LIGHT MODE
// =====================================

const themeBtn = document.getElementById("themeToggle");

if (themeBtn) {

    const icon = themeBtn.querySelector("i");

    // Check previously selected theme
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "light") {

        document.body.classList.add("light-mode");

        icon.classList.remove("fa-moon");
        icon.classList.add("fa-sun");

    }
    else {

        document.body.classList.remove("light-mode");

        icon.classList.remove("fa-sun");
        icon.classList.add("fa-moon");

    }


    // Toggle theme
    themeBtn.addEventListener("click", () => {

        document.body.classList.toggle("light-mode");

        if (document.body.classList.contains("light-mode")) {

            localStorage.setItem("theme", "light");

            icon.classList.remove("fa-moon");
            icon.classList.add("fa-sun");

        }
        else {

            localStorage.setItem("theme", "dark");

            icon.classList.remove("fa-sun");
            icon.classList.add("fa-moon");

        }

    });

}


// =====================================
// Button Hover Animation
// =====================================

document.querySelectorAll(".primary-btn").forEach(btn => {

    btn.addEventListener("mouseenter", () => {
        btn.style.transform = "scale(1.05)";
    });

    btn.addEventListener("mouseleave", () => {
        btn.style.transform = "scale(1)";
    });

});


// =====================================
// Scroll Animation
// =====================================

const cards = document.querySelectorAll(".card");

const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";

        }

    });

});

cards.forEach(card => {

    card.style.opacity = "0";
    card.style.transform = "translateY(40px)";
    card.style.transition = ".6s";

    observer.observe(card);

});

// =====================================
// Dynamic Progress Circle
// =====================================

const progressCircle = document.querySelector(".progress-circle");

if (progressCircle) {

    const progress = Number(
        progressCircle.dataset.progress
    ) || 0;

    progressCircle.style.background =
        `conic-gradient(
            #8b5cf6 ${progress}%,
            #e2e8f0 0
        )`;

}