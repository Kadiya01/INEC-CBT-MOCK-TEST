
// CBT Examination Application

const sessionSelect = document.getElementById("sessionSelect");
const startButton = document.getElementById("startButton");

const welcomeScreen = document.getElementById("welcome");
const examScreen = document.getElementById("examScreen");
const resultScreen = document.getElementById("resultScreen");

const sessionTitle = document.getElementById("sessionTitle");
const questionCategory = document.getElementById("questionCategory");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");

const progressText = document.getElementById("progressText");
const progressBar = document.getElementById("progressBar");
const timerDisplay = document.getElementById("timer");

const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const submitButton = document.getElementById("submitButton");

const scoreText = document.getElementById("scoreText");
const correctText = document.getElementById("correctText");
const wrongText = document.getElementById("wrongText");
const timeUsedText = document.getElementById("timeUsedText");
const retakeButton = document.getElementById("retakeButton");
const homeButton = document.getElementById("homeButton");
const questionGrid = document.getElementById("questionGrid");
const toastBanner = document.getElementById("toastBanner");
const confirmModal = document.getElementById("confirmModal");
const confirmModalBody = document.getElementById("confirmModalBody");
const confirmSubmitButton = document.getElementById("confirmSubmitButton");
const cancelSubmitButton = document.getElementById("cancelSubmitButton");
const reviewContainer = document.getElementById("reviewContainer");

// Examination data
let examSessions = [];
let questions = [];
let answers = [];
let currentQuestionIndex = 0;

let timeRemaining = 0;
let totalDuration = 0;
let timerInterval = null;
let warningShown = false;
let selectedSessionIndex = null;

// Load question bank
async function loadSessions() {
    try {
        const response = await fetch("data/questions.json");

        if (!response.ok) {
            throw new Error("Unable to load question bank.");
        }

        const data = await response.json();
        examSessions = data.sessions;

        sessionSelect.innerHTML = "";

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Choose a session";
        sessionSelect.appendChild(defaultOption);

        examSessions.forEach((session, index) => {
            const option = document.createElement("option");
            option.value = index;
            option.textContent = session.name;
            sessionSelect.appendChild(option);
        });

        startButton.disabled = false;

        console.log("Question bank loaded successfully!");
        console.log("Total sessions:", examSessions.length);

    } catch (error) {
        console.error("Error:", error.message);

        sessionSelect.innerHTML =
            '<option value="">Failed to load sessions</option>';

        startButton.disabled = true;

        alert("Unable to load questions. Check your questions.json file.");
    }
}

