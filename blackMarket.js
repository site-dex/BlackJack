const displayMoney = document.getElementById("displayMoney");
const displayChips = document.getElementById("displayChips");
const displayDebt = document.getElementById("displayDebt");
const bmMessage = document.getElementById("bmMessage");

let savedChips = parseInt(localStorage.getItem("chipCount"), 10);
let savedMoney = parseInt(localStorage.getItem("money"), 10);

let chipCount = Number.isNaN(savedChips) ? 10000 : savedChips;
let money = Number.isNaN(savedMoney) ? 200 : savedMoney;

const defaultInventory = {
    xray: 0,
    bribe: 0,
    vipHands: 0,
    ace: 0,
    sharkDebt: 0
};

let inventory = { ...defaultInventory };
try {
    const rawInv = JSON.parse(localStorage.getItem("blackMarketInventory"));
    if (rawInv && typeof rawInv === "object") {
        inventory = { ...defaultInventory, ...rawInv };
    }
} catch (e) {
    inventory = { ...defaultInventory };
}

function saveAndRender() {
    localStorage.setItem("chipCount", chipCount);
    localStorage.setItem("money", money);
    localStorage.setItem("blackMarketInventory", JSON.stringify(inventory));

    displayMoney.textContent = money;
    displayChips.textContent = chipCount;
    displayDebt.textContent = inventory.sharkDebt > 0 ? `SHARK DEBT: ${inventory.sharkDebt} CHIPS` : "";

    document.getElementById("count-xray").textContent = inventory.xray;
    document.getElementById("count-bribe").textContent = inventory.bribe;
    document.getElementById("count-vip").textContent = inventory.vipHands;
    document.getElementById("count-ace").textContent = inventory.ace;
    document.getElementById("count-debt").textContent = inventory.sharkDebt;
}

function setBanner(text) {
    bmMessage.textContent = text;
}

function buyItem(itemKey, cost) {
    if (money < cost) {
        setBanner("Not enough cash for this deal.");
        return;
    }

    money -= cost;
    inventory[itemKey] += 1;
    saveAndRender();
    setBanner("Deal closed. Item added to your stash.");
}

function buyVipPass() {
    const cost = 1000;
    if (money < cost) {
        setBanner("You need $1000 for the VIP Fake ID.");
        return;
    }

    money -= cost;
    inventory.vipHands += 5;
    saveAndRender();
    setBanner("VIP Fake ID active for +5 hands!");
}

function takeSharkLoan() {
    if (inventory.sharkDebt > 0) {
        setBanner("Pay off your current Loan Shark debt first!");
        return;
    }

    money += 1500;
    inventory.sharkDebt = 2500;
    saveAndRender();
    setBanner("You got +$1500. Watch your back until the debt is paid.");
}

function buyMysteryBox() {
    const cost = 250;
    if (money < cost) {
        setBanner("You need $250 to open the Rigged Mystery Box.");
        return;
    }

    money -= cost;

    if (Math.random() < 0.4) {
        chipCount *= 3;
        setBanner("JACKPOT! Your chips were tripled!");
    } else {
        chipCount = Math.floor(chipCount / 2);
        setBanner("RIGGED! You lost half of your chips...");
    }

    saveAndRender();
}

window.addEventListener("DOMContentLoaded", saveAndRender);