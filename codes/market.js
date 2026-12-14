const CHIP_PRICE = 2; // 1 CHIP = $2

const buyUndefined = document.getElementById("buyUndefined");
const proChipsInput = document.getElementById("proChipsInput");
const displayMoney = document.getElementById("displayMoney");
const displayChips = document.getElementById("displayChips");

const buy10 = document.getElementById("buy10");
const buy25 = document.getElementById("buy25");
const buy50 = document.getElementById("buy50");
const buy100 = document.getElementById("buy100");
const buy500 = document.getElementById("buy500");

let savedChips = parseInt(localStorage.getItem("chipCount"), 10);
let savedMoney = parseInt(localStorage.getItem("money"), 10);

let chipCount = Number.isNaN(savedChips) ? 10000 : savedChips;
let money = Number.isNaN(savedMoney) ? 200 : savedMoney;

function updateDisplayAndStorage() {
    displayChips.textContent = chipCount;
    displayMoney.textContent = money;
    localStorage.setItem("chipCount", chipCount);
    localStorage.setItem("money", money);
}

function buyChips(amount) {
    const chipsToBuy = parseInt(amount, 10);

    if (Number.isNaN(chipsToBuy) || chipsToBuy <= 0) {
        alert("Inserisci un numero valido di chip.");
        return;
    }

    const totalCost = chipsToBuy * CHIP_PRICE;

    if (money < totalCost) {
        alert("Non hai abbastanza soldi per questo acquisto.");
        return;
    }

    money -= totalCost;
    chipCount += chipsToBuy;
    updateDisplayAndStorage();
}

window.addEventListener("DOMContentLoaded", () => {
    updateDisplayAndStorage();
});

buy10.addEventListener("click", () => buyChips(10));
buy25.addEventListener("click", () => buyChips(25));
buy50.addEventListener("click", () => buyChips(50));
buy100.addEventListener("click", () => buyChips(100));
buy500.addEventListener("click", () => buyChips(500));

buyUndefined.addEventListener("click", () => {
    buyChips(proChipsInput.value);
});