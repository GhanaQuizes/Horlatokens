"use strict";

// ========================================
// QUIZLEARN - secure client
// Scoring happens on the server (Cloud Functions).
// This file only shows questions and sends answers.
// ========================================

let roundId = null;
let roundQuestions = [];
let current = 0;
let timer = null;
let timeLeft = 10;
let secondsPerQuestion = 10;
let answered = false;
let completed = false;
let correctSoFar = 0;
let busy = false;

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
if (optionsElement) optionsElement.after(feedbackElement);

const fns = firebase.app().functions();
const startRoundFn = fns.httpsCallable("startRound");
const submitAnswerFn = fns.httpsCallable("submitAnswer");
const finishRoundFn = fns.httpsCallable("finishRound");

// ---------- helpers ----------

function setFeedback(text, color) {
  feedbackElement.textContent = text;
  feedbackElement.style.color = color || "";
}

function disableOptions() {
  if (!optionsElement) return;
  optionsElement.querySelectorAll("button").forEach((b) => {
    b.disabled = true;
    b.style.opacity = "0.65";
    b.style.cursor = "not-allowed";
  });
}

function updateProgress() {
  const progress = document.getElementById("quizProgress");
  if (progress) {
    const shown = Math.min(current + 1, roundQuestions.length);
    progress.textContent = "Question " + shown + " of " + roundQuestions.length;
  }
}

async function showTotalPoints() {
  const user = firebase.auth().currentUser;
  if (!user || !balanceElement) return;
  try {
    const snap = await db.collection("users").doc(user.uid).get();
    balanceElement.textContent = "Points: " + (snap.exists ? Number(snap.data().points || 0) : 0);
  } catch (e) {
    balanceElement.textContent = "Points: -";
  }
}

// ---------- round flow ----------

async function startQuiz() {
  if (busy) return;
  busy = true;
  completed = false;
  current = 0;
  correctSoFar = 0;
  setFeedback("Loading your round...", "#94a3b8");
  optionsElement.replaceChildren();

  try {
    const res = await startRoundFn();
    roundId = res.data.roundId;
    roundQuestions = res.data.questions;
    secondsPerQuestion = res.data.seconds || 10;
    setFeedback("", "");
    showTotalPoints();
    loadLeaderboard();
    loadQuestion();
  } catch (err) {
    questionElement.textContent = "Could not start a round.";
    timerElement.textContent = "";
    setFeedback(err.message || "Please try again.", "#fca5a5");
    const again = document.createElement("button");
    again.type = "button";
    again.textContent = "Try again";
    again.addEventListener("click", startQuiz);
    optionsElement.replaceChildren(again);
  } finally {
    busy = false;
  }
}

function startTimer() {
  clearInterval(timer);
  timeLeft = secondsPerQuestion;
  answered = false;
  timerElement.textContent = "Time left: " + timeLeft + "s";

  timer = setInterval(() => {
    timeLeft--;
    timerElement.textContent = "Time left: " + Math.max(timeLeft, 0) + "s";
    if (timeLeft <= 0) {
      clearInterval(timer);
      if (!answered) submitChoice(null);
    }
  }, 1000);
}

function loadQuestion() {
  clearInterval(timer);

  if (current >= roundQuestions.length) {
    finishQuiz();
    return;
  }

  const q = roundQuestions[current];
  questionElement.textContent = q.question;
  optionsElement.replaceChildren();
  setFeedback("", "");

  q.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => submitChoice(option));
    optionsElement.appendChild(button);
  });

  updateProgress();
  startTimer();
}

async function submitChoice(choice) {
  if (answered || completed) return;
  answered = true;
  clearInterval(timer);
  disableOptions();

  const q = roundQuestions[current];

  try {
    const res = await submitAnswerFn({ roundId, qid: q.id, choice });
    if (res.data.correct) {
      correctSoFar++;
      setFeedback("Correct!", "#4ade80");
    } else if (res.data.timedOut || choice === null) {
      setFeedback("Time is up! Answer: " + res.data.correctAnswer, "#fbbf24");
    } else {
      setFeedback("Not quite. Answer: " + res.data.correctAnswer, "#f87171");
    }
  } catch (err) {
    setFeedback(err.message || "Could not check that answer.", "#fca5a5");
  }

  current++;
  setTimeout(loadQuestion, 1300);
}

async function finishQuiz() {
  if (completed) return;
  completed = true;
  clearInterval(timer);
  timerElement.textContent = "Completed";
  questionElement.textContent = "Round complete!";
  optionsElement.replaceChildren();

  const message = document.createElement("p");
  message.style.marginBottom = "15px";
  optionsElement.appendChild(message);

  try {
    const res = await finishRoundFn({ roundId });
    const r = res.data;
    message.textContent =
      "You got " + r.correctCount + " of " + r.roundSize + " correct. " +
      (r.earned > 0
        ? "You earned " + r.earned + " points!"
        : "Get " + r.passMark + " or more correct to earn points.");
    message.style.color = r.earned > 0 ? "#4ade80" : "#fbbf24";
    if (balanceElement) balanceElement.textContent = "Points: " + r.total;
  } catch (err) {
    message.textContent = err.message || "Could not save your result.";
    message.style.color = "#fca5a5";
  }

  const restartButton = document.createElement("button");
  restartButton.type = "button";
  restartButton.textContent = "Start Another Round";
  restartButton.addEventListener("click", startQuiz);
  optionsElement.appendChild(restartButton);

  setFeedback("Keep learning and improving!", "");
  await loadLeaderboard();
}

// ---------- auth ----------

if (typeof firebase !== "undefined" && firebase.auth) {
  firebase.auth().onAuthStateChanged((user) => {
    if (user) {
      startQuiz();
    } else {
      clearInterval(timer);
      window.location.href = "login.html";
    }
  });
} else {
  questionElement.textContent = "Unable to connect to the login service. Please refresh.";
}

// ---------- leaderboard (rank bug fixed) ----------

async function loadLeaderboard() {
  if (!leaderboardElement) return;
  if (typeof db === "undefined" || !db) {
    leaderboardElement.textContent = "Leaderboard connection unavailable.";
    return;
  }

  leaderboardElement.textContent = "Loading leaderboard...";

  try {
    const snapshot = await db.collection("leaderboard").orderBy("points", "desc").limit(10).get();
    leaderboardElement.replaceChildren();

    if (snapshot.empty) {
      leaderboardElement.textContent = "No learners on the leaderboard yet.";
      return;
    }

    const me = firebase.auth().currentUser;
    let rankNumber = 0;

    snapshot.forEach((doc) => {
      rankNumber++;
      const data = doc.data();

      const item = document.createElement("div");
      item.className = "leaderboard-item";
      if (me && me.uid === doc.id) item.classList.add("my-rank");

      const left = document.createElement("div");
      left.className = "leaderboard-user";

      const rank = document.createElement("span");
      rank.className = "leaderboard-rank";
      rank.textContent = "#" + rankNumber;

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
    leaderboardElement.textContent = "Unable to load leaderboard. Please try again.";
  }
}
