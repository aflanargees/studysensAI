
console.log("Lesson Animations JS Loaded!");

// ==========================================
// INITIALIZE EDUCATIONAL ANIMATIONS
// ==========================================

function initializeLessonAnimations() {

    document.querySelectorAll("[data-execution-demo]")
        .forEach(initializeExecutionDemo);

}


// ==========================================
// PYTHON EXECUTION ANIMATION
// ==========================================

function initializeExecutionDemo(demo) {

    const lines = demo.querySelectorAll(".execution-line");
    const nodes = demo.querySelectorAll(".flow-node");
    const arrows = demo.querySelectorAll(".flow-arrow");
    const memoryBoxes = demo.querySelectorAll(".variable-box");

    const terminal = demo.querySelector(".terminal-content");
    const explanation = demo.querySelector(".animation-explanation p");

    const runBtn = demo.querySelector(".run-animation");
    const nextBtn = demo.querySelector(".next-animation");
    const resetBtn = demo.querySelector(".reset-animation");

    if (!lines.length || !terminal || !explanation ||
        !runBtn || !nextBtn || !resetBtn) return;

    let currentStep = 0;
    let isRunning = false;
    let animationTimer = null;

    const delay = 900;


    // ==========================================
    // RESET ANIMATION
    // ==========================================

    function resetAnimation() {

        clearTimeout(animationTimer);

        currentStep = 0;
        isRunning = false;

        lines.forEach(line => {
            line.classList.remove("active", "executed");
        });

        nodes.forEach(node => {
            node.classList.remove("active", "done");
        });

        arrows.forEach(arrow => {
            arrow.classList.remove("active");
        });
        // Reset variable storage
        memoryBoxes.forEach(box => {

            box.classList.remove("assigned");

            const value = box.querySelector(".variable-value");

            if (value) {
                value.textContent = "Not assigned";
            }

        });

        terminal.textContent = "Waiting for execution...";
        terminal.classList.add("terminal-placeholder");

        explanation.textContent =
            "Python executes these instructions one by one. Click Run Code or Next Step to begin.";

        runBtn.disabled = false;
        nextBtn.disabled = false;

        runBtn.innerHTML =
            '<i class="fa-solid fa-play"></i> Run Code';

    }


    // ==========================================
    // DISPLAY TERMINAL OUTPUT
    // ==========================================

    function addOutput(text) {

        if (terminal.classList.contains("terminal-placeholder")) {

            terminal.textContent = "";

            terminal.classList.remove("terminal-placeholder");

        }

        const outputLine = document.createElement("div");

        outputLine.className = "terminal-new-line";

        outputLine.textContent = text;

        terminal.appendChild(outputLine);

    }


    // ==========================================
    // EXECUTE ONE INSTRUCTION
    // ==========================================

    function executeStep() {

        if (currentStep >= lines.length) return;

        lines.forEach(line => {
            line.classList.remove("active");
        });

        nodes.forEach(node => {
            node.classList.remove("active", "done");
        });

        arrows.forEach(arrow => {
            arrow.classList.add("active");
        });

        const line = lines[currentStep];

        line.classList.add("active");

        if (nodes[0]) {
            nodes[0].classList.add("done");
        }

        if (nodes[1]) {
            nodes[1].classList.add("active");
        }

        explanation.textContent =
            line.dataset.explanation ||
            "Python executes the highlighted instruction.";

        runBtn.disabled = true;
        nextBtn.disabled = true;

        animationTimer = setTimeout(() => {

    // Animate variable assignment
    if (line.hasAttribute("data-variable")) {

        const variableName = line.dataset.variable;
        const variableValue = line.dataset.value;

        memoryBoxes.forEach(box => {

            if (box.dataset.memory === variableName) {

                const value = box.querySelector(".variable-value");

                if (value) {
                    value.textContent = variableValue;
                }

                box.classList.add("assigned");

            }

        });

    }

    // Display terminal output
    if (line.hasAttribute("data-output")) {
        addOutput(line.dataset.output);
    }

            line.classList.remove("active");
            line.classList.add("executed");

            if (nodes[1]) {
                nodes[1].classList.remove("active");
                nodes[1].classList.add("done");
            }

            if (nodes[2]) {
                nodes[2].classList.add("done");
            }

            arrows.forEach(arrow => {
                arrow.classList.remove("active");
            });

            currentStep++;

            if (currentStep >= lines.length) {

                finishAnimation();

            } else if (isRunning) {

                animationTimer = setTimeout(
                    executeStep, delay
                );

            } else {

                runBtn.disabled = false;
                nextBtn.disabled = false;

            }

        }, delay);

    }


    // ==========================================
    // AUTOMATIC EXECUTION
    // ==========================================

    function runAnimation() {

        if (isRunning) return;

        if (currentStep >= lines.length) {
            resetAnimation();
        }

        isRunning = true;

        runBtn.disabled = true;
        nextBtn.disabled = true;

        runBtn.innerHTML =
            '<i class="fa-solid fa-spinner fa-spin"></i> Running...';

        executeStep();

    }


    // ==========================================
    // MANUAL STEP-BY-STEP EXECUTION
    // ==========================================

    function nextStep() {

        if (isRunning || currentStep >= lines.length) return;

        executeStep();

    }


    // ==========================================
    // ANIMATION COMPLETED
    // ==========================================

    function finishAnimation() {

        isRunning = false;

        nodes.forEach(node => {
            node.classList.remove("active");
            node.classList.add("done");
        });

        arrows.forEach(arrow => {
            arrow.classList.remove("active");
        });

        explanation.textContent =
            "🎉 Program completed! Python executed each instruction in order and displayed the output.";

        runBtn.disabled = false;
        nextBtn.disabled = true;

        runBtn.innerHTML =
            '<i class="fa-solid fa-rotate-right"></i> Replay';

    }


    // ==========================================
    // BUTTON EVENTS
    // ==========================================

    runBtn.addEventListener("click", runAnimation);

    nextBtn.addEventListener("click", nextStep);

    resetBtn.addEventListener("click", resetAnimation);

    resetAnimation();

}


