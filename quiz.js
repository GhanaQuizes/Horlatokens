let current = 0;
let timer = null;
let timeLeft = 10;
let answered = false;
let score = 0;

// Keep your existing questions array above this code.
const questions = [
  {
    question: "What is the capital city of Ghana?",
    options: ["Kumasi", "Accra", "Tamale", "Ho"],
    answer: "Accra"
  },
  {
    question: "Who was Ghana's first President?",
    options: ["J. J. Rawlings", "John Kufuor", "Kwame Nkrumah", "Edward Akufo-Addo"],
    answer: "Kwame Nkrumah"
  },
  {
    question: "When did Ghana gain independence?",
    options: ["1956", "1957", "1960", "1966"],
    answer: "1957"
  },
  {
    question: "What is the currency of Ghana?",
    options: ["Naira", "Cedi", "Dollar", "Rand"],
    answer: "Cedi"
  },
  {
    question: "What is Ghana's national language?",
    options: ["Twi", "Ewe", "English", "Ga"],
    answer: "English"
  },
  {
    question: "Which ocean borders Ghana?",
    options: ["Indian Ocean", "Atlantic Ocean", "Pacific Ocean", "Arctic Ocean"],
    answer: "Atlantic Ocean"
  },
  {
    question: "What is the largest city in Ghana?",
    options: ["Ho", "Accra", "Cape Coast", "Sunyani"],
    answer: "Accra"
  },
  {
    question: "Which region is Ho located in?",
    options: ["Ashanti", "Volta", "Central", "Eastern"],
    answer: "Volta"
  },
  {
    question: "What is the name of Ghana's national football team?",
    options: ["Eagles", "Black Stars", "Lions", "Warriors"],
    answer: "Black Stars"
  },
  {
    question: "Which lake is famous for being one of the world's largest artificial lakes?",
    options: ["Lake Bosomtwe", "Lake Volta", "Lake Victoria", "Lake Chad"],
    answer: "Lake Volta"
  },
  {
    question: "What is the national capital of the United Kingdom?",
    options: ["Manchester", "London", "Birmingham", "Liverpool"],
    answer: "London"
  },
  {
    question: "How many days are in a leap year?",
    options: ["364", "365", "366", "367"],
    answer: "366"
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Mercury"],
    answer: "Mars"
  },
  {
    question: "Which organ pumps blood around the human body?",
    options: ["Lungs", "Brain", "Heart", "Kidney"],
    answer: "Heart"
  },
  {
    question: "What gas do plants absorb from the atmosphere?",
    options: ["Oxygen", "Carbon dioxide", "Hydrogen", "Nitrogen"],
    answer: "Carbon dioxide"
  },
  {
    question: "What is 12 × 8?",
    options: ["86", "92", "96", "108"],
    answer: "96"
  },
  {
    question: "What is the square root of 81?",
    options: ["7", "8", "9", "10"],
    answer: "9"
  },
  {
    question: "Which computer component is often called the brain of the computer?",
    options: ["Monitor", "CPU", "Keyboard", "Mouse"],
    answer: "CPU"
  },
  {
    question: "What does WWW stand for?",
    options: ["World Wide Web", "World Web Window", "Wide World Wire", "Web World Work"],
    answer: "World Wide Web"
  },
  {
    question: "Which language is commonly used for web page structure?",
    options: ["Python", "HTML", "C++", "Java"],
    answer: "HTML"
  },
  {
    question: "How many continents are there?",
    options: ["5", "6", "7", "8"],
    answer: "7"
  },
  {
    question: "Which country is famous for the Eiffel Tower?",
    options: ["Italy", "France", "Germany", "Spain"],
    answer: "France"
  },
  {
    question: "What is the largest land animal?",
    options: ["Lion", "Giraffe", "African elephant", "Rhinoceros"],
    answer: "African elephant"
  },
  {
    question: "Which instrument is used to measure temperature?",
    options: ["Barometer", "Thermometer", "Speedometer", "Compass"],
    answer: "Thermometer"
  },
  {
    question: "What is the process by which plants make food?",
    options: ["Respiration", "Photosynthesis", "Digestion", "Evaporation"],
    answer: "Photosynthesis"
  },
  {
    question: "Which Ghanaian festival is celebrated by the people of the Ga community?",
    options: ["Homowo", "Hogbetsotso", "Aboakyir", "Odwira"],
    answer: "Homowo"
  },
  {
    question: "What is the highest court in Ghana?",
    options: ["High Court", "Circuit Court", "Supreme Court", "District Court"],
    answer: "Supreme Court"
  },
  {
    question: "Which Ghanaian city is famous for Cape Coast Castle?",
    options: ["Koforidua", "Cape Coast", "Bolgatanga", "Wa"],
    answer: "Cape Coast"
  },
  {
    question: "What does AI stand for?",
    options: ["Automated Internet", "Artificial Intelligence", "Advanced Information", "Automatic Interface"],
    answer: "Artificial Intelligence"
  },
  {
    question: "Which device is used to connect a computer to a network wirelessly?",
    options: ["Printer", "Wi-Fi adapter", "Scanner", "Projector"],
    answer: "Wi-Fi adapter"
  }
];
// ========================================
// SHUFFLE QUESTIONS
// ========================================

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }

    return array;
}

