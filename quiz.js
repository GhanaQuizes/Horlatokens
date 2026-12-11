
"use strict";

// ========================================
// QUIZLEARN CONFIGURATION
// ========================================

let current = 0;
let timer = null;
let timeLeft = 10;
let answered = false;
let score = 0;
let completed = false;
let quizQuestions = [];

const QUESTIONS_PER_ROUND = 10;
const POINTS_PER_CORRECT_ANSWER = 10;

const questions = [
  { question: "What is the capital city of Ghana?", options: ["Kumasi", "Accra", "Tamale", "Ho"], answer: "Accra" },
  { question: "Who was Ghana's first President?", options: ["J. J. Rawlings", "John Kufuor", "Kwame Nkrumah", "Edward Akufo-Addo"], answer: "Kwame Nkrumah" },
  { question: "When did Ghana gain independence?", options: ["1956", "1957", "1960", "1966"], answer: "1957" },
  { question: "What is the currency of Ghana?", options: ["Naira", "Cedi", "Dollar", "Rand"], answer: "Cedi" },
  { question: "What is Ghana's official language?", options: ["Twi", "Ewe", "English", "Ga"], answer: "English" },
  { question: "Which ocean borders Ghana?", options: ["Indian Ocean", "Atlantic Ocean", "Pacific Ocean", "Arctic Ocean"], answer: "Atlantic Ocean" },
  { question: "Which region is Ho located in?", options: ["Ashanti", "Volta", "Central", "Eastern"], answer: "Volta" },
  { question: "What is Ghana's national football team called?", options: ["Eagles", "Black Stars", "Lions", "Warriors"], answer: "Black Stars" },
  { question: "Which lake is famous as one of the world's largest artificial lakes?", options: ["Lake Bosomtwe", "Lake Volta", "Lake Victoria", "Lake Chad"], answer: "Lake Volta" },
  { question: "How many days are in a leap year?", options: ["364", "365", "366", "367"], answer: "366" },
  { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Mercury"], answer: "Mars" },
  { question: "Which organ pumps blood around the human body?", options: ["Lungs", "Brain", "Heart", "Kidney"], answer: "Heart" },
  { question: "What gas do plants absorb from the atmosphere?", options: ["Oxygen", "Carbon dioxide", "Hydrogen", "Nitrogen"], answer: "Carbon dioxide" },
  { question: "What is 12 × 8?", options: ["86", "92", "96", "108"], answer: "96" },
  { question: "What is the square root of 81?", options: ["7", "8", "9", "10"], answer: "9" },
  { question: "Which computer component is often called the brain of the computer?", options: ["Monitor", "CPU", "Keyboard", "Mouse"], answer: "CPU" },
  { question: "What does WWW stand for?", options: ["World Wide Web", "World Web Window", "Wide World Wire", "Web World Work"], answer: "World Wide Web" },
  { question: "Which language is commonly used for web page structure?", options: ["Python", "HTML", "C++", "Java"], answer: "HTML" },
  { question: "How many continents are there?", options: ["5", "6", "7", "8"], answer: "7" },
  { question: "Which country is famous for the Eiffel Tower?", options: ["Italy", "France", "Germany", "Spain"], answer: "France" },
  { question: "What is the largest land animal?", options: ["Lion", "Giraffe", "African elephant", "Rhinoceros"], answer: "African elephant" },
  { question: "Which instrument measures temperature?", options: ["Barometer", "Thermometer", "Speedometer", "Compass"], answer: "Thermometer" },
  { question: "What is the process by which plants make food?", options: ["Respiration", "Photosynthesis", "Digestion", "Evaporation"], answer: "Photosynthesis" },
  { question: "Which festival is celebrated by the Ga community?", options: ["Homowo", "Hogbetsotso", "Aboakyir", "Odwira"], answer: "Homowo" },
  { question: "What is the highest court in Ghana?", options: ["High Court", "Circuit Court", "Supreme Court", "District Court"], answer: "Supreme Court" },
  { question: "Which Ghanaian city is famous for Cape Coast Castle?", options: ["Koforidua", "Cape Coast", "Bolgatanga", "Wa"], answer: "Cape Coast" },
  { question: "What does AI stand for?", options: ["Automated Internet", "Artificial Intelligence", "Advanced Information", "Automatic Interface"], answer: "Artificial Intelligence" },
  { question: "Which device connects a computer to a network wirelessly?", options: ["Printer", "Wi-Fi adapter", "Scanner", "Projector"], answer: "Wi-Fi adapter" },
  { question: "What is the capital of the United Kingdom?", options: ["Manchester", "London", "Birmingham", "Liverpool"], answer: "London" },
  { question: "Which planet is the largest in our solar system?", options: ["Earth", "Mars", "Jupiter", "Venus"], answer: "Jupiter" }
];

// ========================================
// HTML ELEMENTS
// ========================================

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");
const timerElement = document.getElementById("timer");
const balanceElement = document.getElementById("balance");
const leaderboardElement = document.getElementById("leaderboard");

const feedbackElement = document.createElement("p");
feedbackElement.id = "quizFeedback";
feedbackElement.style.marginTop = "18px";
feedbackElement.style.fontWeight = "bold";
feedbackElement.setAttribute("aria-live", "polite");

if (optionsElement) {
  optionsElement.after(feedbackElement);
}

// ========================================
// SHUFFLE QUESTIONS
// ========================================

function shuffleArray(array) {
  const copy = [...array];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

// ========================================
// SCORE AND PROGRESS
// ========================================

function updateScore() {
  if (balanceElement) {
    balanceElement.textContent = "Points: " + score;
  }

  const progress = document.getElementById("quizProgress");

  if (progress) {
    const displayed = Math.min(current + 1, QUESTIONS_PER_ROUND);
    progress.textContent =
      "Question " + displayed + " of " + QUESTIONS_PER_ROUND;
  }
}

// ========================================
// DISABLE ANSWERS
// ========================================

function disableOptions() {
  if (!optionsElement) return;

  optionsElement.querySelectorAll("button").forEach(button => {
    button.disabled = true;
    button.style.opacity = "0.65";
    button.style.cursor = "not-allowed";
  });
}

// ========================================
// QUESTION TIMER
// ========================================

function startTimer() {
  clearInterval(timer);

  timeLeft = 10;
  answered = false;

  if (timerElement) {
    timerElement.textContent = "Time left: 10s";
  }

  timer = setInterval(() => {
    timeLeft--;

    if (timerElement) {
      timerElement.textContent = "Time left: " + timeLeft + "s";
    }

    if (timeLeft <= 0) {
      clearInterval(timer);

      if (!answered) {
        answered = true;

        feedbackElement.textContent = "Time is up!";
        feedbackElement.style.color = "#fbbf24";

        disableOptions();

        current++;

        setTimeout(loadQuestion, 1200);
      }
    }
  }, 1000);
}

// ========================================
// LOAD QUESTION
// ========================================

function loadQuestion() {
  clearInterval(timer);

  if (!questionElement || !optionsElement || !timerElement) {
    console.error("Quiz HTML elements are missing.");
    return;
  }

  if (current >= quizQuestions.length) {
    finishQuiz();
    return;
  }

  const q = quizQuestions[current];

  questionElement.textContent = q.question;
  optionsElement.replaceChildren();
  feedbackElement.textContent = "";

  const shuffledOptions = shuffleArray(q.options);

  shuffledOptions.forEach(option => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = option;

    button.addEventListener("click", () => {
      checkAnswer(option);
    });

    optionsElement.appendChild(button);
  });

  updateScore();
  startTimer();
}

// ========================================
// CHECK ANSWER
// ========================================

function checkAnswer(selectedAnswer) {
  if (answered || completed) return;

  answered = true;
  clearInterval(timer);

  const q = quizQuestions[current];

  if (selectedAnswer === q.answer) {
    score += POINTS_PER_CORRECT_ANSWER;

    feedbackElement.textContent =
      "Correct! +" + POINTS_PER_CORRECT_ANSWER + " learning points.";

    feedbackElement.style.color = "#4ade80";
  } else {
    feedbackElement.textContent =
      "Not quite. Correct answer: " + q.answer;

    feedbackElement.style.color = "#f87171";
  }

  disableOptions();
  updateScore();

  current++;

  setTimeout(loadQuestion, 1300);
}

// ========================================
// COMPLETE QUIZ
// ========================================

async function finishQuiz() {
  if (completed) return;

  completed = true;
  clearInterval(timer);

  if (timerElement) {
    timerElement.textContent = "Completed";
  }

  if (questionElement) {
    questionElement.textContent =
      "Congratulations! You completed this round.";
  }

  if (optionsElement) {
    optionsElement.replaceChildren();

    const message = document.createElement("p");

    message.textContent =
      "Your score: " + score + " points out of " +
      (QUESTIONS_PER_ROUND * POINTS_PER_CORRECT_ANSWER) + ".";

    message.style.color = "#4ade80";
    message.style.marginBottom = "15px";

    optionsElement.appendChild(message);

    const restartButton = document.createElement("button");

    restartButton.type = "button";
    restartButton.textContent = "Start Another Round";
    restartButton.addEventListener("click", restartQuiz);

    optionsElement.appendChild(restartButton);
  }

  feedbackElement.textContent = "Keep learning and improving!";

  await saveBestScore();
  await loadLeaderboard();
}

// ========================================
// RESTART QUIZ
// ========================================

function restartQuiz() {
  clearInterval(timer);

  current = 0;
  score = 0;
  answered = false;
  completed = false;

  quizQuestions = shuffleArray(questions).slice(0, QUESTIONS_PER_ROUND);

  updateScore();
  loadQuestion();
}

// ========================================
// START QUIZ
// ========================================

function startQuiz() {
  quizQuestions = shuffleArray(questions).slice(0, QUESTIONS_PER_ROUND);

  current = 0;
  score = 0;
  answered = false;
  completed = false;

  updateScore();
  loadQuestion();
  loadLeaderboard();
}

// ========================================
// FIREBASE AUTHENTICATION
// ========================================

if (typeof firebase !== "undefined" && firebase.auth) {
  firebase.auth().onAuthStateChanged(user => {
    if (user) {
      startQuiz();
    } else {
      clearInterval(timer);
      window.location.href = "login.html";
    }
  });
} else {
  console.error("Firebase authentication is not available.");

  if (questionElement) {
    questionElement.textContent =
      "Unable to connect to the login service. Please refresh.";
  }
}

// ========================================
// SAVE BEST SCORE
// ========================================

async function saveBestScore() {
  const user = firebase.auth().currentUser;

  if (!user || typeof db === "undefined" || !db) {
    console.error("Firebase or user session unavailable.");
    return;
  }

  const userId = user.uid;

  const username =
    user.displayName ||
    "Learner " + userId.substring(0, 5);

  const userRef = db.collection("leaderboard").doc(userId);

  try {
    await db.runTransaction(async transaction => {
      const snapshot = await transaction.get(userRef);

      const oldPoints = snapshot.exists
        ? Number(snapshot.data().points || 0)
        : 0;

      if (!snapshot.exists || score > oldPoints) {
        transaction.set(userRef, {
          name: username.substring(0, 30),
          points: score,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      }
    });

    console.log("Best score saved.");

  } catch (error) {
    console.error("Could not save best score:", error);
  }
}

// ========================================
// LOAD TOP 10 LEARNERS
// ========================================

async function loadLeaderboard() {
  if (!leaderboardElement) return;

  if (typeof db === "undefined" || !db) {
    leaderboardElement.textContent =
      "Leaderboard connection unavailable.";
    return;
  }

  leaderboardElement.textContent = "Loading leaderboard...";

  try {
    const snapshot = await db
      .collection("leaderboard")
      .orderBy("points", "desc")
      .limit(10)
      .get();

    leaderboardElement.replaceChildren();

    if (snapshot.empty) {
      leaderboardElement.textContent =
        "No learners on the leaderboard yet.";
      return;
    }

    const currentUser = firebase.auth().currentUser;

    snapshot.forEach((doc, index) => {
      const data = doc.data();

      const item = document.createElement("div");
      item.className = "leaderboard-item";

      if (currentUser && currentUser.uid === doc.id) {
        item.classList.add("my-rank");
      }

      const left = document.createElement("div");
      left.className = "leaderboard-user";

      const rank = document.createElement("span");
      rank.className = "leaderboard-rank";
      rank.textContent = "#" + (index + 1);

      const name = document.createElement("span");
      name.className = "leaderboard-name";
      name.textContent = data.name || "Learner";

      const points = document.createElement("span");
      points.className = "leaderboard-points";
      points.textContent = Number(data.points || 0) + " pts";

      left.append(rank, name);
      item.append(left, points);

      leaderboardElement.appendChild(item);
    });

  } catch (error) {
    console.error("Leaderboard loading error:", error);

    leaderboardElement.textContent =
      "Unable to load leaderboard. Please try again.";
  }
}
