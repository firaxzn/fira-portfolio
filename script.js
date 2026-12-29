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