// ==========================================
// INITIALIZE AFTER PAGE LOAD
// ==========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeLessonAnimations
    );

} else {

    initializeLessonAnimations();

}


/* =========================================
   LESSON 3 - PYTHON TYPE DETECTIVE
========================================= */

const detectiveQuestions = [

    {
        value: '"Rahul"',
        type: "str",
        explanation: "Rahul is enclosed in quotes, so it is a string."
    },

    {
        value: "25",
        type: "int",
        explanation: "25 is a whole number without a decimal point."
    },

    {
        value: "36.5",
        type: "float",
        explanation: "36.5 is a floating-point number."
    },

    {
        value: "True",
        type: "bool",
        explanation: "True is one of Python's two Boolean values."
    },

    {
        value: '"20"',
        type: "str",
        explanation: "Even though 20 looks like a number, the quotes make it a string."
    },

    {
        value: "False",
        type: "bool",
        explanation: "False is a Boolean value representing a false condition."
    },

    {
        value: "-10",
        type: "int",
        explanation: "Negative whole numbers are also integers."
    },

    {
        value: "9.5",
        type: "float",
        explanation: "9.5 contains a decimal point, so it is a float."
    }

];

let detectiveIndex = 0;
let detectiveLocked = false;
let detectiveTimer = null;


/* =========================================
   CLASSIFY DATA TYPE
========================================= */

