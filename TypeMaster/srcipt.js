
const API_URL = "https://dummyjson.com/posts?limit=20&select=title,body";

// DOM ELEMENTS
const themeToggle = document.querySelector("#themeToggle");
const themeIcon = document.querySelector("#themeIcon");
const themeText = document.querySelector("#themeText");

const timer = document.querySelector("#timer");
const wpm = document.querySelector("#wpm");
const accuracy = document.querySelector("#accuracy");
const mistakes = document.querySelector("#mistakes");

const loadingStatus = document.querySelector("#loadingStatus");
const resultSection = document.querySelector("#resultSection");
const passage = document.querySelector("#passage");
const typingInput = document.querySelector("#typingInput");

const restartBtn = document.querySelector("#restartBtn");
const finalResults = document.querySelector("#finalResults");
const playAgainBtn = document.querySelector("#playAgainBtn");

// STATE
let posts = [];

let timeLeft = 30;
let timerInterval = null;

let isTestRunning = false;
let currentPassage = "";

let startTime = null;
let currentTheme = "light";

let totalMistakes = 0;


// INITIALIZE UI
function initializeUI() {
    timer.textContent = "30";
    wpm.textContent = "0";
    accuracy.textContent = "100%";
    mistakes.textContent = "0";

    typingInput.value = "";
    typingInput.disabled = true;

    resultSection.style.display = "none";

    clearInterval(timerInterval);

    timeLeft = 30;
    isTestRunning = false;
    startTime = null;
    totalMistakes = 0;
}


// API FETCHING
async function fetchPosts() {
    try {
        loadingStatus.textContent = "Loading passages...";

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        posts = data.posts;

        if (!posts || posts.length === 0) {
            throw new Error("No posts available");
        }

        loadingStatus.textContent = "";

    } catch (error) {
        console.error("API Error:", error);
        loadingStatus.textContent = "Unable to load passages. Please try again.";
        throw error;
    }
}


// RANDOM PASSAGE
function getRandomPassage() {
    if (posts.length === 0) {
        return "";
    }

    const randomIndex = Math.floor(Math.random() * posts.length);

    return posts[randomIndex].body;
}


// DISPLAY PASSAGE
function displayPassage(text) {
    passage.replaceChildren();

    const fragment = document.createDocumentFragment();

    [...text].forEach((character, index) => {
        const span = document.createElement("span");

        span.textContent = character;
        span.dataset.index = index;

        fragment.appendChild(span);
    });

    passage.appendChild(fragment);
}


// INITIALIZE PASSAGE
async function initializePassage() {
    try {
        typingInput.disabled = true;

        await fetchPosts();

        currentPassage = getRandomPassage();

        displayPassage(currentPassage);

        typingInput.disabled = false;
        typingInput.focus();

        loadingStatus.textContent = "Start typing to begin!";

    } catch (error) {
        loadingStatus.textContent = "Failed to load passage. Refresh to try again.";
    }
}


// START TIMER
function startTimer() {
    if (isTestRunning) return;

    isTestRunning = true;
    startTime = Date.now();

    timerInterval = setInterval(() => {
        timeLeft--;

        timer.textContent = timeLeft;

        if (timeLeft <= 0) {
            endTest();
        }

    }, 1000);
}


// TYPING ENGINE
function handleTyping() {
    if (typingInput.disabled || !currentPassage) return;

    if (!isTestRunning && typingInput.value.length > 0) {
        startTimer();
    }

    const typedText = typingInput.value;

    const characters = passage.querySelectorAll("span");

    let correctCharacters = 0;
    let incorrectCharacters = 0;

    characters.forEach((character, index) => {
        const typedCharacter = typedText[index];

        character.classList.remove(
            "correct",
            "incorrect",
            "current"
        );

        if (typedCharacter == null) {
            if (index === typedText.length) {
                character.classList.add("current");
            }
            return;
        }

        if (typedCharacter === currentPassage[index]) {
            character.classList.add("correct");
            correctCharacters++;
        } else {
            character.classList.add("incorrect");
            incorrectCharacters++;
        }
    });

    totalMistakes = incorrectCharacters;

    mistakes.textContent = totalMistakes;

    updateStatistics(correctCharacters, incorrectCharacters, typedText.length);

    if (typedText.length >= currentPassage.length) {
        endTest();
    }
}


// UPDATE STATISTICS
function updateStatistics(correct, incorrect, totalTyped) {
    const total = correct + incorrect;

    const accuracyValue = total === 0
        ? 100
        : Math.round((correct / total) * 100);

    accuracy.textContent = `${accuracyValue}%`;

    if (startTime) {
        const elapsedMinutes = (Date.now() - startTime) / 60000;

        const currentWPM = elapsedMinutes > 0
            ? Math.round((correct / 5) / elapsedMinutes)
            : 0;

        wpm.textContent = currentWPM;
    }
}


// END TEST
function endTest() {
    if (!isTestRunning) return;

    clearInterval(timerInterval);

    isTestRunning = false;
    typingInput.disabled = true;

    showResults();
}


// SHOW FINAL RESULTS
function showResults() {
    const finalWPM = Number(wpm.textContent);
    const finalAccuracy = accuracy.textContent;
    const finalMistakes = mistakes.textContent;

    finalResults.textContent =
        `WPM: ${finalWPM} | Accuracy: ${finalAccuracy} | Mistakes: ${finalMistakes}`;

    resultSection.style.display = "block";

    loadingStatus.textContent = "Test completed!";
}


// RESTART TEST
async function restartTest() {
    clearInterval(timerInterval);

    initializeUI();

    await initializePassage();
}


// DARK / LIGHT THEME
function toggleTheme() {
    
    currentTheme = currentTheme === "light" ? "dark" : "light";
    document.body.classList.toggle(
        "dark-theme",
        currentTheme === "dark"
    );

    themeIcon.textContent = currentTheme === "dark" ? "☀️" : "🌙";

    themeText.textContent = currentTheme === "dark" ? "Light Mode" : "Dark Mode";
}


// EVENT LISTENERS
typingInput.addEventListener("input", handleTyping);

restartBtn.addEventListener("click", restartTest);

playAgainBtn.addEventListener("click", restartTest);

themeToggle.addEventListener("click", toggleTheme);


// APPLICATION START
async function init() {
    initializeUI();
    await initializePassage();
}

init();
