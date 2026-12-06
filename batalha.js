// Só entra quem passou pela tela de login (checagem apenas visual, não é segurança real).
if (sessionStorage.getItem("vila-acesso") !== "ok") {
    window.location.replace("index.html");
}

const MAX_HP = 100;
const MAX_ENERGY = 100;
const SPECIAL_COST = 40;

const state = {
    heroHp: MAX_HP,
    heroEnergy: 50,
    rivalHp: MAX_HP,
    guarding: false,
    busy: false,
    over: false,
};

const $ = (selector) => document.querySelector(selector);

const els = {
    hero: $("#hero"),
    rival: $("#rival"),
    fx: $("#fx"),
    log: $("#log"),
    heroHpBar: $("#hero-hp-bar"),
    heroHpText: $("#hero-hp-text"),
    heroEnBar: $("#hero-en-bar"),
    heroEnText: $("#hero-en-text"),
    rivalHpBar: $("#rival-hp-bar"),
    rivalHpText: $("#rival-hp-text"),
    attack: $("#btn-attack"),
    guard: $("#btn-guard"),
    special: $("#btn-special"),
    result: $("#result"),
    resultTitle: $("#result-title"),
    resultText: $("#result-text"),
    restart: $("#btn-restart"),
    logout: $("#logout"),
};

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function addLog(message) {
    const item = document.createElement("li");
    item.textContent = message;
    els.log.prepend(item);
    while (els.log.children.length > 6) {
        els.log.lastElementChild.remove();
    }
}

function render() {
    els.heroHpBar.style.width = `${state.heroHp}%`;
    els.heroHpText.textContent = state.heroHp;
    els.heroEnBar.style.width = `${state.heroEnergy}%`;
    els.heroEnText.textContent = state.heroEnergy;
    els.rivalHpBar.style.width = `${state.rivalHp}%`;
    els.rivalHpText.textContent = state.rivalHp;
    els.special.disabled = state.busy || state.over || state.heroEnergy < SPECIAL_COST;
    els.attack.disabled = state.busy || state.over;
    els.guard.disabled = state.busy || state.over;
}

async function flash(element, className, ms = 360) {
    element.classList.add(className);
    await wait(ms);
    element.classList.remove(className);
}

async function showFx(type) {
    els.fx.className = "fx";
    void els.fx.offsetWidth;
    els.fx.classList.add(type);
    await wait(520);
    els.fx.className = "fx";
}

async function heroStrike(damage, fxType, message) {
    els.hero.classList.add("lunge");
    await wait(240);
    state.rivalHp = clamp(state.rivalHp - damage, 0, MAX_HP);
    addLog(message);
    render();
    await Promise.all([showFx(fxType), flash(els.rival, "hit")]);
    els.hero.classList.remove("lunge");
    await wait(200);
}

async function rivalTurn() {
    if (state.rivalHp <= 0) {
        return;
    }

    const strong = Math.random() < 0.3;
    let damage = strong ? rand(14, 20) : rand(7, 13);
    const attackName = strong ? "Maré lunar" : "golpe de cajado lunar";

    els.rival.classList.add("lunge");
    await wait(240);

    if (state.guarding) {
        damage = Math.ceil(damage / 2);
        addLog(`Kiri se protegeu! Ônix usou ${attackName} e causou só ${damage} de dano.`);
        state.guarding = false;
        els.hero.classList.remove("guard");
    } else {
        addLog(`Ônix usou ${attackName} e causou ${damage} de dano.`);
    }

    state.heroHp = clamp(state.heroHp - damage, 0, MAX_HP);
    render();
    await Promise.all([strong ? showFx("tide") : Promise.resolve(), flash(els.hero, "hit")]);
    els.rival.classList.remove("lunge");
    await wait(200);
}

function finish() {
    const won = state.rivalHp <= 0;
    state.over = true;
    (won ? els.rival : els.hero).classList.add("down");
    els.resultTitle.textContent = won ? "Vitória!" : "Derrota...";
    els.resultText.textContent = won
        ? "Kiri venceu o duelo e protegeu a vila."
        : "Ônix venceu desta vez. Treine e tente de novo.";
    els.result.hidden = false;
    els.restart.focus();
    render();
}

async function playTurn(action) {
    if (state.busy || state.over) {
        return;
    }
    state.busy = true;
    render();

    if (action === "attack") {
        state.heroEnergy = clamp(state.heroEnergy + 10, 0, MAX_ENERGY);
        await heroStrike(rand(8, 14), "wind", "Kiri acertou um golpe de cajado.");
    } else if (action === "special") {
        state.heroEnergy -= SPECIAL_COST;
        await heroStrike(rand(22, 32), "wind", "Kiri lançou a Rajada de vento!");
    } else if (action === "guard") {
        state.guarding = true;
        state.heroEnergy = clamp(state.heroEnergy + 15, 0, MAX_ENERGY);
        els.hero.classList.add("guard");
        addLog("Kiri se preparou para defender e recuperou energia.");
        render();
        await wait(400);
    }

    if (state.rivalHp > 0) {
        await rivalTurn();
    }

    state.busy = false;
    if (state.rivalHp <= 0 || state.heroHp <= 0) {
        finish();
    } else {
        render();
        els.attack.focus();
    }
}

function restart() {
    Object.assign(state, {
        heroHp: MAX_HP,
        heroEnergy: 50,
        rivalHp: MAX_HP,
        guarding: false,
        busy: false,
        over: false,
    });
    for (const fighter of [els.hero, els.rival]) {
        fighter.classList.remove("down", "hit", "guard", "lunge");
    }
    els.log.replaceChildren();
    els.result.hidden = true;
    addLog("Um novo duelo começa! Kiri encara Ônix na arena.");
    render();
    els.attack.focus();
}

els.attack.addEventListener("click", () => playTurn("attack"));
els.guard.addEventListener("click", () => playTurn("guard"));
els.special.addEventListener("click", () => playTurn("special"));
els.restart.addEventListener("click", restart);
els.logout.addEventListener("click", () => {
    sessionStorage.removeItem("vila-acesso");
    window.location.href = "index.html";
});

addLog("Kiri encara Ônix na arena. Escolha sua ação!");
render();
