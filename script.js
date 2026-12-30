/*THEME*/

const themeButton = document.getElementById("themeButton");

// Check theme yang disimpan
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeButton.textContent = "Change Theme";
}

// Tukar theme apabila button ditekan
themeButton.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeButton.textContent = "Change Theme";
        localStorage.setItem("theme", "dark");
    } else {
        themeButton.textContent = "Change Theme";
        localStorage.setItem("theme", "light");
    }

});

/* MINI DIGITAL CLOCK - INTERNET TIME */

let internetTime = null;
let syncPerformance = null;

async function syncInternetTime() {

    try {

        const response = await fetch(
            "https://timeapi.io/api/Time/current/zone?timeZone=Asia%2FKuala_Lumpur",
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("Time API unavailable");
        }

        const data = await response.json();

        const match = data.dateTime.match(
            /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/
        );

        if (!match) {
            throw new Error("Invalid time data");
        }

        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);
        const hour = Number(match[4]);
        const minute = Number(match[5]);
        const second = Number(match[6]);

        // Convert Malaysia time to UTC timestamp
        internetTime = Date.UTC(
            year, month - 1, day,
            hour, minute, second
        ) - (8 * 60 * 60 * 1000);

        syncPerformance = performance.now();

        updateClock();

        console.log("Malaysia time synced successfully!");

    } catch (error) {

        console.log("Internet time unavailable:", error);

    }
}