function classifyDataType(selectedType) {

    const game = document.getElementById("typeDetective");

    if (!game) return;

    if (
        detectiveLocked ||
        detectiveIndex >= detectiveQuestions.length
    ) {
        return;
    }

    const question = detectiveQuestions[detectiveIndex];

    const typeClasses = {
        str: "string-container",
        int: "integer-container",
        float: "float-container",
        bool: "boolean-container"
    };

    const selectedButton = game.querySelector(
        "." + typeClasses[selectedType]
    );

    if (!selectedButton) return;

    selectedButton.classList.remove(
        "correct-choice",
        "wrong-choice"
    );

    void selectedButton.offsetWidth;

    if (selectedType === question.type) {

        detectiveLocked = true;

        selectedButton.classList.add("correct-choice");

        addSortedValue(question);

        showDetectiveFeedback(
            "🎉 Correct! " + question.explanation,
            true
        );

        detectiveIndex++;

        updateDetectiveProgress();

        detectiveTimer = setTimeout(() => {

            if (
                detectiveIndex === detectiveQuestions.length
            ) {

                completeDetectiveGame();

            } else {

                loadDetectiveQuestion();

            }

            detectiveLocked = false;
            detectiveTimer = null;

        }, 1500);

    } else {

        selectedButton.classList.add("wrong-choice");

        showDetectiveFeedback(
            "Not quite! Look carefully at the value and try again.",
            false
        );

    }

}


/* =========================================
   ADD VALUE TO CORRECT CONTAINER
========================================= */

function addSortedValue(question) {

    const container = document.getElementById(
        "sorted-" + question.type
    );

    const value = document.createElement("span");

    value.className = "sorted-value";

    value.textContent = question.value;

    container.appendChild(value);

}


/* =========================================
   LOAD NEXT QUESTION
========================================= */

function loadDetectiveQuestion() {

    const question = detectiveQuestions[detectiveIndex];

    if (!question) return;

    const value = document.getElementById("detectiveValue");

    value.classList.remove("new-value");

    value.textContent = question.value;

    void value.offsetWidth;

    value.classList.add("new-value");

    document.getElementById("detectiveInstruction")
        .textContent =
        "Which data type does this value belong to?";

}


/* =========================================
   UPDATE GAME PROGRESS
========================================= */

function updateDetectiveProgress() {

    const total = detectiveQuestions.length;

    const percentage = (detectiveIndex / total) * 100;

    document.getElementById("detectiveScore")
        .textContent = detectiveIndex + " / " + total;

    document.getElementById("detectiveFill")
        .style.width = percentage + "%";

}


/* =========================================
   FEEDBACK
========================================= */

function showDetectiveFeedback(message, correct) {

    const feedback = document.getElementById(
        "detectiveFeedback"
    );

    feedback.classList.remove(
        "correct-feedback",
        "wrong-feedback"
    );

    feedback.classList.add(
        correct ? "correct-feedback" : "wrong-feedback"
    );

    feedback.querySelector("p").textContent = message;

    feedback.querySelector("i").className = correct

        ? "fa-solid fa-circle-check"

        : "fa-solid fa-circle-xmark";

}


/* =========================================
   GAME COMPLETION
========================================= */

function completeDetectiveGame() {

    document.getElementById("detectiveValue")
        .textContent = "🏆";

    document.getElementById("detectiveInstruction")
        .textContent = "All values classified successfully!";

    document.getElementById("detectiveSuccess")
        .hidden = false;

    document.querySelectorAll(
        "#typeDetective .type-container"
    ).forEach(button => {

        button.disabled = true;

    });

    showDetectiveFeedback(
        "Amazing! You have mastered all four basic Python data types.",
        true
    );

}


/* =========================================
   RESET GAME
========================================= */

function resetDetectiveGame() {

    if (!document.getElementById("typeDetective")) return;

    clearTimeout(detectiveTimer);

    detectiveTimer = null;
    detectiveIndex = 0;
    detectiveLocked = false;

    document.querySelectorAll(
        "#typeDetective .sorted-values"
    ).forEach(container => {

        container.replaceChildren();

    });

    document.querySelectorAll(
        "#typeDetective .type-container"
    ).forEach(button => {

        button.disabled = false;

        button.classList.remove(
            "correct-choice",
            "wrong-choice"
        );

    });

    document.getElementById("detectiveSuccess")
        .hidden = true;

    const feedback = document.getElementById(
        "detectiveFeedback"
    );

    feedback.classList.remove(
        "correct-feedback",
        "wrong-feedback"
    );

    feedback.querySelector("i").className =
        "fa-solid fa-lightbulb";

    feedback.querySelector("p").textContent =
        "Look carefully at the value before selecting its data type.";

    updateDetectiveProgress();

    loadDetectiveQuestion();

}