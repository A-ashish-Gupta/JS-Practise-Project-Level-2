
const homeSection = document.querySelector("#homeSection");
const startQuizBtn = document.querySelector("#startQuizBtn");

const quizSection = document.querySelector("#quizSection");
const currentQuestion = document.querySelector("#currentQuestion");
const totalQuestions = document.querySelector("#totalQuestions");
const timer = document.querySelector("#timer");
const QuizMasterLogo = document.querySelector("#QuizMasterLogo");
const progressBar = document.querySelector("#progressBar");
const questionText = document.querySelector("#questionText");
const optionsContainer = document.querySelector("#optionsContainer");
const instruction = document.querySelector("#instruction");
const nextBtn = document.querySelector("#nextBtn");

const resultSection = document.querySelector("#resultSection");
const finalScore = document.querySelector("#finalScore");
const correctAnswers = document.querySelector("#correctAnswers");
const wrongAnswers = document.querySelector("#wrongAnswers");
const finalPercentage = document.querySelector("#finalPercentage");
const restartBtn = document.querySelector("#restartBtn");

const loadingStatus = document.querySelector("#loadingStatus");

const API_URL =
  "https://opentdb.com/api.php?amount=10&category=17&difficulty=easy&type=multiple";

let questions = [];
let options = [];
let currentQuestionIndex = 0;
let score = 0;
let timeLeft = 60;
let timerInterval = null;
let isQuizActive = false;

function decodeHTML(html) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = html;
  return textarea.value;
}

async function fetchQuestions() {
  questionText.textContent = "Loading Questions...";
  const optionbtn = document.querySelectorAll(".option");
  optionbtn.forEach ((btn)=>{
    btn.querySelector(".option-text").textContent = "loading Options..."
  })
  
  optionsContainer.style.pointerEvents = "none";

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch questions");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      throw new Error("No questions returned");
    }

    questions = data.results;

    currentQuestionIndex = 0;
    score = 0;
    isQuizActive = true;

    totalQuestions.textContent = questions.length;
    
    optionsContainer.style.pointerEvents = "auto";

    setQuestion();
  } catch (error) {
    console.error("Error fetching questions:", error);

    questionText.textContent =
      "Couldn't load questions. Please try again.";

    

    isQuizActive = false;
  }
}

function selectOptions() {
  optionsContainer.addEventListener("click", function (event) {
    const optionButton =
      event.target instanceof Element
        ? event.target.closest(".option")
        : null;

    if (
      !optionButton ||
      optionButton.disabled ||
      !isQuizActive
    ) {
      return;
    }

    clearInterval(timerInterval);
    timerInterval = null;

    const allOptions =
      optionsContainer.querySelectorAll(".option");

    allOptions.forEach((button) => {
      button.disabled = true;

      if (button.dataset.correct === "true") {
        button.classList.add("correct");
      }
    });

    const isCorrect =
      optionButton.dataset.correct === "true";

    if (isCorrect) {
      score++;
      instruction.textContent = "Correct!";
      
      
    } else {
      optionButton.classList.add("incorrect");
      instruction.textContent =
        "Incorrect. The correct answer is highlighted.";
    }

    setQuestion();
  });
}

function updatingQuestions() {
  currentQuestion.textContent = currentQuestionIndex + 1;
  totalQuestions.textContent = questions.length;

  const progress =
    (currentQuestionIndex / questions.length) * 100;

  progressBar.style.width = `${progress}%`;
}

function setQuestion() {
  if (currentQuestionIndex >= questions.length) {
    clearInterval(timerInterval);
    timerInterval = null;
    showResult();
    return;
  }

  updatingQuestions();

  const current = questions[currentQuestionIndex];

  questionText.textContent = decodeHTML(current.question);

  instruction.textContent = "Select your answer";

  options = [...current.incorrect_answers];

  const correctIndex =
    Math.floor(Math.random() * (options.length + 1));

  options.splice(
    correctIndex,
    0,
    current.correct_answer
  );

  const optionButtons =
    optionsContainer.querySelectorAll(".option");

  optionButtons.forEach((button, index) => {
    button.querySelector(".option-text").textContent =
      decodeHTML(options[index]);

    button.dataset.correct = String(index === correctIndex);
    button.disabled = false;
    button.classList.remove("correct", "incorrect");
  });

  startTimer();

  currentQuestionIndex++;
}

function showResult() {
  isQuizActive = false;

  clearInterval(timerInterval);
  timerInterval = null;

  quizSection.setAttribute("hidden", true);
  resultSection.removeAttribute("hidden");

  const total = questions.length;
  const wrong = total - score;

  finalScore.textContent = `${score}/${total}`;
  correctAnswers.textContent = score;
  wrongAnswers.textContent = wrong;

  finalPercentage.textContent =
    `${Math.round((score / total) * 100)}%`;
}

async function updateUI() {
  clearInterval(timerInterval);
  timerInterval = null;

  resultSection.setAttribute("hidden", true);
  quizSection.removeAttribute("hidden");

  currentQuestionIndex = 0;
  score = 0;
  timeLeft = 60;

  progressBar.style.width = "0%";

  await fetchQuestions();
}

function startTimer() {
  clearInterval(timerInterval);

  timeLeft = 60;
  timer.textContent = `⏱️ ${timeLeft}s`;

  timerInterval = setInterval(() => {
    timeLeft--;
    timer.textContent = `⏱️ ${timeLeft}s`;

    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      setQuestion();
    }
  }, 1000);
}

startQuizBtn.addEventListener("click", async function () {
  homeSection.setAttribute("hidden", true);
  quizSection.removeAttribute("hidden");

  await fetchQuestions();
});

QuizMasterLogo.addEventListener("click", function () {
  clearInterval(timerInterval);
  timerInterval = null;

  isQuizActive = false;

  homeSection.removeAttribute("hidden");
  quizSection.setAttribute("hidden", true);
  resultSection.setAttribute("hidden", true);
});

restartBtn.addEventListener("click", updateUI);
nextBtn.addEventListener("click" , setQuestion)
selectOptions();
