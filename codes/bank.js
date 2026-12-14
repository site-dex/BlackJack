const chipCountDisplay = document.getElementById("chipCount");
const betCountDisplay = document.getElementById("betCount");
const displayMoney = document.getElementById("displayMoney");

let savedChips = parseInt(localStorage.getItem("chipCount"), 10);
let savedMoney = parseInt(localStorage.getItem("money"), 10);
let savedBet = parseInt(localStorage.getItem("pendingBet"), 10);

let chipCount = Number.isNaN(savedChips) ? 10000 : savedChips;
let money = Number.isNaN(savedMoney) ? 200 : savedMoney;
let currentBet = Number.isNaN(savedBet) ? 0 : savedBet;

function drowBattery(idContenitore, quantita, percorsoImmagine) {
    const contenitore = document.getElementById(idContenitore);
    if (!contenitore) return;
    contenitore.innerHTML = "";

    const maxVisibili = Math.min(quantita, 15);

    for (let i = 0; i < maxVisibili; i++) {
        const img = document.createElement("img");
        img.src = percorsoImmagine;
        img.style.bottom = (i * 5) + "px";
        contenitore.appendChild(img);
    }
}

function updateChipsVisuals() {
    let resto = chipCount;

    const chip100n = Math.floor(resto / 100);
    resto %= 100;

    const chip50n = Math.floor(resto / 50);
    resto %= 50;

    const chip25n = Math.floor(resto / 25);
    resto %= 25;

    const chip10n = Math.floor(resto / 10);
    resto %= 10;

    const chip5n = Math.floor(resto / 5);
    resto %= 5;

    const chip2n = Math.floor(resto / 2);
    resto %= 2;

    const chip1n = resto;

    drowBattery("pila-chip-100", chip100n, "../chips/100.png");
    drowBattery("pila-chip-50", chip50n, "../chips/50.png");
    drowBattery("pila-chip-25", chip25n, "../chips/25.png");
    drowBattery("pila-chip-10", chip10n, "../chips/10.png");
    drowBattery("pila-chip-5", chip5n, "../chips/5.png");
    drowBattery("pila-chip-2", chip2n, "../chips/2.png");
    drowBattery("pila-chip-1", chip1n, "../chips/1.png");
}

function syncBankState() {
    if (chipCountDisplay) chipCountDisplay.textContent = chipCount;
    if (betCountDisplay) betCountDisplay.textContent = currentBet;
    if (displayMoney) displayMoney.textContent = money + " $";

    localStorage.setItem("chipCount", chipCount);
    localStorage.setItem("money", money);
    localStorage.setItem("pendingBet", currentBet);

    updateChipsVisuals();
}

function addChipToBet(value) {
    if (chipCount < value) {
        return;
    }

    chipCount -= value;
    currentBet += value;
    syncBankState();
}

function clearBet() {
    if (currentBet === 0) return;

    chipCount += currentBet;
    currentBet = 0;
    syncBankState();
}

    window.addEventListener("DOMContentLoaded", () => {
        syncBankState();
});

const CHIP_PRICE = 2; // 1 CHIP = $2

function sell() {
    if (currentBet <= 0) {
        alert("No chip selected!");
        return;
    }

    const earnedMoney = currentBet * CHIP_PRICE;
    money += earnedMoney;
    currentBet = 0;

    syncBankState();
}

function selectAll() {
    if (chipCount <= 0) {
        alert("You don't have any chips!");
        return;
    }

    currentBet = chipCount;
    chipCount = 0;

    syncBankState();
}