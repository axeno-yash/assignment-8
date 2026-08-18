const categoryIDs = [21, 9, 11, 23];

let selectedCategoryId;
let questions;
let currentQuestion = 0;
let latestCategory;

const categories = document.querySelectorAll(".category__btn");
const startQuizBtn = document.querySelector("#category__start-quiz-btn");
const quizDiv = document.querySelector(".quiz");

categories.forEach((category, index) => {
    category.addEventListener("click", async () => {

        categories.forEach(category => {
            category.classList.remove("active");
        });
        latestCategory = category.textContent;
        category.classList.add("active");
        selectedCategoryId = categoryIDs[index];
        questions = await fetchCategory(selectedCategoryId);
        startQuizBtn.disabled = false;
    });
});

async function fetchCategory(categoryId) {
    const res = await fetch(
        `https://opentdb.com/api.php?amount=5&category=${categoryId}&type=multiple`
    );
    const data = await res.json();
    return data.results;
}

startQuizBtn.addEventListener("click", () => {
    if (!questions) return;
    const categoryDiv = document.querySelector(".category");

    quizDiv.classList.remove("hidden");
    categoryDiv.classList.add("hidden");

    showQuestion(currentQuestion);

});

const text = document.querySelector(".quiz__question-text");
const options = document.querySelectorAll(".quiz__option");
const nextBtn = document.querySelector(".quiz__next");
const questionNo = document.querySelector(".quick__score-span");


function showQuestion(index) {
    const question = questions[index];
    const answers = [
        question.correct_answer,
        ...question.incorrect_answers
    ];

    text.innerHTML = `<h3>${question.question}</h3>`;

    options.forEach((option, index) => {
        option.innerHTML = `<p>${answers[index]}</p>`;
    });
}

nextBtn.addEventListener("click", () => {
    options.forEach(option => {
        option.disabled = false;
        option.classList.remove("correct");
        option.classList.remove("wrong");
    });
    currentQuestion++;
    if (currentQuestion < 5) {
        showQuestion(currentQuestion);
    } else {
        currentQuestion = null;
        const name = document.querySelector(".name");
        name.classList.remove("hidden");
        quizDiv.classList.add("hidden");
    }
})

const nameInput = document.querySelector(".name__input");
const saveToLeaderboard = document.querySelector(".name__save-btn");
let score = 0;

saveToLeaderboard.addEventListener("click", () => {
    localStorage.setItem("name", JSON.stringify({
        name: nameInput.value,
        score: score,
        category: latestCategory,
        date: new Date().toISOString()
    }));
    nameInput.value = "";
})


options.forEach(option => {
    option.addEventListener("click", () => {
        const selectedAnswer = option.textContent;
        const correctAnswer = questions[currentQuestion].correct_answer;
        console.log(correctAnswer, "Correct Answer");
        
        const scoreDiv = document.querySelector(".quick__score-span");

        options.forEach(option => {
            option.disabled = true;
        });

        if (selectedAnswer === correctAnswer) {
            option.classList.add("correct");
            score += 10;
            scoreDiv.textContent = score;
        } else {
            options.forEach(option => {
                if(option.textContent === correctAnswer){
                    option.classList.add("correct");
                }
            });
            option.classList.add("wrong");
        }

        console.log("Score:", score);
    });
});