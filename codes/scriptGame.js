const dealerHandValue = document.getElementById("dealer");
const playerHandValue = document.getElementById("player");

const dealerCardsContainer = document.getElementById("dealerCards");
const playerCardsContainer = document.getElementById("playerCards");

const chipCountDisplay = document.getElementById("chipCount");
const betCountDisplay = document.getElementById("betCount");
const message = document.getElementById("message");
const bmHud = document.getElementById("bmHud");
const aceSleeveButton = document.getElementById("aceSleeveButton");

let dealerHand = 0;
let playerHand = 0;
let currentBet = 0;
let gameInProgress = false;
let dealerHiddenCard = null;
let dealerHiddenRevealed = false;

let savedChips = parseInt(localStorage.getItem("chipCount"), 10);
window.chipCount = Number.isNaN(savedChips) ? 10000 : savedChips;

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

const INITIAL_DECK = [
    '1A', '2A', '3A', '4A', '5A', '6A', '7A', '8A', '9A', '10A', '11A', '12A', '13A',
    '1B', '2B', '3B', '4B', '5B', '6B', '7B', '8B', '9B', '10B', '11B', '12B', '13B',
    '1C', '2C', '3C', '4C', '5C', '6C', '7C', '8C', '9C', '10C', '11C', '12C', '13C',
    '1D', '2D', '3D', '4D', '5D', '6D', '7D', '8D', '9D', '10D', '11D', '12D', '13D'
];

let cards = [...INITIAL_DECK];
const hiddenCardImage = `<img id="dealerHiddenImg" src="../carteHard/back.png" alt="Hidden Card">`;

function saveInventory() {
    localStorage.setItem("blackMarketInventory", JSON.stringify(inventory));
    renderBlackMarketHud();
}

function renderBlackMarketHud() {
    const tags = [];
    if (inventory.xray > 0) tags.push(`<span class="bmTag">🕶️ X-Ray: ${inventory.xray}</span>`);
    if (inventory.bribe > 0) tags.push(`<span class="bmTag">💸 Bribe: ${inventory.bribe}</span>`);
    if (inventory.vipHands > 0) tags.push(`<span class="bmTag">🪪 VIP 3x: ${inventory.vipHands} hands</span>`);
    if (inventory.ace > 0) tags.push(`<span class="bmTag">🃏 Ace Sleeve: ${inventory.ace}</span>`);
    if (inventory.sharkDebt > 0) tags.push(`<span class="bmTag debt">🦈 Shark Debt: ${inventory.sharkDebt} chips</span>`);

    bmHud.innerHTML = tags.join("");
    aceSleeveButton.textContent = `🃏 Use Ace (${inventory.ace})`;
    aceSleeveButton.disabled = !(gameInProgress && inventory.ace > 0);
}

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

function saveChips() {
    localStorage.setItem("chipCount", chipCount);
    chipCountDisplay.textContent = chipCount;
    updateChipsVisuals();
}

function setControlsState({ canBet, canPlay }) {
    document.getElementById("placeBetButton").disabled = !canBet;
    document.getElementById("placeAllButton").disabled = !canBet;
    document.getElementById("clearBetButton").disabled = !canBet;
    document.getElementById("hitButton").disabled = !canPlay;
    document.getElementById("standButton").disabled = !canPlay;
    aceSleeveButton.disabled = !(canPlay && inventory.ace > 0);
}

saveChips();
renderBlackMarketHud();
setControlsState({ canBet: true, canPlay: false });

function addChipToBet(value) {
    if (gameInProgress) {
        message.textContent = "Finish the current hand before changing your bet.";
        return;
    }

    if (chipCount < value) {
        message.textContent = "You don't have enough chips for that pile!";
        return;
    }

    message.textContent = "";
    chipCount -= value;
    currentBet += value;

    betCountDisplay.textContent = currentBet;
    document.getElementById("bet").value = currentBet;
    saveChips();
}

function clearBet() {
    if (gameInProgress || currentBet === 0) return;

    chipCount += currentBet;
    currentBet = 0;

    betCountDisplay.textContent = "0";
    document.getElementById("bet").value = "1";
    message.textContent = "";
    saveChips();
}

