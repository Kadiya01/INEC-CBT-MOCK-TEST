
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
            alert("Warning: Only 5 minutes remaining!");
        }

        if (timeRemaining <= 0) {
            timeRemaining = 0;
            updateTimerDisplay();

            clearInterval(timerInterval);

            alert("Your examination time has ended. Your answers will be submitted automatically.");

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

    // Update answer status and submission summary.
    document.getElementById("answerStatus").textContent =
        `Answered: ${answeredCount} | Unanswered: ${unansweredCount}`;

    document.getElementById("totalQuestions").textContent =
        questions.length;

    document.getElementById("summaryAnswered").textContent =
        answeredCount;

    document.getElementById("summaryUnanswered").textContent =
        unansweredCount;

    // Rebuild question navigation.
    questionGrid.innerHTML = "";

    questions.forEach((questionItem, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = index + 1;
        button.className = "question-number";

        if (answers[index] !== null) {
            button.classList.add("answered");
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
        label.appendChild(document.createTextNode(" " + option));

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

    examScreen.hidden = true;
    resultScreen.hidden = false;
}

// Manual submission
submitButton.addEventListener("click", () => {
    const answeredCount = answers.filter(
        answer => answer !== null
    ).length;

    const unansweredCount = questions.length - answeredCount;

    const message =
        "FINAL EXAMINATION SUBMISSION\n\n" +
        `Total Questions: ${questions.length}\n` +
        `Answered: ${answeredCount}\n` +
        `Unanswered: ${unansweredCount}\n\n` +
        "Do you want to submit your examination?";

    if (confirm(message)) {
        submitExamination();
    }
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

// Load sessions when page opens
loadSessions();
