
console.log("Common Lesson JS Loaded!");

// ==========================================
// COMMON LESSON STATE
// ==========================================

const tabs = document.querySelectorAll(".nav-tab");
const sections = document.querySelectorAll(".learning-section");
const steps = document.querySelectorAll(".step");

const sectionOrder = [
    "learn",
    "try",
    "practice",
    "quiz",
    "complete"
];

let currentQuestion = 0;
let quizScore = 0;
let answered = false;
let quizCompleted = false;
let lessonCompleted = false;
let quizStarted = false;
let savingProgress = false;

// ==========================================
// SECTION NAVIGATION
// ==========================================

function goToSection(sectionName) {

    const section = document.getElementById(sectionName);

    if (!section) return;

    // Prevent skipping the quiz
    if (
    sectionName === "complete" &&
    !quizCompleted &&
    !lessonCompleted
    ) {
        showLessonMessage("Complete the quiz first!");
        return;
    }

    sections.forEach(section => {
        section.classList.remove("active-section");
    });

    tabs.forEach(tab => {
        tab.classList.remove("active");
    });

    section.classList.add("active-section");

    const activeTab = document.querySelector(
        `.nav-tab[data-section="${sectionName}"]`
    );

    if (activeTab) {
        activeTab.classList.add("active");
    }

    updateProgress(sectionName);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    if (sectionName === "quiz" && !quizStarted) {
        startQuiz();
    }
}


// ==========================================
// NAVIGATION TAB EVENTS
// ==========================================

tabs.forEach(tab => {

    tab.addEventListener("click", () => {
        goToSection(tab.dataset.section);
    });

});


// ==========================================
// PROGRESS BAR
// ==========================================

function updateProgress(sectionName) {

    const index = sectionOrder.indexOf(sectionName);

    if (index === -1) return;

    const percent = lessonCompleted
        ? 100
        : index * 20;

    document.getElementById("progressPercent")
        .textContent = percent + "%";

    document.getElementById("progressFill")
        .style.width = percent + "%";

    steps.forEach((step, i) => {

        step.classList.toggle(
            "active",
            lessonCompleted || i <= index
        );

    });
}


// ==========================================
// START QUIZ
// ==========================================

function startQuiz() {

    if (
        typeof quizQuestions === "undefined" ||
        quizQuestions.length === 0
    ) {
        showLessonMessage("Quiz questions are not available.");
        return;
    }

    currentQuestion = 0;
    quizScore = 0;
    answered = false;
    quizCompleted = false;
    quizStarted = true;

    document.querySelector(".quiz-card")
        .style.display = "block";

    document.getElementById("quizResult")
        .classList.remove("show");

    document.getElementById("totalQuestions")
        .textContent = quizQuestions.length;

    loadQuestion();
}


// ==========================================
// LOAD QUESTION
// ==========================================

function loadQuestion() {

    const question = quizQuestions[currentQuestion];

    document.getElementById("questionNumber")
        .textContent = currentQuestion + 1;

    document.getElementById("questionText")
        .textContent = question.question;

    document.getElementById("questionProgress")
        .style.width =
        ((currentQuestion + 1) / quizQuestions.length)
        * 100 + "%";

    const optionsContainer =
        document.getElementById("answerOptions");

    optionsContainer.replaceChildren();

    document.getElementById("quizFeedback")
        .classList.remove(
            "show",
            "correct-feedback",
            "wrong-feedback"
        );

    const nextBtn =
        document.getElementById("nextQuestionBtn");

    nextBtn.disabled = true;

    nextBtn.innerHTML =
        'Select an Answer <i class="fa-solid fa-arrow-right"></i>';

    answered = false;

    question.options.forEach((option, index) => {

        const button = document.createElement("button");

        button.className = "answer-option";
        button.type = "button";

        const letter = document.createElement("span");

        letter.className = "option-letter";
        letter.textContent =
            String.fromCharCode(65 + index);

        const optionText = document.createElement("span");

        optionText.textContent = option;

        button.append(letter, optionText);

        button.addEventListener("click", () => {
            selectAnswer(index);
        });

        optionsContainer.appendChild(button);

    });
}


// ==========================================
// SELECT ANSWER
// ==========================================

function selectAnswer(selected) {

    if (answered) return;

    answered = true;

    const question = quizQuestions[currentQuestion];

    document.querySelectorAll(".answer-option")
        .forEach((option, index) => {

            option.disabled = true;

            if (index === question.answer) {
                option.classList.add("correct");
            }

            if (
                index === selected &&
                selected !== question.answer
            ) {
                option.classList.add("wrong");
            }

        });

    const feedback =
        document.getElementById("quizFeedback");

    feedback.classList.add("show");

    if (selected === question.answer) {

        quizScore++;

        feedback.classList.add("correct-feedback");

        document.getElementById("feedbackTitle")
            .textContent = "🎉 Correct!";

    } else {

        feedback.classList.add("wrong-feedback");

        document.getElementById("feedbackTitle")
            .textContent = "💡 Not quite!";

    }

    document.getElementById("feedbackText")
        .textContent = question.explanation;

    const nextBtn =
        document.getElementById("nextQuestionBtn");

    nextBtn.disabled = false;

    nextBtn.innerHTML =
        currentQuestion === quizQuestions.length - 1

        ? 'See My Result <i class="fa-solid fa-trophy"></i>'

        : 'Next Question <i class="fa-solid fa-arrow-right"></i>';
}