function placeAll() {
    if (gameInProgress) return;
    if (chipCount <= 0 && currentBet <= 0) {
        message.textContent = "You don't have any chips to place a bet.";
        return;
    }

    currentBet += chipCount;
    chipCount = 0;
    betCountDisplay.textContent = currentBet;
    document.getElementById("bet").value = currentBet;
    saveChips();
    placeBet();
}

function resetGame() {
    dealerHand = 0;
    playerHand = 0;
    currentBet = 0;
    gameInProgress = false;
    dealerHiddenCard = null;
    dealerHiddenRevealed = false;
    chipCount = 10000;

    saveChips();
    betCountDisplay.textContent = "0";
    document.getElementById("bet").value = "1";
    dealerCardsContainer.innerHTML = "";
    playerCardsContainer.innerHTML = "";
    dealerHandValue.textContent = "0";
    playerHandValue.textContent = "0";
    message.textContent = "";
    cards = [...INITIAL_DECK];

    setControlsState({ canBet: true, canPlay: false });
}

function onceLost() {
    dealerHand = 0;
    playerHand = 0;
    currentBet = 0;
    gameInProgress = false;
    dealerHiddenCard = null;
    dealerHiddenRevealed = false;

    saveChips();
    renderBlackMarketHud();
    betCountDisplay.textContent = "0";
    dealerCardsContainer.innerHTML = "";
    playerCardsContainer.innerHTML = "";
    dealerHandValue.textContent = "0";
    playerHandValue.textContent = "0";
    message.textContent = "";

    setControlsState({ canBet: true, canPlay: false });

    if (chipCount === 0) {
        message.textContent = "You can no longer play in this condition.";
        message.style.opacity = "1";

        setTimeout(() => {
            message.style.opacity = "0";
            setTimeout(() => {
                message.textContent = "You don't have any chips, Go Back and buy more.";
                message.style.opacity = "1";
            }, 1000);
        }, 2000);
    }
}

function drawCard() {
    if (cards.length === 0) {
        cards = [...INITIAL_DECK];
    }
    const idx = Math.floor(Math.random() * cards.length);
    const cardValue = cards[idx];
    cards.splice(idx, 1);
    return cardValue;
}

function getCardPoints(cardValue, currentHand) {
    const val = parseInt(cardValue, 10);
    if (val > 10) return 10;
    if (val === 1) {
        return currentHand + 11 <= 21 ? 11 : 1;
    }
    return val;
}

function applySharkDebtPayment() {
    if (inventory.sharkDebt <= 0 || chipCount <= 0) return "";

    const installment = Math.min(100, inventory.sharkDebt, chipCount);
    chipCount -= installment;
    inventory.sharkDebt -= installment;
    saveChips();
    saveInventory();

    return ` (Shark took ${installment} chips for debt)`;
}

function placeBet() {
    const inputVal = parseInt(document.getElementById("bet").value, 10);

    if (currentBet === 0) {
        if (Number.isNaN(inputVal) || inputVal <= 0) {
            message.textContent = "Please enter a valid bet or click a chip pile.";
            return;
        }
        if (inputVal > chipCount) {
            message.textContent = "You don't have enough chips to place that bet.";
            return;
        }
        chipCount -= inputVal;
        currentBet = inputVal;
        saveChips();
    }

    const debtNotice = applySharkDebtPayment();

    gameInProgress = true;
    betCountDisplay.textContent = currentBet;
    setControlsState({ canBet: false, canPlay: true });

    playerCardsContainer.innerHTML = "";
    dealerCardsContainer.innerHTML = "";
    playerHand = 0;
    dealerHand = 0;

    for (let i = 0; i < 2; i++) {
        const cardValue = drawCard();
        playerHand += getCardPoints(cardValue, playerHand);
        playerHandValue.textContent = playerHand;
        playerCardsContainer.innerHTML += `<img src="../carteHard/${cardValue}.png" alt="Card ${cardValue}">`;
    }

    const dealerCardValue = drawCard();
    dealerHand += getCardPoints(dealerCardValue, dealerHand);
    dealerCardsContainer.innerHTML += `<img src="../carteHard/${dealerCardValue}.png" alt="Card ${dealerCardValue}">`;

    dealerHiddenCard = drawCard();

    if (inventory.xray > 0) {
        inventory.xray -= 1;
        saveInventory();
        dealerHiddenRevealed = true;
        dealerHand += getCardPoints(dealerHiddenCard, dealerHand);
        dealerHandValue.textContent = dealerHand;
        dealerCardsContainer.innerHTML += `<img id="dealerHiddenImg" class="xrayCard" src="../carteHard/${dealerHiddenCard}.png" alt="X-Ray Card ${dealerHiddenCard}">`;
        message.textContent = `🕶️ X-Ray Glasses revealed dealer's card!${debtNotice}`;
    } else {
        dealerHiddenRevealed = false;
        dealerHandValue.textContent = dealerHand;
        dealerCardsContainer.innerHTML += hiddenCardImage;
        message.textContent = debtNotice ? debtNotice.trim() : "";
    }
}

