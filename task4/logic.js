// Чистая логика игры «Быки и коровы»: без DOM, поэтому её легко тестировать.

export const SECRET_LENGTH = 4;

export function generateSecretNumber(random = Math.random) {
    const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

    for (let i = digits.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [digits[i], digits[j]] = [digits[j], digits[i]];
    }

    if (digits[0] === "0") {
        const k = 1 + Math.floor(random() * 9);
        [digits[0], digits[k]] = [digits[k], digits[0]];
    }

    return digits.slice(0, SECRET_LENGTH).join("");
}

export function pluralize(number, one, few, many) {
    const mod100 = number % 100;
    const mod10 = number % 10;

    if (mod100 >= 11 && mod100 <= 14) return many;
    if (mod10 === 1) return one;
    if (mod10 >= 2 && mod10 <= 4) return few;
    return many;
}

export function validateNumber(value) {
    const digitsWord = pluralize(SECRET_LENGTH, "цифру", "цифры", "цифр");

    if (!new RegExp(`^\\d{${SECRET_LENGTH}}$`).test(value)) {
        return `Введите ровно ${SECRET_LENGTH} ${digitsWord} без букв и символов.`;
    }

    if (new Set(value).size !== SECRET_LENGTH) {
        return "Все цифры должны быть разными.";
    }

    return "";
}

export function countBullsAndCows(secret, guess) {
    let bulls = 0;
    let cows = 0;

    for (let i = 0; i < guess.length; i++) {
        if (guess[i] === secret[i]) {
            bulls++;
        } else if (secret.includes(guess[i])) {
            cows++;
        }
    }

    return { bulls, cows };
}

export function isWin(bulls) {
    return bulls === SECRET_LENGTH;
}

export function isAlreadyTried(history, guess) {
    return history.some((item) => item.guess === guess);
}

export function formatHistoryItem(item, attemptNumber) {
    const bulls = `${item.bulls} ${pluralize(item.bulls, "бык", "быка", "быков")}`;
    const cows = `${item.cows} ${pluralize(item.cows, "корова", "коровы", "коров")}`;
    return `${attemptNumber}. ${item.guess} → ${bulls}, ${cows}`;
}