function updateClock() {

    let now;

    if (internetTime !== null) {

        now = new Date(
            internetTime +
            (performance.now() - syncPerformance)
        );

    } else {

        now = new Date();

    }

    const time = now.toLocaleTimeString("en-MY", {
        timeZone: "Asia/Kuala_Lumpur",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    const date = now.toLocaleDateString("en-MY", {
        timeZone: "Asia/Kuala_Lumpur",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const clockTime = document.getElementById("clockTime");
    const clockDate = document.getElementById("clockDate");

    if (clockTime && clockDate) {
        clockTime.textContent = time;
        clockDate.textContent = date;
    }
}

// Start clock
updateClock();
syncInternetTime();

// Update every second
setInterval(updateClock, 1000);

// Resync with internet every 1 minute
setInterval(syncInternetTime, 60000);

/* DRAGGABLE MINI CLOCK */

const miniClock = document.querySelector(".mini-clock");

if (miniClock) {

    let isDragging = false;
    let hasMoved = false;
    let offsetX = 0;
    let offsetY = 0;
    let startX = 0;
    let startY = 0;

    miniClock.addEventListener("pointerdown", function(e) {

        isDragging = true;
        hasMoved = false;

        const rect = miniClock.getBoundingClientRect();

        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;

        startX = e.clientX;
        startY = e.clientY;

        miniClock.setPointerCapture(e.pointerId);
    });

    miniClock.addEventListener("pointermove", function(e) {

        if (!isDragging) return;

        if (
            Math.abs(e.clientX - startX) > 5 ||
            Math.abs(e.clientY - startY) > 5
        ) {
            hasMoved = true;
        }

        if (!hasMoved) return;

        const x = Math.max(0, Math.min(
            e.clientX - offsetX,
            window.innerWidth - miniClock.offsetWidth
        ));

        const y = Math.max(0, Math.min(
            e.clientY - offsetY,
            window.innerHeight - miniClock.offsetHeight
        ));

        miniClock.style.position = "fixed";
        miniClock.style.right = "auto";
        miniClock.style.bottom = "auto";
        miniClock.style.left = x + "px";
        miniClock.style.top = y + "px";
    });

    miniClock.addEventListener("pointerup", function() {

        if (isDragging && !hasMoved) {
            miniClock.classList.toggle("clock-small");
        }

        isDragging = false;
    });

    miniClock.addEventListener("pointercancel", function() {
        isDragging = false;
    });

}

// Guess the Number Game
const guessInput = document.getElementById("guessInput");

if (guessInput) {

    const checkButton = document.getElementById("checkButton");
    const historyList = document.getElementById("historyList");
    const gameMessage = document.getElementById("gameMessage");

    const popup = document.getElementById("gamePopup");
    const popupIcon = document.getElementById("popupIcon");
    const popupTitle = document.getElementById("popupTitle");
    const popupText = document.getElementById("popupText");

    let secretNumber = Math.floor(Math.random() * 100) + 1;
    let attempts = 0;
    let popupTimer;

    // Show custom popup
    function showPopup(icon, title, message) {

        clearTimeout(popupTimer);

        popupIcon.textContent = icon;
        popupTitle.textContent = title;
        popupText.textContent = message;

        popup.classList.remove("show");

        // Restart animation
        void popup.offsetWidth;

        popup.classList.add("show");

        // Hide popup automatically
        popupTimer = setTimeout(function() {
            popup.classList.remove("show");
        }, 1500);
    }

    // Check answer
    function checkAnswer() {

        let guess = Number(guessInput.value);

        if (guessInput.value === "" ||
            !Number.isInteger(guess) ||
            guess < 1 || guess > 100) {

            showPopup("!", "Invalid Number",
                      "Enter a number from 1 to 100.");

            guessInput.focus();
            return;
        }

        attempts++;

        // Save previous guess
        const historyNumber = document.createElement("span");

        historyNumber.classList.add("history-number");
        historyNumber.textContent = guess;

        historyList.appendChild(historyNumber);

        if (guess < secretNumber) {

            showPopup("↑", "Too Low!",
                      "Try a higher number.");

            gameMessage.textContent = "Too low!";

        } else if (guess > secretNumber) {

            showPopup("↓", "Too High!",
                      "Try a lower number.");

            gameMessage.textContent = "Too high!";

        } else {

            showPopup("★", "Correct!",
                      "You guessed it in " + attempts + " attempts!");

            gameMessage.textContent = "Correct! New game started.";

            secretNumber = Math.floor(Math.random() * 100) + 1;
            attempts = 0;
            historyList.innerHTML = "";
        }

        guessInput.value = "";
        guessInput.focus();
    }

    // Click button
    checkButton.addEventListener("click", checkAnswer);

    // Press Enter
    guessInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();
            checkAnswer();
        }

    });
}


/* MEMORY MATCHING GAME */

const memoryBoard = document.getElementById("memoryBoard");

if (memoryBoard) {

    const memoryCards = document.querySelectorAll(".memory-card");
    const movesDisplay = document.getElementById("memoryMoves");
    const pairsDisplay = document.getElementById("memoryPairs");
    const timeDisplay = document.getElementById("memoryTime");
    const messageDisplay = document.getElementById("memoryMessage");
    const restartButton = document.getElementById("memoryRestart");

    const symbols = {
        flower: "🌷",
        bow: "🎀",
        heart: "💗",
        star: "⭐"
    };

    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let moves = 0;
    let pairs = 0;
    let seconds = 0;
    let timer = null;
    let started = false;

    function shuffleCards() {
        const values = Object.keys(symbols);
        const cards = [...values, ...values];

        cards.sort(() => Math.random() - 0.5);

        memoryCards.forEach((card, index) => {
            card.dataset.card = cards[index];
            card.textContent = "?";
            card.classList.remove("flipped", "matched");
            card.disabled = false;
        });
    }

    function startTimer() {
        if (started) return;

        started = true;

        timer = setInterval(() => {
            seconds++;

            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;

            timeDisplay.textContent =
                String(minutes).padStart(2, "0") + ":" +
                String(remainingSeconds).padStart(2, "0");

        }, 1000);
    }

    function flipCard() {
        if (lockBoard || this.classList.contains("matched") ||
            this === firstCard) {
            return;
        }

        startTimer();

        this.textContent = symbols[this.dataset.card];
        this.classList.add("flipped");

        if (!firstCard) {
            firstCard = this;
            return;
        }

        secondCard = this;
        moves++;
        movesDisplay.textContent = moves;

        checkMatch();
    }

    function checkMatch() {
        if (firstCard.dataset.card === secondCard.dataset.card) {

            firstCard.classList.add("matched");
            secondCard.classList.add("matched");

            firstCard.disabled = true;
            secondCard.disabled = true;

            pairs++;
            pairsDisplay.textContent = pairs + " / 4";

            resetTurn();

            if (pairs === 4) {
                clearInterval(timer);
                messageDisplay.textContent =
                    "Congratulations! You found all the pairs! 🎉";
            }

        } else {

            lockBoard = true;

            setTimeout(() => {
                firstCard.textContent = "?";
                secondCard.textContent = "?";

                firstCard.classList.remove("flipped");
                secondCard.classList.remove("flipped");

                resetTurn();
            }, 800);
        }
    }

    function resetTurn() {
        firstCard = null;
        secondCard = null;
        lockBoard = false;
    }

    function restartGame() {
        clearInterval(timer);

        firstCard = null;
        secondCard = null;
        lockBoard = false;
        moves = 0;
        pairs = 0;
        seconds = 0;
        started = false;

        movesDisplay.textContent = "0";
        pairsDisplay.textContent = "0 / 4";
        timeDisplay.textContent = "00:00";
        messageDisplay.textContent = "Find the matching pairs!";

        shuffleCards();
    }

    memoryCards.forEach(card => {
        card.addEventListener("click", flipCard);
    });

    restartButton.addEventListener("click", restartGame);

    restartGame();
}



/* COMMENT PAGE */

const commentForm = document.getElementById("commentForm");

if (commentForm) {

    const commentName = document.getElementById("commentName");
    const commentMessage = document.getElementById("commentMessage");
    const commentsList = document.getElementById("commentsList");

    let comments = [];

    try {
        const savedComments = JSON.parse(
            localStorage.getItem("visitorComments")
        );

        if (Array.isArray(savedComments)) {
            comments = savedComments;
        }

    } catch (error) {
        comments = [];
    }

    // DISPLAY COMMENTS
    function displayComments() {

        commentsList.innerHTML = "";

        if (comments.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.className = "empty-comment";
            emptyMessage.textContent =
                "No comments yet. Be the first to leave a note ♡";

            commentsList.appendChild(emptyMessage);

            return;
        }

        comments.forEach(function(comment, index) {

            const commentBox = document.createElement("div");
            commentBox.className = "comment-item";

            const name = document.createElement("h3");
            name.className = "comment-name";
            name.textContent = comment.name;

            const date = document.createElement("span");
            date.className = "comment-date";
            date.textContent = comment.date;

            const message = document.createElement("p");
            message.className = "comment-message";
            message.textContent = comment.message;

            // DELETE BUTTON
            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-comment";
            deleteButton.textContent = "Delete ♡";

            deleteButton.addEventListener("click", function() {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this comment?"
                );

                if (confirmDelete) {

                    comments.splice(index, 1);

                    localStorage.setItem(
                        "visitorComments",
                        JSON.stringify(comments)
                    );

                    displayComments();
                }

            });

            name.appendChild(date);

            commentBox.appendChild(name);
            commentBox.appendChild(message);
            commentBox.appendChild(deleteButton);

            commentsList.appendChild(commentBox);

        });
    }

    // ADD NEW COMMENT
    commentForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const nameValue = commentName.value.trim();
        const messageValue = commentMessage.value.trim();

        if (nameValue === "" || messageValue === "") {
            return;
        }

        const newComment = {

            name: nameValue,
            message: messageValue,

            date: new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric"
            })

        };

        comments.unshift(newComment);

        localStorage.setItem(
            "visitorComments",
            JSON.stringify(comments)
        );

        displayComments();
        commentForm.reset();

    });

    displayComments();

}

