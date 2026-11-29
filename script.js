/* =========================================
   TIC TAC TOE PRO
   GAME LOGIC
========================================= */

// DOM ELEMENTS

const cells = document.querySelectorAll(".cell");

const statusText = document.getElementById("status");

const resultMessage = document.getElementById("resultMessage");

const restartBtn = document.getElementById("restartBtn");

const resetBtn = document.getElementById("resetBtn");

const modeButtons = document.querySelectorAll(".mode-btn");

const difficulty = document.getElementById("difficulty");

const difficultySection = document.getElementById("difficultySection");

const scoreXElement = document.getElementById("scoreX");

const scoreOElement = document.getElementById("scoreO");

const scoreDrawElement = document.getElementById("scoreDraw");

const playerXName = document.getElementById("playerXName");

const playerOName = document.getElementById("playerOName");


// GAME VARIABLES

let board = ["", "", "", "", "", "", "", "", ""];

let currentPlayer = "X";

let gameActive = true;

let gameMode = "pvp";

let scores = {
    X: 0,
    O: 0,
    draw: 0
};

let aiThinking = false;

let aiTimer = null;


// ALL POSSIBLE WINNING COMBINATIONS

const winningCombinations = [

    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],

    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],

    [0, 4, 8],
    [2, 4, 6]

];


// =========================================
// GAME INITIALIZATION
// =========================================

function initializeGame() {

    cells.forEach((cell, index) => {

        cell.addEventListener("click", () => {
            handleCellClick(index);
        });

    });

    loadScores();

    updateScoreboard();

    updatePlayerNames();

    updateStatus();

}


// =========================================
// HANDLE PLAYER CLICK
// =========================================

function handleCellClick(index) {

    if (!gameActive || board[index] !== "" || aiThinking) {
        return;
    }

    makeMove(index, currentPlayer);

}


// =========================================
// MAKE A MOVE
// =========================================