// ==========================================
// NEXT QUESTION
// ==========================================

function nextQuestion() {

    if (!answered || quizCompleted) return;

    if (currentQuestion < quizQuestions.length - 1) {

        currentQuestion++;

        loadQuestion();

    } else {

        showQuizResult();

    }
}


// ==========================================
// QUIZ RESULT
// ==========================================

function showQuizResult() {

    quizCompleted = true;

    document.querySelector(".quiz-card")
        .style.display = "none";

    document.getElementById("quizResult")
        .classList.add("show");

    const percentage = Math.round(
        (quizScore / quizQuestions.length) * 100
    );

    document.getElementById("scoreText")
        .textContent =
        `You scored ${quizScore} out of ${quizQuestions.length} (${percentage}%).`;

    document.getElementById("xpEarned")
        .textContent = `${quizScore * 10} XP`;
}


// ==========================================
// FINISH LESSON
// ==========================================

async function finishLesson() {

    if (!quizCompleted) {

        showLessonMessage("Complete the quiz first!");
        return;

    }

    if (lessonCompleted || savingProgress) return;

    // Get lesson number from current URL
    const lessonMatch = window.location.pathname.match(
        /^\/lesson\/python\/(\d+)\/?$/
    );

    if (!lessonMatch) {

        showLessonMessage("Unable to identify this lesson.");
        return;

    }

    const lessonNumber = Number(lessonMatch[1]);

    const button = document.querySelector(".finish-btn");

    const originalButtonText = button
        ? button.innerHTML
        : "";

    savingProgress = true;

    if (button) {

        button.disabled = true;

        button.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Saving Progress...';

    }

    try {

        const response = await fetch("/api/lesson/complete", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                course_name: "python",
                lesson_number: lessonNumber

            })

        });

        const data = await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message || "Unable to save progress."
            );

        }

        // Mark completed only after database saves
        lessonCompleted = true;

        updateProgress("complete");

        if (button) {

            button.innerHTML =
                '<i class="fa-solid fa-check"></i> Lesson Completed!';

            button.disabled = true;

            button.classList.add("finished");

        }

        const message =
            document.getElementById("completionMessage");

        if (message) {

            message.classList.add("show");

        }

        // Update topbar XP counter
        const xpCounter = document.getElementById("xpCount");

        if (xpCounter && data.xp_earned > 0) {

            const currentXP =
                parseInt(xpCounter.textContent, 10) || 0;

            xpCounter.textContent =
                `${currentXP + data.xp_earned} XP`;

        }

        if (data.already_completed) {

            showLessonMessage(
                "Lesson already completed! Your progress is saved."
            );

        } else {

            showLessonMessage(
                `Lesson completed successfully! +${data.xp_earned} XP`
            );

        }

    } catch (error) {

        console.error("Progress saving failed:", error);

        showLessonMessage(
            error.message || "Unable to save progress. Try again."
        );

        if (button) {

            button.disabled = false;
            button.innerHTML = originalButtonText;

        }

    } finally {

        savingProgress = false;

    }

}

// ==========================================
// RESTORE SAVED LESSON PROGRESS
// ==========================================

async function restoreLessonProgress() {

    const lessonMatch = window.location.pathname.match(
        /^\/lesson\/python\/(\d+)\/?$/
    );

    if (!lessonMatch) return;

    const lessonNumber = Number(lessonMatch[1]);

    try {

        const response = await fetch(
            `/api/lesson/status/${lessonNumber}`,
            { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok || !data.success) return;

        if (data.completed) {

            lessonCompleted = true;
            quizCompleted = true;

            // Restore progress to 100%
            updateProgress("complete");

            // Restore Finish button
            const button =
                document.querySelector(".finish-btn");

            if (button) {

                button.innerHTML =
                    '<i class="fa-solid fa-check"></i> Lesson Completed!';

                button.disabled = true;

                button.classList.add("finished");

            }

            // Restore completion message
            const message =
                document.getElementById("completionMessage");

            if (message) {

                message.classList.add("show");

            }

            console.log("Saved lesson progress restored.");

        }

    } catch (error) {

        console.error(
            "Unable to restore lesson progress:",
            error
        );

    }

}


// Load saved progress when opening a lesson

restoreLessonProgress();