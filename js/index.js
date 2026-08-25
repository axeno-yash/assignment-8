export const quizManage = function () {
    const home = document.querySelector('#home-btn');
    const leaderboard = document.querySelector('#leaderboard-btn');

    const currentPage = window.location.pathname;

    if (currentPage.endsWith('index.html') || currentPage === '/') {
        home.classList.add('navbar__btn--active');
        leaderboard.classList.remove('navbar__btn--active');
    } else if (currentPage.endsWith('leaderboard.html')) {
        home.classList.remove('navbar__btn--active');
        leaderboard.classList.add('navbar__btn--active');
    }

    const categoryIDs = [21, 9, 11, 23];
    const markDone = [0,0,0,0,0];

    let selectedCategoryId;
    let questions = [];
    let currentQuestion = 0;
    let latestCategory;
    let score = 0;

    const categories = document.querySelectorAll(".category__btn");
    const startQuizBtn = document.querySelector("#category__start-quiz-btn");
    const quizDiv = document.querySelector(".quiz");
    const categoryDiv = document.querySelector(".category");

    const text = document.querySelector(".quiz__question-text");
    const options = document.querySelectorAll(".quiz__option");
    const nextBtn = document.querySelector(".quiz__next");
    const prevBtn = document.querySelector(".quiz__prev");

    const nameInput = document.querySelector(".name__input");
    const saveToLeaderboard = document.querySelector(".name__save-btn");

    const scoreDiv = document.querySelector(".quick__score-span");
    const errorDiv = document.querySelector("#category__error");
    const quesNo = document.querySelector(".question-no")

    categories.forEach((category, index) => {

        category.addEventListener("click", async () => {

            categories.forEach(category => {
                category.classList.remove("active");
            });

            category.classList.add("active");

            latestCategory = category.textContent;
            selectedCategoryId = categoryIDs[index];

            startQuizBtn.disabled = true;
            errorDiv.textContent = "";
            errorDiv.classList.add("hidden");

            try {
                questions = await fetchCategory(selectedCategoryId);

                if (questions.length === 0) {
                    throw new Error("No questions available for this category.");
                }

                startQuizBtn.disabled = false;

            } catch (error) {
                questions = [];

                errorDiv.textContent =
                    "Unable to load questions. Please try again.";

                errorDiv.classList.remove("hidden");

                console.error(error);
            }
        });
    });

    async function fetchCategory(categoryId) {

        try {

            const res = await fetch(
                `https://opentdb.com/api.php?amount=5&category=${categoryId}&type=multiple`
            );

            if (!res.ok) {
                throw new Error("Failed to fetch questions.");
            }

            const data = await res.json();
            console.log(data);

            if (!data.results || data.results.length === 0) {
                throw new Error("Question list is empty.");
            }

            return data.results;

        } catch (error) {
            console.error("Fetch error:", error);
            throw error;
        }
    }

    if (startQuizBtn) {
        startQuizBtn.addEventListener("click", () => {

            if (!questions || questions.length === 0) {
                errorDiv.textContent = "Please select a category first.";
                errorDiv.classList.remove("hidden");
                return;
            }

            currentQuestion = 0;
            score = 0;

            scoreDiv.textContent = score;
            quesNo.textContent = currentQuestion + 1;

            quizDiv.classList.remove("hidden");
            categoryDiv.classList.add("hidden");

            showQuestion(currentQuestion);
        });
    }

    function showQuestion(index) {

        if (!questions || questions.length === 0) {
            return;
        }

        if (index < 0 || index >= questions.length) {
            return;
        }

        const question = questions[index];

        if (!question) {
            return;
        }

        const answers = [
            question.correct_answer,
            ...question.incorrect_answers
        ];

        answers.sort(() => Math.random() - 0.5);

        text.innerHTML = `<h3>${question.question}</h3>`;

        options.forEach((option, index) => {

            option.innerHTML = `<p>${answers[index]}</p>`;

            option.disabled = false;

            option.classList.remove("correct");
            option.classList.remove("wrong");
        });
    }

    options.forEach(option => {

        option.addEventListener("click", () => {

            if (!questions || questions.length === 0) {
                return;
            }

            if (currentQuestion === null) {
                return;
            }

            const question = questions[currentQuestion];

            if (!question) {
                return;
            }

            const selectedAnswer = option.textContent;
            const correctAnswer = question.correct_answer;

            options.forEach(option => {
                option.disabled = true;
            });

            if(!markDone[currentQuestion]){
                if (selectedAnswer === correctAnswer) {
    
                    option.classList.add("correct");
    
                    score += 10;
                    scoreDiv.textContent = score;
    
                } else {
    
                    option.classList.add("wrong");
    
                    options.forEach(option => {
    
                        if (option.textContent === correctAnswer) {
                            option.classList.add("correct");
                        }
    
                    });
                }
                markDone[currentQuestion] = 1;                
            } else {
                alert("Can't answer again.");
            }
        });
    });

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {

            if (!questions || questions.length === 0) {
                return;
            }

            currentQuestion++;
            quesNo.textContent = currentQuestion + 1;

            if (currentQuestion < questions.length) {

                showQuestion(currentQuestion);

            } else {

                const name = document.querySelector(".name");

                quizDiv.classList.add("hidden");
                name.classList.remove("hidden");

                currentQuestion = null;
            }
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {

            if (!questions || questions.length === 0) {
                return;
            }

            currentQuestion--;
            quesNo.textContent = currentQuestion + 1;

            if (currentQuestion >= 0) {

                showQuestion(currentQuestion);

            } else {

                const name = document.querySelector(".name");

                quizDiv.classList.add("hidden");
                name.classList.remove("hidden");

                currentQuestion = null;
            }
        });
    }

    if (saveToLeaderboard) {
        saveToLeaderboard.addEventListener("click", () => {

            const name = nameInput.value.trim();

            if (name === "") {
                nameInput.focus();
                return;
            }

            let leaderboard = [];

            try {
                leaderboard =
                    JSON.parse(localStorage.getItem("leaderboard")) || [];

                if (!Array.isArray(leaderboard)) {
                    leaderboard = [];
                }

            } catch (error) {
                console.error("Invalid leaderboard data:", error);
                leaderboard = [];
            }

            leaderboard.push({
                name: name,
                score: score,
                category: latestCategory,
                date: new Date().toISOString()
            });

            localStorage.setItem(
                "leaderboard",
                JSON.stringify(leaderboard)
            );

            nameInput.value = "";

            window.location.href = "leaderboard.html";
        });
    }
}