document.addEventListener("DOMContentLoaded", function () {

    const skills = document.querySelector(".skills-progress");

    if (skills) {
        skills.classList.add("animate-skills");

        const observer = new IntersectionObserver(function (entries) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {
                    entry.target.classList.add("show-skills");
                    observer.unobserve(entry.target);
                }

            });

        }, {
            threshold: 0.2
        });

        observer.observe(skills);
    }

});

const musicCard = document.querySelector(".music-hobby");

if (musicCard) {

    musicCard.addEventListener("toggle", function () {

        if (!musicCard.open) {

            const musicPlayers =
                musicCard.querySelectorAll("audio");

            musicPlayers.forEach(function (player) {
                player.pause();
            });

        }

    });

}


/* BAKERY RUSH GAME */

const rushGame = document.getElementById("rushOptions");

if (rushGame) {

    const scoreDisplay = document.getElementById("rushScore");
    const customerDisplay = document.getElementById("rushCustomer");
    const faceDisplay = document.getElementById("rushFace");
    const nameDisplay = document.getElementById("rushCustomerName");
    const orderDisplay = document.getElementById("rushOrder");
    const timeDisplay = document.getElementById("rushTime");
    const patienceBar = document.getElementById("rushBar");
    const messageDisplay = document.getElementById("rushMessage");
    const startButton = document.getElementById("rushStart");
    const rushPopup = document.getElementById("rushPopup");
    const rushPopupIcon = document.getElementById("rushPopupIcon");
    const rushPopupTitle = document.getElementById("rushPopupTitle");
    const rushPopupText = document.getElementById("rushPopupText");

    function showRushPopup(icon, title, message) {

    rushPopupIcon.textContent = icon;
    rushPopupTitle.textContent = title;
    rushPopupText.textContent = message;

    rushPopup.classList.add("show");

    setTimeout(function () {
        rushPopup.classList.remove("show");
    }, 1000);
}

    const foods = [
        { name: "Croissant", emoji: "🥐" },
        { name: "Cupcake", emoji: "🧁" },
        { name: "Cookie", emoji: "🍪" },
        { name: "Donut", emoji: "🍩" },
        { name: "Bread", emoji: "🍞" },
        { name: "Cake", emoji: "🍰" },
        { name: "Pancake", emoji: "🥞" },
        { name: "Pie", emoji: "🥧" }
    ];

    const customers = [
        { name: "Bunny Customer", emoji: "🐰" },
        { name: "Kitty Customer", emoji: "🐱" },
        { name: "Bear Customer", emoji: "🐻" },
        { name: "Panda Customer", emoji: "🐼" },
        { name: "Fox Customer", emoji: "🦊" }
    ];

    let score = 0;
    let customerNumber = 0;
    let correctFood = null;
    let timeLeft = 10;
    let timer = null;
    let gameRunning = false;
    let locked = false;

    function startGame() {

        clearInterval(timer);

        score = 0;
        customerNumber = 0;
        gameRunning = true;
        locked = false;

        scoreDisplay.textContent = "0";
        startButton.style.display = "none";

        nextCustomer();
    }

    function nextCustomer() {

        if (customerNumber >= 5) {
            finishGame();
            return;
        }

        customerNumber++;

        customerDisplay.textContent =
            customerNumber + " / 5";

        const customer =
            customers[Math.floor(Math.random() * customers.length)];

        faceDisplay.textContent = customer.emoji;
        nameDisplay.textContent = customer.name + " is waiting!";

        const shuffledFoods = [...foods]
            .sort(() => Math.random() - 0.5);

        const choices = shuffledFoods.slice(0, 4);

        correctFood = choices[
            Math.floor(Math.random() * choices.length)
        ];

        orderDisplay.textContent =
            "I'd like a " + correctFood.name + ", please!";

        rushGame.innerHTML = "";

        choices.forEach(food => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "rush-food";

            button.innerHTML =
                food.emoji + "<span>" + food.name + "</span>";

            button.addEventListener("click", function () {
                chooseFood(food, button);
            });

            rushGame.appendChild(button);
        });

        timeLeft = 10;
        patienceBar.style.width = "100%";

        messageDisplay.textContent =
            "Hurry! The customer is waiting! ♡";

        locked = false;

        startTimer();
    }

    function startTimer() {

    clearInterval(timer);

    timeLeft = 10;

    timer = setInterval(function () {

        timeLeft -= 0.05;

        patienceBar.style.width =
            (timeLeft / 10 * 100) + "%";

        if (timeLeft <= 0) {
            clearInterval(timer);
            customerLeaves();
        }

    }, 50);
}

    function chooseFood(food) {

        if (!gameRunning || locked) return;

        locked = true;
        clearInterval(timer);

        const buttons =
            rushGame.querySelectorAll(".rush-food");

        buttons.forEach(button => {
            button.disabled = true;
        });

        if (food.name === correctFood.name) {

    score++;
    scoreDisplay.textContent = score;

    messageDisplay.textContent =
        "Correct! The customer is happy! 💗";

    showRushPopup(
        "💗",
        "Thank You!",
        "Thank you for serving me!"
    );

} else {

    messageDisplay.textContent =
        "Oops! Wrong order! The customer is leaving. 🥺";

    showRushPopup(
        "🥺",
        "Wrong Order!",
        "Oh no! That's not what I ordered!"
    );
}

        setTimeout(nextCustomer, 1200);
    }

    function customerLeaves() {

        if (!gameRunning || locked) return;

        locked = true;

        const buttons =
            rushGame.querySelectorAll(".rush-food");

        buttons.forEach(button => {
            button.disabled = true;
        });

        messageDisplay.textContent =
            "Oh no! The customer ran out of patience! 🥺";

            showRushPopup(
    "⏰",
    "Too Slow!",
    "I ran out of patience!"
);

        setTimeout(nextCustomer, 1200);
    }

    function finishGame() {

        clearInterval(timer);

        gameRunning = false;
        locked = true;

        faceDisplay.textContent = "🏠";
        nameDisplay.textContent = "Bakery Closed!";
        orderDisplay.textContent =
            "You served " + score + " out of 5 customers!";

        rushGame.innerHTML = "";

        patienceBar.style.width = "0%";

        messageDisplay.textContent =
            score === 5
                ? "Amazing! You're a bakery superstar! ⭐"
                : "Good job! Come back and try again! 💗";

        startButton.textContent = "Play Again ♡";
        startButton.style.display = "inline-block";
    }

    startButton.addEventListener("click", startGame);

    // Initial display
    rushGame.innerHTML = "";
    startButton.style.display = "inline-block";
}

/* BACK TO TOP BUTTON */

const backToTop = document.getElementById("backToTop");

if (backToTop) {

    window.addEventListener("scroll", function () {

        if (window.scrollY > 150) {
            backToTop.style.display = "block";
        } else {
            backToTop.style.display = "none";
        }

    });

    backToTop.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}
