import {
    generateSecretNumber,
    validateNumber,
    countBullsAndCows,
    isWin,
    isAlreadyTried,
    pluralize,
    formatHistoryItem,
} from "./logic.js";

function initBullsAndCows() {
    const DOM = {
        guessInput: document.querySelector("#guessInput"),
        checkButton: document.querySelector("#checkButton"),
        newGameButton: document.querySelector("#newGameButton"),
        errorMessage: document.querySelector("#errorMessage"),
        resultMessage: document.querySelector("#resultMessage"),
        historyList: document.querySelector("#historyList"),
        emptyHistory: document.querySelector("#emptyHistory"),
        attemptsCount: document.querySelector("#attemptsCount")
    };

    const state = {
        secret: "",
        history: [],
        finished: false,
        error: "",
        message: ""
    };

    // СЛОЙ 1: ДАННЫЕ — вынесены в logic.js (там же лежат тесты)

    // СЛОЙ 2: ОТОБРАЖЕНИЕ

    function readGuess() {
        return DOM.guessInput.value.trim();
    }

    function clearGuess() {
        DOM.guessInput.value = "";
    }

    function render() {
        const total = state.history.length;

        DOM.attemptsCount.textContent = total;
        DOM.errorMessage.textContent = state.error;
        DOM.resultMessage.textContent = state.message;
        DOM.guessInput.disabled = state.finished;
        DOM.checkButton.disabled = state.finished;
        DOM.emptyHistory.style.display = total === 0 ? "block" : "none";

        const fragment = document.createDocumentFragment();

        state.history.forEach((item, index) => {
            const li = document.createElement("li");
            li.textContent = formatHistoryItem(item, total - index);
            fragment.appendChild(li);
        });

        DOM.historyList.innerHTML = "";
        DOM.historyList.appendChild(fragment);

        if (!state.finished) DOM.guessInput.focus();
    }

    // СЛОЙ 3: УПРАВЛЕНИЕ

    function startNewGame() {
        state.secret = generateSecretNumber();
        state.history = [];
        state.finished = false;
        state.error = "";
        state.message = "";

        clearGuess();
        render();
    }

    function checkGuess() {
        if (state.finished) return;

        const guess = readGuess();
        state.error = "";
        state.message = "";

        const validationError = validateNumber(guess);
        if (validationError) {
            state.error = validationError;
            render();
            return;
        }

        if (isAlreadyTried(state.history, guess)) {
            state.error = "Вы уже пробовали это число.";
            render();
            return;
        }

        const { bulls, cows } = countBullsAndCows(state.secret, guess);
        state.history.unshift({ guess, bulls, cows });

        if (isWin(bulls)) {
            const attempts = state.history.length;
            state.finished = true;
            state.message =
                `Победа! Угадано за ${attempts} ${pluralize(attempts, "попытку", "попытки", "попыток")}. Загаданное число: ${state.secret}.`;
        }

        clearGuess();
        render();
    }

    function handleKeydown(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            checkGuess();
        }
    }

    DOM.checkButton.addEventListener("click", checkGuess);
    DOM.newGameButton.addEventListener("click", startNewGame);
    DOM.guessInput.addEventListener("keydown", handleKeydown);

    startNewGame();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBullsAndCows);
} else {
    initBullsAndCows();
}