// Shuffle questions randomly
function shuffleQuestions(questionList) {
    const shuffled = [...questionList];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// Format seconds as MM:SS
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

// Update timer display
function updateTimerDisplay() {
    timerDisplay.textContent = formatTime(timeRemaining);
    timerDisplay.classList.toggle("warning", timeRemaining <= 300 && timeRemaining > 60);
    timerDisplay.classList.toggle("danger", timeRemaining <= 60);
}

function showToast(message) {
    toastBanner.textContent = message;
    toastBanner.hidden = false;
    setTimeout(() => {
        toastBanner.hidden = true;
    }, 6000);
}

// Start countdown
function startTimer() {
    clearInterval(timerInterval);

    updateTimerDisplay();

    timerInterval = setInterval(() => {
        timeRemaining--;

        updateTimerDisplay();

        if (timeRemaining === 300 && !warningShown) {
            warningShown = true;
            showToast("Warning: Only 5 minutes remaining!");
        }

        if (timeRemaining <= 0) {
            timeRemaining = 0;
            updateTimerDisplay();

            clearInterval(timerInterval);
            submitExamination();
        }
    }, 1000);
}

// Start examination
function startExamination() {
    const selectedSession = sessionSelect.value;

    if (selectedSession === "") {
        alert("Please select an examination session.");
        return;
    }

    selectedSessionIndex = Number(selectedSession);

    const session = examSessions[selectedSessionIndex];

    questions = shuffleQuestions(session.questions);
    answers = new Array(questions.length).fill(null);

    currentQuestionIndex = 0;

    totalDuration = session.duration * 60;
    timeRemaining = totalDuration;
    warningShown = false;

    sessionTitle.textContent = session.name;

    welcomeScreen.hidden = true;
    resultScreen.hidden = true;
    examScreen.hidden = false;

    progressBar.max = questions.length;

    renderQuestion();
    startTimer();
}

// Display current question

function renderQuestion() {
    const question = questions[currentQuestionIndex];

    questionCategory.textContent = question.cat;
    questionText.textContent = question.q;

    progressText.textContent =
        `Question ${currentQuestionIndex + 1} of ${questions.length}`;

    progressBar.value = currentQuestionIndex + 1;

    // Calculate counts before using them anywhere below.
    const answeredCount = answers.filter(
        answer => answer !== null
    ).length;

    const unansweredCount = questions.length - answeredCount;

    // Update answer status.
    document.getElementById("answerStatus").textContent =
        `Answered: ${answeredCount} | Unanswered: ${unansweredCount}`;

    // Rebuild question navigation.
    questionGrid.innerHTML = "";

    questions.forEach((questionItem, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = index + 1;
        button.className = "question-number";

        if (answers[index] !== null) {
            button.classList.add("answered");
            button.title = "Answered";
        }

        if (index === currentQuestionIndex) {
            button.classList.add("current");
        }

        button.addEventListener("click", () => {
            currentQuestionIndex = index;
            renderQuestion();
        });

        questionGrid.appendChild(button);
    });

    // Display the four answer options.
    optionsContainer.innerHTML = "";

    question.opts.forEach((option, index) => {
        const label = document.createElement("label");
        label.className = "answer-option";
        if (answers[currentQuestionIndex] === index) {
            label.classList.add("selected");
        }

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = index;
        radio.checked = answers[currentQuestionIndex] === index;

        radio.addEventListener("change", () => {
            answers[currentQuestionIndex] = index;
            renderQuestion();
        });

        label.appendChild(radio);

        const keyBadge = document.createElement("span");
        keyBadge.className = "option-key";
        keyBadge.textContent = String.fromCharCode(65 + index);
        label.appendChild(keyBadge);

        label.appendChild(document.createTextNode(option));

        optionsContainer.appendChild(label);
    });

    // Update navigation buttons.
    previousButton.disabled = currentQuestionIndex === 0;

    nextButton.hidden =
        currentQuestionIndex === questions.length - 1;

    submitButton.hidden = false;
}


// Submit examination
function submitExamination() {
    if (!examScreen.hidden) {
        clearInterval(timerInterval);

        calculateResults();
    }
}

// Calculate examination results
function calculateResults() {
    let correct = 0;

    questions.forEach((question, index) => {
        if (answers[index] === question.ans) {
            correct++;
        }
    });

    const wrong = questions.length - correct;
    const percentage = (correct / questions.length) * 100;
    const timeUsed = totalDuration - timeRemaining;

    scoreText.textContent =
        `Your Score: ${percentage.toFixed(2)}%`;

    correctText.textContent =
        `Correct Answers: ${correct}`;

    wrongText.textContent =
        `Wrong or Unanswered: ${wrong}`;

    timeUsedText.textContent =
        `Time Used: ${formatTime(timeUsed)}`;

    // Render post-exam answer review
    reviewContainer.innerHTML = "";
    questions.forEach((question, index) => {
        const userAns = answers[index];
        const isCorrect = userAns === question.ans;

        const item = document.createElement("div");
        item.className = `review-item ${isCorrect ? "correct" : "wrong"}`;

        const qEl = document.createElement("p");
        qEl.className = "review-q";
        qEl.textContent = `${index + 1}. ${question.q}`;

        const metaEl = document.createElement("p");
        metaEl.className = "review-meta";
        const userText = userAns !== null ? question.opts[userAns] : "Unanswered";
        const correctOptText = question.opts[question.ans];
        metaEl.textContent = isCorrect
            ? `Your answer: ${userText} (Correct)`
            : `Your answer: ${userText} | Correct answer: ${correctOptText}`;

        item.appendChild(qEl);
        item.appendChild(metaEl);
        reviewContainer.appendChild(item);
    });

    confirmModal.hidden = true;
    examScreen.hidden = true;
    resultScreen.hidden = false;
}

// Manual submission (in-page modal)
submitButton.addEventListener("click", () => {
    const answeredCount = answers.filter(
        answer => answer !== null
    ).length;

    const unansweredCount = questions.length - answeredCount;

    confirmModalBody.textContent =
        `Total Questions: ${questions.length}\n` +
        `Answered: ${answeredCount}\n` +
        `Unanswered: ${unansweredCount}\n\n` +
        "Are you sure you want to submit your examination?";

    confirmModal.hidden = false;
});

cancelSubmitButton.addEventListener("click", () => {
    confirmModal.hidden = true;
});

confirmSubmitButton.addEventListener("click", () => {
    confirmModal.hidden = true;
    submitExamination();
});

// Retake examination
retakeButton.addEventListener("click", () => {
    if (selectedSessionIndex !== null) {
        sessionSelect.value = selectedSessionIndex;
        startExamination();
    }
});

// Return to main page
homeButton.addEventListener("click", () => {
    clearInterval(timerInterval);
    resultScreen.hidden = true;
    examScreen.hidden = true;
    welcomeScreen.hidden = false;
    sessionSelect.value = "";
});

// Start button
startButton.addEventListener("click", startExamination);

// Previous and Next buttons
previousButton.addEventListener("click", () => {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    }
});

nextButton.addEventListener("click", () => {
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    }
});

// Keyboard shortcuts during exam
document.addEventListener("keydown", (event) => {
    if (examScreen.hidden || !confirmModal.hidden) {
        return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }

    const key = event.key.toLowerCase();

    if ((event.key === "ArrowLeft" || key === "p") && currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
    } else if ((event.key === "ArrowRight" || key === "n") && currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
    } else if (key === "s") {
        submitButton.click();
    } else if (["1", "2", "3", "4", "a", "b", "c", "d"].includes(key)) {
        const optionMap = { "1": 0, "a": 0, "2": 1, "b": 1, "3": 2, "c": 2, "4": 3, "d": 3 };
        const optionIndex = optionMap[key];
        if (questions[currentQuestionIndex] && optionIndex < questions[currentQuestionIndex].opts.length) {
            answers[currentQuestionIndex] = optionIndex;
            renderQuestion();
        }
    }
});

// Load sessions when page opens
loadSessions();