function makeMove(index, player) {

    board[index] = player;

    cells[index].textContent = player;

    cells[index].classList.add("taken");

    cells[index].classList.add(player.toLowerCase());

    cells[index].disabled = true;

    playSound();

    checkGameResult();

    if (!gameActive) {
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    updateStatus();

    // AI TURN

    if (gameMode === "ai" && currentPlayer === "O") {

        aiThinking = true;

        cells.forEach(cell => {
            cell.disabled = true;
        });

        statusText.textContent = "AI is thinking...";

        aiTimer = setTimeout(() => {

            const aiMove = getAIMove();

            if (aiMove !== null && gameActive) {
                makeMove(aiMove, "O");
            }

            aiThinking = false;

            if (gameActive) {
                updateCellAvailability();
                updateStatus();
            }

        }, 500);

    }

}


// =========================================
// CHECK WINNER OR DRAW
// =========================================

function checkGameResult() {

    let winningCombination = null;

    for (let combination of winningCombinations) {

        const [a, b, c] = combination;

        if (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[b] === board[c]
        ) {

            winningCombination = combination;

            break;

        }

    }


    // CHECK WINNER

    if (winningCombination !== null) {

        gameActive = false;

        winningCombination.forEach(index => {
            cells[index].classList.add("winner");
        });

        scores[currentPlayer]++;

        updateScoreboard();

        saveScores();

        resultMessage.textContent =
            `${getPlayerName(currentPlayer)} Wins! 🎉`;

        statusText.textContent = "Game Over";

        return;

    }


    // CHECK DRAW

    if (!board.includes("")) {

        gameActive = false;

        scores.draw++;

        updateScoreboard();

        saveScores();

        resultMessage.textContent = "It's a Draw! 🤝";

        statusText.textContent = "Game Over";

    }

}


// =========================================
// UPDATE STATUS
// =========================================

function updateStatus() {

    statusText.textContent =
        `${getPlayerName(currentPlayer)}'s Turn`;

}


// =========================================
// PLAYER NAMES
// =========================================

function getPlayerName(player) {

    if (player === "X") {
        return "Player X";
    }

    if (gameMode === "ai") {
        return "AI";
    }

    return "Player O";

}


function updatePlayerNames() {

    playerXName.textContent = "Player X";

    playerOName.textContent =
        gameMode === "ai" ? "AI" : "Player O";

}


// =========================================
// UPDATE SCOREBOARD
// =========================================

function updateScoreboard() {

    scoreXElement.textContent = scores.X;

    scoreOElement.textContent = scores.O;

    scoreDrawElement.textContent = scores.draw;

}


// =========================================
// RESET BOARD
// =========================================

function resetBoard() {

    clearTimeout(aiTimer);

    aiThinking = false;

    board = ["", "", "", "", "", "", "", "", ""];

    currentPlayer = "X";

    gameActive = true;

    cells.forEach(cell => {

        cell.textContent = "";

        cell.disabled = false;

        cell.classList.remove(
            "taken",
            "x",
            "o",
            "winner"
        );

    });

    resultMessage.textContent = "";

    updateCellAvailability();

    updateStatus();

}


// =========================================
// UPDATE CELL AVAILABILITY
// =========================================

function updateCellAvailability() {

    cells.forEach((cell, index) => {

        cell.disabled =
            !gameActive ||
            board[index] !== "" ||
            aiThinking;

    });

}


// =========================================
// RESTART ROUND
// =========================================

restartBtn.addEventListener("click", () => {

    resetBoard();

});


// =========================================
// RESET ALL SCORES
// =========================================

resetBtn.addEventListener("click", () => {

    scores = {
        X: 0,
        O: 0,
        draw: 0
    };

    saveScores();

    updateScoreboard();

    resetBoard();

});


// =========================================
// GAME MODE SELECTION
// =========================================

modeButtons.forEach(button => {

    button.addEventListener("click", () => {

        clearTimeout(aiTimer);

        gameMode = button.dataset.mode;

        modeButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        difficultySection.style.display =
            gameMode === "ai" ? "flex" : "none";

        updatePlayerNames();

        resetBoard();

    });

});


// =========================================
// AI GAME LOGIC
// =========================================

function getAIMove() {

    const level = difficulty.value;

    const availableMoves = board
        .map((value, index) =>
            value === "" ? index : null
        )
        .filter(index => index !== null);


    if (availableMoves.length === 0) {
        return null;
    }


    // EASY: RANDOM MOVE

    if (level === "easy") {

        return randomMove(availableMoves);

    }


    // MEDIUM: WIN OR BLOCK

    if (level === "medium") {

        const winningMove = findTacticalMove("O");

        if (winningMove !== null) {
            return winningMove;
        }

        const blockingMove = findTacticalMove("X");

        if (blockingMove !== null) {
            return blockingMove;
        }

        return randomMove(availableMoves);

    }


    // IMPOSSIBLE: MINIMAX ALGORITHM

    return findBestMove();

}


// =========================================
// RANDOM MOVE
// =========================================

function randomMove(moves) {

    const randomIndex = Math.floor(
        Math.random() * moves.length
    );

    return moves[randomIndex];

}


// =========================================
// FIND WINNING OR BLOCKING MOVE
// =========================================

function findTacticalMove(player) {

    for (let i = 0; i < board.length; i++) {

        if (board[i] === "") {

            board[i] = player;

            const isWinningMove = checkWinner(player);

            board[i] = "";

            if (isWinningMove) {
                return i;
            }

        }

    }

    return null;

}


// =========================================
// CHECK WINNER FOR AI
// =========================================

function checkWinner(player) {

    return winningCombinations.some(combination => {

        return combination.every(index => {
            return board[index] === player;
        });

    });

}


// =========================================
// MINIMAX ALGORITHM
// =========================================

function minimax(currentBoard, isMaximizing, depth) {

    if (checkWinner("O")) {
        return 10 - depth;
    }

    if (checkWinner("X")) {
        return depth - 10;
    }

    if (!currentBoard.includes("")) {
        return 0;
    }


    // AI IS MAXIMIZING

    if (isMaximizing) {

        let bestScore = -Infinity;

        for (let i = 0; i < 9; i++) {

            if (currentBoard[i] === "") {

                currentBoard[i] = "O";

                const score = minimax(
                    currentBoard,
                    false,
                    depth + 1
                );

                currentBoard[i] = "";

                bestScore = Math.max(bestScore, score);

            }

        }

        return bestScore;

    }


    // HUMAN IS MINIMIZING

    else {

        let bestScore = Infinity;

        for (let i = 0; i < 9; i++) {

            if (currentBoard[i] === "") {

                currentBoard[i] = "X";

                const score = minimax(
                    currentBoard,
                    true,
                    depth + 1
                );

                currentBoard[i] = "";

                bestScore = Math.min(bestScore, score);

            }

        }

        return bestScore;

    }

}


// =========================================
// FIND BEST AI MOVE
// =========================================

function findBestMove() {

    let bestScore = -Infinity;

    let bestMove = null;

    for (let i = 0; i < 9; i++) {

        if (board[i] === "") {

            board[i] = "O";

            const score = minimax(
                board,
                false,
                0
            );

            board[i] = "";

            if (score > bestScore) {

                bestScore = score;

                bestMove = i;

            }

        }

    }

    return bestMove;

}


// =========================================
// SAVE SCORES
// =========================================

function saveScores() {

    try {
        localStorage.setItem(
            "ticTacToeScores",
            JSON.stringify(scores)
        );
    } catch (error) {
        console.warn("Unable to save scores.", error);
    }

}


// =========================================
// LOAD SCORES
// =========================================

function loadScores() {

    try {

        const savedScores =
            localStorage.getItem("ticTacToeScores");

        if (savedScores) {

            const parsedScores = JSON.parse(savedScores);

            if (
                Number.isInteger(parsedScores.X) &&
                parsedScores.X >= 0 &&
                Number.isInteger(parsedScores.O) &&
                parsedScores.O >= 0 &&
                Number.isInteger(parsedScores.draw) &&
                parsedScores.draw >= 0
            ) {
                scores = parsedScores;
            }

        }

    } catch (error) {

        console.warn("Unable to load saved scores.", error);

    }

}


// =========================================
// SOUND EFFECT
// =========================================

function playSound() {

    try {

        const audioContext = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();

        const oscillator = audioContext.createOscillator();

        const gain = audioContext.createGain();

        oscillator.connect(gain);

        gain.connect(audioContext.destination);

        oscillator.frequency.value = 500;

        oscillator.type = "sine";

        gain.gain.setValueAtTime(
            0.08,
            audioContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.12
        );

        oscillator.start();

        oscillator.stop(
            audioContext.currentTime + 0.12
        );

        oscillator.onended = () => audioContext.close();

    } catch (error) {

        console.warn("Sound unavailable.", error);

    }

}


// =========================================
// START GAME
// =========================================

initializeGame();