function handlePlayerCardDrawn(cardValue, fromSleeve = false) {
    const gainedPoints = getCardPoints(cardValue, playerHand);
    playerHand += gainedPoints;
    playerHandValue.textContent = playerHand;

    const img = document.createElement("img");
    img.src = `../carteHard/${cardValue}.png`;
    img.alt = `Card ${cardValue}`;
    if (fromSleeve) img.classList.add("xrayCard");
    playerCardsContainer.appendChild(img);

    if (playerHand > 21) {
        if (inventory.bribe > 0) {
            inventory.bribe -= 1;
            saveInventory();

            playerHand -= gainedPoints;
            playerHandValue.textContent = playerHand;
            playerCardsContainer.removeChild(img);
            message.textContent = "💸 Bribe used! The dealer hid your bust card!";
            return;
        }

        message.textContent = "BUSTED! You lose!";
        setControlsState({ canBet: false, canPlay: false });
        setTimeout(() => {
            onceLost();
        }, 2000);
    }
}

function hit() {
    if (!gameInProgress) return;
    const cardValue = drawCard();
    handlePlayerCardDrawn(cardValue, false);
}

function useAceInSleeve() {
    if (!gameInProgress || inventory.ace <= 0) return;

    inventory.ace -= 1;
    saveInventory();
    message.textContent = "🃏 Ace in the Sleeve played!";
    handlePlayerCardDrawn("1A", true);
}

async function stand() {
    if (!gameInProgress) return;
    setControlsState({ canBet: false, canPlay: false });

    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    if (dealerHiddenCard && !dealerHiddenRevealed) {
        const hiddenImgEl = document.getElementById("dealerHiddenImg");
        if (hiddenImgEl) {
            hiddenImgEl.src = `../carteHard/${dealerHiddenCard}.png`;
        }
        dealerHand += getCardPoints(dealerHiddenCard, dealerHand);
        dealerHandValue.textContent = dealerHand;
        await delay(800);
    }

    while (dealerHand < 17) {
        const cardValue = drawCard();
        dealerHand += getCardPoints(cardValue, dealerHand);
        dealerHandValue.textContent = dealerHand;
        dealerCardsContainer.innerHTML += `<img src="../carteHard/${cardValue}.png" alt="Card ${cardValue}">`;
        await delay(1000);
    }

    if (dealerHand > 21 || playerHand > dealerHand) {
        if (inventory.vipHands > 0) {
            inventory.vipHands -= 1;
            saveInventory();
            chipCount += currentBet * 3;
            message.textContent = "🪪 VIP 3x WIN! Triple payout!";
        } else {
            chipCount += currentBet * 2;
            message.textContent = "You win!";
        }
    } else if (playerHand === dealerHand) {
        message.textContent = "It's a tie!";
        chipCount += currentBet;
    } else {
        message.textContent = "Dealer wins!";
    }

    saveChips();

    setTimeout(() => {
        onceLost();
    }, 2000);
}