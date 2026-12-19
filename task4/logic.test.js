import { describe, it, expect } from "vitest";
import {
    SECRET_LENGTH,
    generateSecretNumber,
    pluralize,
    validateNumber,
    countBullsAndCows,
    isWin,
    isAlreadyTried,
    formatHistoryItem,
} from "./logic.js";

describe("countBullsAndCows", () => {
    it("обычный случай: 1 бык и 2 коровы", () => {
        // секрет 1234, догадка 1325: 1 на месте (бык); 3 и 2 есть, но не на своих местах (коровы); 5 нет
        expect(countBullsAndCows("1234", "1325")).toEqual({ bulls: 1, cows: 2 });
    });

    it("полное совпадение: 4 быка, 0 коров", () => {
        expect(countBullsAndCows("1234", "1234")).toEqual({ bulls: 4, cows: 0 });
    });

    it("нет совпадений: 0 быков, 0 коров", () => {
        expect(countBullsAndCows("1234", "5678")).toEqual({ bulls: 0, cows: 0 });
    });

    it("все цифры угаданы, но не на своих местах: 0 быков, 4 коровы", () => {
        expect(countBullsAndCows("1234", "4321")).toEqual({ bulls: 0, cows: 4 });
    });

    it("только быки: часть цифр на местах, остальных нет", () => {
        expect(countBullsAndCows("1234", "1256")).toEqual({ bulls: 2, cows: 0 });
    });

    it("работает с цифрой 0", () => {
        expect(countBullsAndCows("1023", "0123")).toEqual({ bulls: 2, cows: 2 });
    });
});

describe("isWin", () => {
    it("победа только при 4 быках", () => {
        expect(isWin(SECRET_LENGTH)).toBe(true);
    });

    it("4 коровы без быков — это ещё не победа", () => {
        expect(isWin(0)).toBe(false);
        expect(isWin(3)).toBe(false);
    });
});

describe("validateNumber", () => {
    it("корректное число проходит проверку", () => {
        expect(validateNumber("1234")).toBe("");
    });

    it("слишком короткое число — ошибка", () => {
        expect(validateNumber("123")).not.toBe("");
    });

    it("слишком длинное число — ошибка", () => {
        expect(validateNumber("12345")).not.toBe("");
    });

    it("буквы и символы — ошибка", () => {
        expect(validateNumber("12a4")).not.toBe("");
        expect(validateNumber("12 4")).not.toBe("");
    });

    it("пустая строка — ошибка", () => {
        expect(validateNumber("")).not.toBe("");
    });

    it("повторяющиеся цифры — ошибка", () => {
        expect(validateNumber("1123")).toBe("Все цифры должны быть разными.");
    });
});

describe("generateSecretNumber", () => {
    it("всегда 4 цифры, все разные, не начинается с 0 (проверяем на 300 запусках)", () => {
        for (let i = 0; i < 300; i++) {
            const secret = generateSecretNumber();
            expect(secret).toMatch(/^\d{4}$/);
            expect(new Set(secret).size).toBe(SECRET_LENGTH);
            expect(secret[0]).not.toBe("0");
        }
    });

    it("с подставленным «случайным» генератором результат предсказуем", () => {
        // random всегда 0: каждый раз j = 0, а значит перестановка детерминирована
        const secret = generateSecretNumber(() => 0);
        expect(secret).toMatch(/^\d{4}$/);
        expect(secret).toBe(generateSecretNumber(() => 0));
    });
});

describe("isAlreadyTried", () => {
    const history = [{ guess: "1234", bulls: 0, cows: 1 }];

    it("находит число, которое уже пробовали", () => {
        expect(isAlreadyTried(history, "1234")).toBe(true);
    });

    it("не находит новое число", () => {
        expect(isAlreadyTried(history, "5678")).toBe(false);
    });

    it("в пустой истории ничего не найдено", () => {
        expect(isAlreadyTried([], "1234")).toBe(false);
    });
});

describe("pluralize", () => {
    const cases = (n) => pluralize(n, "бык", "быка", "быков");

    it("1 → бык", () => expect(cases(1)).toBe("бык"));
    it("2, 3, 4 → быка", () => {
        expect(cases(2)).toBe("быка");
        expect(cases(4)).toBe("быка");
    });
    it("0, 5, 11, 14 → быков", () => {
        expect(cases(0)).toBe("быков");
        expect(cases(5)).toBe("быков");
        expect(cases(11)).toBe("быков");
        expect(cases(14)).toBe("быков");
    });
    it("21 → бык, 22 → быка", () => {
        expect(cases(21)).toBe("бык");
        expect(cases(22)).toBe("быка");
    });
});

describe("formatHistoryItem", () => {
    it("форматирует строку истории с правильными склонениями", () => {
        const item = { guess: "1325", bulls: 1, cows: 2 };
        expect(formatHistoryItem(item, 3)).toBe("3. 1325 → 1 бык, 2 коровы");
    });

    it("0 быков и 0 коров", () => {
        const item = { guess: "5678", bulls: 0, cows: 0 };
        expect(formatHistoryItem(item, 1)).toBe("1. 5678 → 0 быков, 0 коров");
    });
});