const quizQuestions = shuffleArray([...questions]);

// ========================================
// ELEMENTS
// ========================================

const questionElement = document.getElementById("question");
const optionsElement = document.getElementById("options");
const timerElement = document.getElementById("timer");
const balanceElement = document.getElementById("balance");

// Use the existing balance display for educational points.
if (balanceElement) {
    balanceElement.textContent = "Points: 0";
}

// Feedback area
const feedbackElement = document.createElement("p");
feedbackElement.id = "quizFeedback";
feedbackElement.style.marginTop = "18px";
feedbackElement.style.fontWeight = "bold";

if (optionsElement) {
    optionsElement.after(feedbackElement);
}

// ========================================
// UPDATE SCORE
// ========================================

function updateScore() {
    if (balanceElement) {
        balanceElement.textContent = "Points: " + score;
    }
}

// ========================================
// TIMER
// ========================================

function startTimer() {

    clearInterval(timer);

    timeLeft = 10;
    answered = false;

    timerElement.textContent = "Time left: 10s";

    timer = setInterval(() => {

        timeLeft--;

        timerElement.textContent =
            "Time left: " + timeLeft + "s";

        if (timeLeft <= 0) {

            clearInterval(timer);

            if (!answered) {

                answered = true;

                feedbackElement.textContent =
                    "⏰ Time is up!";

                feedbackElement.style.color = "#fbbf24";

                disableOptions();

                current++;

                setTimeout(loadQuestion, 1000);
            }
        }

    }, 1000);
}

// ========================================
// DISABLE ANSWER BUTTONS
// ========================================

function disableOptions() {

    const buttons = optionsElement.querySelectorAll("button");

    buttons.forEach(button => {
        button.disabled = true;
        button.style.opacity = "0.6";
        button.style.cursor = "not-allowed";
    });
}

// ========================================
// LOAD QUESTION
// ========================================

function loadQuestion() {

    clearInterval(timer);

    if (current >= quizQuestions.length) {

        timerElement.textContent = "Quiz completed!";

        questionElement.textContent =
            "🎉 Congratulations! You completed the quiz.";

        optionsElement.replaceChildren();

        feedbackElement.textContent =
            "Your final score: " + score +
            " out of " + quizQuestions.length;

        feedbackElement.style.color = "#4ade80";

        const restartButton = document.createElement("button");

        restartButton.textContent = "Play Again";

        restartButton.onclick = restartQuiz;

        optionsElement.appendChild(restartButton);

        return;
    }

    const q = quizQuestions[current];

    questionElement.textContent =
        (current + 1) + ". " + q.question;

    optionsElement.replaceChildren();

    feedbackElement.textContent = "";

    const shuffledOptions = shuffleArray([...q.options]);

    shuffledOptions.forEach(option => {

        const button = document.createElement("button");

        button.textContent = option;

        button.type = "button";

        button.addEventListener("click", () => {
            checkAnswer(option);
        });

        optionsElement.appendChild(button);

    });

    startTimer();
}

// ========================================
// CHECK ANSWER
// ========================================

function checkAnswer(selectedAnswer) {

    if (answered) return;

    answered = true;

    clearInterval(timer);

    const q = quizQuestions[current];

    if (selectedAnswer === q.answer) {

        score++;

        updateScore();

        feedbackElement.textContent =
            "✅ Correct answer! Well done.";

        feedbackElement.style.color = "#4ade80";

    } else {

        feedbackElement.textContent =
            "❌ Incorrect. Correct answer: " + q.answer;

        feedbackElement.style.color = "#f87171";
    }

    disableOptions();

    current++;

    setTimeout(loadQuestion, 1400);
}

// ========================================
// RESTART QUIZ
// ========================================

function restartQuiz() {

    clearInterval(timer);

    current = 0;
    score = 0;
    answered = false;

    shuffleArray(quizQuestions);

    updateScore();

    loadQuestion();
}

// ========================================
// FIREBASE AUTHENTICATION
// ========================================

firebase.auth().onAuthStateChanged(user => {

    if (user) {

        loadQuestion();

    } else {

        clearInterval(timer);

        window.location.href = "login.html";
    }

});
