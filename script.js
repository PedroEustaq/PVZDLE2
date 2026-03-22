import { plants } from "./infoPlantas.js";
import { mints } from "./infoMentas.js";
import { infoMentasDubladas } from "./infoMentasDubladas.js";

const plantInput = document.getElementById("plantInput");
const suggestions = document.getElementById("suggestions");
const guessRows = document.getElementById("guessRows");
const languageToggle = document.getElementById("languageToggle");
const languageMenu = document.getElementById("languageMenu");
const currentLanguageIcon = document.getElementById("currentLanguageIcon");
const guessButton = document.getElementById("guessButton");
const guessForm = document.getElementById("guessForm");
const guessHeaderCells = document.querySelectorAll(".guess-header [data-header-index]");
const languageOptions = document.querySelectorAll(".language-option");
const nomesDasPlantas = Object.keys(plants);
const plantaSecreta = nomesDasPlantas[Math.floor(Math.random() * nomesDasPlantas.length)];
const translationData = await fetch("./traducao.json").then((response) => response.json());
const worldTranslationData = await fetch("./traducaoMundos.json").then((response) => response.json());
const LANGUAGE_STORAGE_KEY = "pvzdle-language";

const supportedLanguages = {
    english: {
        label: "English",
        htmlLang: "en",
        flag: "svgsBandeiras/twemoji_flag-united-states.svg",
        placeholder: "Ex: Peashooter",
        button: "Guess",
        headers: ["Plant", "Price", "Range", "Recharge", "Family", "World", "Damage"]
    },
    brazilian_portuguese: {
        label: "Português do Brasil",
        htmlLang: "pt-BR",
        flag: "svgsBandeiras/twemoji_flag-brazil.svg",
        placeholder: "Ex: Disparervilha",
        button: "Tentar",
        headers: ["Planta", "Preço", "Alcance", "Recarga", "Família", "Mundo", "Dano"]
    },
    spanish: {
        label: "Español",
        htmlLang: "es",
        flag: "svgsBandeiras/twemoji_flag-spain.svg",
        placeholder: "Ej: Lanzaguisantes",
        button: "Intentar",
        headers: ["Planta", "Costo", "Alcance", "Recarga", "Familia", "Mundo", "Daño"]
    },
    french: {
        label: "Français",
        htmlLang: "fr",
        flag: "svgsBandeiras/twemoji_flag-france.svg",
        placeholder: "Ex : Pisto-pois",
        button: "Essayer",
        headers: ["Plante", "Coût", "Portée", "Recharge", "Famille", "Monde", "Dégâts"]
    },
    german: {
        label: "Deutsch",
        htmlLang: "de",
        flag: "svgsBandeiras/twemoji_flag-germany.svg",
        placeholder: "Bsp.: Erbsenkanone",
        button: "Raten",
        headers: ["Pflanze", "Preis", "Reichweite", "Aufladung", "Familie", "Welt", "Schaden"]
    },
    italian: {
        label: "Italiano",
        htmlLang: "it",
        flag: "svgsBandeiras/twemoji_flag-italy.svg",
        placeholder: "Es: Sparasemi",
        button: "Prova",
        headers: ["Pianta", "Costo", "Portata", "Ricarica", "Famiglia", "Mondo", "Danno"]
    },
    japanese: {
        label: "日本語",
        htmlLang: "ja",
        flag: "svgsBandeiras/twemoji_flag-japan.svg",
        placeholder: "例: ピーシューター",
        button: "決定",
        headers: ["植物", "コスト", "範囲", "再使用", "ファミリー", "ワールド", "ダメージ"]
    }
};

let currentLanguage = "english";
const extraWorldTranslations = {
    "Player's House": {
        english: "Player's House",
        brazilian_portuguese: "Casa do Jogador",
        spanish: "Casa del jugador",
        french: "Maison du joueur",
        german: "Haus des Spielers",
        italian: "Casa del giocatore",
        japanese: "Player's House"
    },
    Tutorial: {
        english: "Tutorial",
        brazilian_portuguese: "Tutorial",
        spanish: "Tutorial",
        french: "Tutoriel",
        german: "Tutorial",
        italian: "Tutoriale",
        japanese: "Tutorial"
    }
};
const mintTranslations = {
    "Ail-mint": {
        english: "Ail-mint",
        brazilian_portuguese: "Alho-menta",
        spanish: "Ajo-menta",
        french: "Ail-menthe",
        german: "Knoblauch-Mint",
        italian: "Aglio-menta",
        japanese: "ガーリックミント"
    },
    "Appease-mint": {
        english: "Appease-mint",
        brazilian_portuguese: "Apazigua-menta",
        spanish: "Apacigua-menta",
        french: "Apaise-menthe",
        german: "Besänftigungs-Mint",
        italian: "Calma-menta",
        japanese: "アピーズミント"
    },
    "Arma-mint": {
        english: "Arma-mint",
        brazilian_portuguese: "Arma-menta",
        spanish: "Arma-menta",
        french: "Arma-menthe",
        german: "Waffen-Mint",
        italian: "Arma-menta",
        japanese: "アルマミント"
    },
    "Bombard-mint": {
        english: "Bombard-mint",
        brazilian_portuguese: "Bombardeio-menta",
        spanish: "Bombardeo-menta",
        french: "Bombarde-menthe",
        german: "Bombardierungs-Mint",
        italian: "Bombarda-menta",
        japanese: "ボンバードミント"
    },
    "Conceal-mint": {
        english: "Conceal-mint",
        brazilian_portuguese: "Oculta-menta",
        spanish: "Oculta-menta",
        french: "Dissimule-menthe",
        german: "Versteck-Mint",
        italian: "Occulta-menta",
        japanese: "コンシールミント"
    },
    "Contain-mint": {
        english: "Contain-mint",
        brazilian_portuguese: "Contem-menta",
        spanish: "Conten-menta",
        french: "Contient-menthe",
        german: "Eindämmungs-Mint",
        italian: "Contieni-menta",
        japanese: "コンテインミント"
    },
    "Enchant-mint": {
        english: "Enchant-mint",
        brazilian_portuguese: "Encanta-menta",
        spanish: "Encanta-menta",
        french: "Enchante-menthe",
        german: "Verzauberungs-Mint",
        italian: "Incanta-menta",
        japanese: "エンチャントミント"
    },
    "Enforce-mint": {
        english: "Enforce-mint",
        brazilian_portuguese: "Impulsiona-menta",
        spanish: "Refuerza-menta",
        french: "Renforce-menthe",
        german: "Verstärkungs-Mint",
        italian: "Rinforza-menta",
        japanese: "エンフォースミント"
    },
    "Enlighten-mint": {
        english: "Enlighten-mint",
        brazilian_portuguese: "Ilumina-menta",
        spanish: "Ilumina-menta",
        french: "Illumine-menthe",
        german: "Erleuchtungs-Mint",
        italian: "Illumina-menta",
        japanese: "エンライトミント"
    },
    "Fila-mint": {
        english: "Fila-mint",
        brazilian_portuguese: "Dispara-menta",
        spanish: "Fila-menta",
        french: "Fila-menthe",
        german: "Reihen-Mint",
        italian: "Fila-menta",
        japanese: "フィラミント"
    },
    "Pepper-mint": {
        english: "Pepper-mint",
        brazilian_portuguese: "Pimenta-menta",
        spanish: "Pimienta-menta",
        french: "Piment-menthe",
        german: "Pfeffer-Mint",
        italian: "Pepe-menta",
        japanese: "ペッパーミント"
    },
    "Reinforce-mint": {
        english: "Reinforce-mint",
        brazilian_portuguese: "Reforca-menta",
        spanish: "Refuerza-menta",
        french: "Renfort-menthe",
        german: "Verteidigungs-Mint",
        italian: "Rinforza-menta",
        japanese: "リーインフォースミント"
    },
    "Spear-mint": {
        english: "Spear-mint",
        brazilian_portuguese: "Lanca-menta",
        spanish: "Lanza-menta",
        french: "Lance-menthe",
        german: "Speer-Mint",
        italian: "Lancia-menta",
        japanese: "スピアミント"
    },
    "Winter-mint": {
        english: "Winter-mint",
        brazilian_portuguese: "Inverno-menta",
        spanish: "Invierno-menta",
        french: "Hiver-menthe",
        german: "Winter-Mint",
        italian: "Inverno-menta",
        japanese: "ウィンターミント"
    }
};
const tableTooltip = document.createElement("div");
tableTooltip.className = "table-tooltip";
document.body.appendChild(tableTooltip);
let activeTooltipTarget = null;

function getSavedLanguage() {
    try {
        const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
        return supportedLanguages[savedLanguage] ? savedLanguage : "english";
    } catch {
        return "english";
    }
}

function getTranslationEntry(englishName) {
    return translationData[englishName] ?? null;
}

function getLocalizedPlantName(englishName) {
    const translationEntry = getTranslationEntry(englishName);
    const localizedName = translationEntry?.nomes?.[currentLanguage];
    return localizedName || englishName;
}

function getLocalizedWorldName(worldName) {
    if (!worldName) {
        return "";
    }

    const translationEntry = worldTranslationData[worldName];

    if (translationEntry?.nomes?.[currentLanguage]) {
        return translationEntry.nomes[currentLanguage];
    }

    return extraWorldTranslations[worldName]?.[currentLanguage] || worldName;
}

function getLocalizedMintName(mintName) {
    if (!mintName) {
        return "";
    }

    return infoMentasDubladas[mintName]?.nomes?.[currentLanguage] || mintName;
}

function getTooltipText(target) {
    if (target.dataset.plantName) {
        return getLocalizedPlantName(target.dataset.plantName);
    }

    if (target.dataset.worldName) {
        return getLocalizedWorldName(target.dataset.worldName);
    }

    if (target.dataset.mintName) {
        return getLocalizedMintName(target.dataset.mintName);
    }

    return "";
}

function positionTooltip(target) {
    const rect = target.getBoundingClientRect();
    const tooltipRect = tableTooltip.getBoundingClientRect();
    const top = window.scrollY + rect.top - tooltipRect.height - 10;
    const left = window.scrollX + rect.left + (rect.width / 2) - (tooltipRect.width / 2);
    const maxLeft = window.scrollX + document.documentElement.clientWidth - tooltipRect.width - 8;
    const safeLeft = Math.max(window.scrollX + 8, Math.min(left, maxLeft));
    const safeTop = top < window.scrollY + 8 ? window.scrollY + rect.bottom + 10 : top;

    tableTooltip.style.top = `${safeTop}px`;
    tableTooltip.style.left = `${safeLeft}px`;
}

function showTooltip(target) {
    const tooltipText = getTooltipText(target);

    if (!tooltipText) {
        hideTooltip();
        return;
    }

    activeTooltipTarget = target;
    tableTooltip.textContent = tooltipText;
    tableTooltip.classList.add("is-visible");
    positionTooltip(target);
}

function hideTooltip() {
    activeTooltipTarget = null;
    tableTooltip.classList.remove("is-visible");
}

function getEnglishPlantName(searchValue) {
    const normalizedSearch = searchValue.trim().toLowerCase();

    if (!normalizedSearch) {
        return null;
    }

    for (let i = 0; i < nomesDasPlantas.length; i++) {
        const englishName = nomesDasPlantas[i];
        const localizedName = getLocalizedPlantName(englishName).toLowerCase();

        if (localizedName === normalizedSearch || englishName.toLowerCase() === normalizedSearch) {
            return englishName;
        }
    }

    return null;
}

function renderizarSugestoes(list) {
    suggestions.innerHTML = list.map((plant) => `
        <button type="button" class="packet-suggestion" data-name="${plant.nome}">
            <img src="${plant.dados.imagem}" alt="${plant.nomeLocalizado}">
        </button>
    `).join("");

    if (list.length > 0) {
        suggestions.classList.add("is-open");
    } else {
        closeSuggestions();
    }
}

function filterPlants(value) {
    const textoDigitado = value.trim().toLowerCase();
    const plantasFiltradas = [];

    for (let i = 0; i < nomesDasPlantas.length; i++) {
        const nomeDaPlanta = nomesDasPlantas[i];
        const dadosDaPlanta = plants[nomeDaPlanta];
        const nomeLocalizado = getLocalizedPlantName(nomeDaPlanta);

        if (nomeDaPlanta.toLowerCase().includes(textoDigitado) || nomeLocalizado.toLowerCase().includes(textoDigitado)) {
            plantasFiltradas.push({
                nome: nomeDaPlanta,
                nomeLocalizado,
                dados: dadosDaPlanta
            });
        }
    }

    renderizarSugestoes(plantasFiltradas);
}

function closeSuggestions() {
    suggestions.classList.remove("is-open");
}

function openLanguageMenu() {
    languageMenu.classList.add("is-open");
    languageToggle.setAttribute("aria-expanded", "true");
}

function closeLanguageMenu() {
    languageMenu.classList.remove("is-open");
    languageToggle.setAttribute("aria-expanded", "false");
}

function applyLanguage(languageKey) {
    const languageConfig = supportedLanguages[languageKey];

    if (!languageConfig) {
        return;
    }

    currentLanguage = languageKey;

    try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, languageKey);
    } catch {
        // Ignore storage failures and keep the in-memory selection.
    }

    document.documentElement.lang = languageConfig.htmlLang;
    plantInput.placeholder = languageConfig.placeholder;
    if (guessButton) {
        guessButton.textContent = languageConfig.button;
    }
    currentLanguageIcon.src = languageConfig.flag;
    currentLanguageIcon.alt = languageConfig.label;

    guessHeaderCells.forEach((cell, index) => {
        cell.textContent = languageConfig.headers[index];
    });

    languageOptions.forEach((option) => {
        option.classList.toggle("is-active", option.dataset.language === languageKey);
    });

    if (activeTooltipTarget) {
        showTooltip(activeTooltipTarget);
    }

    plantInput.value = "";
    closeSuggestions();
}

function pegarImagemDoMundo(nomeDoMundo) {
    if (nomeDoMundo === "Ancient Egypt") {
        return "Worlds/Ancient_Egypt_world_map_icon.webp";
    } else if (nomeDoMundo === "Pirate Seas") {
        return "Worlds/Pirate_Seas_World_Map_Icon.webp";
    } else if (nomeDoMundo === "Wild West") {
        return "Worlds/Wild_West_World_Map_Icon.webp";
    } else if (nomeDoMundo === "Frostbite Caves") {
        return "Worlds/Frostbite_Caves_World_Map_Icon.webp";
    } else if (nomeDoMundo === "Lost City") {
        return "Worlds/Lost_City_World_Map_Icon.webp";
    } else if (nomeDoMundo === "Far Future") {
        return "Worlds/Far_Future_World_Map_Icon.webp";
    } else if (nomeDoMundo === "Dark Ages") {
        return "Worlds/Nomoondarkages.webp";
    } else if (nomeDoMundo === "Neon Mixtape Tour") {
        return "Worlds/Neon_Mixtape_Tour.webp";
    } else if (nomeDoMundo === "Jurassic Marsh") {
        return "Worlds/No_White_Edge_Jurassic_Marsh.webp";
    } else if (nomeDoMundo === "Big Wave Beach") {
        return "Worlds/Big_Wave_Beach_World_Map_Icon.webp";
    } else if (nomeDoMundo === "Modern Day") {
        return "Worlds/Modern_Day_World_Map_Icon.webp";
    }

    return null;
}

function pegarImagemDaMenta(nomeDaMenta) {
    if (nomeDaMenta === "Ail-mint") {
        return mints["Ail-mint"].imagem;
    } else if (nomeDaMenta === "Appease-mint") {
        return mints["Appease-mint"].imagem;
    } else if (nomeDaMenta === "Arma-mint") {
        return mints["Arma-mint"].imagem;
    } else if (nomeDaMenta === "Bombard-mint") {
        return mints["Bombard-mint"].imagem;
    } else if (nomeDaMenta === "Conceal-mint") {
        return mints["Conceal-mint"].imagem;
    } else if (nomeDaMenta === "Contain-mint") {
        return mints["Contain-mint"].imagem;
    } else if (nomeDaMenta === "Enchant-mint") {
        return mints["Enchant-mint"].imagem;
    } else if (nomeDaMenta === "Enforce-mint") {
        return mints["Enforce-mint"].imagem;
    } else if (nomeDaMenta === "Enlighten-mint") {
        return mints["Enlighten-mint"].imagem;
    } else if (nomeDaMenta === "Fila-mint") {
        return mints["Fila-mint"].imagem;
    } else if (nomeDaMenta === "Pepper-mint") {
        return mints["Pepper-mint"].imagem;
    } else if (nomeDaMenta === "Reinforce-mint") {
        return mints["Reinforce-mint"].imagem;
    } else if (nomeDaMenta === "Spear-mint") {
        return mints["Spear-mint"].imagem;
    } else if (nomeDaMenta === "Winter-mint") {
        return mints["Winter-mint"].imagem;
    }

    return null;
}

function pegarImagemDoAlcance(alcance) {
    if (alcance === "1x1") {
        return "Range/Single.png";
    } else if (alcance === "1x3") {
        return "Range/1x3.png";
    } else if (alcance === "3x3") {
        return "Range/3x3.png";
    } else if (alcance === "Full Board") {
        return "Range/FullBoard.png";
    } else if (alcance === "Full Line") {
        return "Range/FullLine.png";
    } else if (alcance === "Medium") {
        return "Range/Medium.png";
    } else if (alcance === "No Range") {
        return "Range/NoRange.png";
    }

    return null;
}

function pegarClasseDeSeta(valorDaTentativa, valorDaSecreta) {
    if (valorDaTentativa < valorDaSecreta) {
        return "arrow-up";
    } else if (valorDaTentativa > valorDaSecreta) {
        return "arrow-down";
    }

    return "";
}

plantInput.addEventListener("input", () => {
    filterPlants(plantInput.value);
});

languageToggle.addEventListener("click", () => {
    const isOpen = languageMenu.classList.contains("is-open");

    if (isOpen) {
        closeLanguageMenu();
    } else {
        openLanguageMenu();
    }
});

languageMenu.addEventListener("click", (event) => {
    const option = event.target.closest(".language-option[data-language]");

    if (!option) {
        return;
    }

    applyLanguage(option.dataset.language);
    closeLanguageMenu();
});

suggestions.addEventListener("click", (event) => {
    const button = event.target.closest(".packet-suggestion[data-name]");

    if (!button) {
        return;
    }

    const nomeDaPlanta = button.dataset.name;

    plantInput.value = getLocalizedPlantName(nomeDaPlanta);
    closeSuggestions();
    registrarTentativa(nomeDaPlanta);
});

guessRows.addEventListener("mouseover", (event) => {
    const tooltipTarget = event.target.closest("[data-plant-name], [data-world-name], [data-mint-name]");

    if (!tooltipTarget || !guessRows.contains(tooltipTarget)) {
        return;
    }

    showTooltip(tooltipTarget);
});

guessRows.addEventListener("mouseout", (event) => {
    const tooltipTarget = event.target.closest("[data-plant-name], [data-world-name], [data-mint-name]");
    const relatedTarget = event.relatedTarget?.closest?.("[data-plant-name], [data-world-name], [data-mint-name]") || null;

    if (!tooltipTarget || tooltipTarget === relatedTarget) {
        return;
    }

    hideTooltip();
});

guessRows.addEventListener("focusin", (event) => {
    const tooltipTarget = event.target.closest("[data-plant-name], [data-world-name], [data-mint-name]");

    if (tooltipTarget) {
        showTooltip(tooltipTarget);
    }
});

guessRows.addEventListener("focusout", () => {
    hideTooltip();
});

window.addEventListener("scroll", () => {
    if (activeTooltipTarget) {
        positionTooltip(activeTooltipTarget);
    }
}, { passive: true });

window.addEventListener("resize", () => {
    if (activeTooltipTarget) {
        positionTooltip(activeTooltipTarget);
    }
});

document.addEventListener("click", (event) => {
    const clickedInsideInput = event.target.closest(".input-stack");
    const clickedInsideLanguageMenu = event.target.closest(".MudarIdioma");

    if (!clickedInsideInput) {
        closeSuggestions();
    }

    if (!clickedInsideLanguageMenu) {
        closeLanguageMenu();
    }
});

guessForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const englishPlantName = getEnglishPlantName(plantInput.value);

    if (!englishPlantName) {
        return;
    }

    closeSuggestions();
    registrarTentativa(englishPlantName);
});

function registrarTentativa(nomeDaPlanta) {
    const dadosDaPlanta = plants[nomeDaPlanta];
    const dadosDaPlantaSecreta = plants[plantaSecreta];
    const imagemDoMundo = pegarImagemDoMundo(dadosDaPlanta.mundo);
    const imagemDaMenta = pegarImagemDaMenta(dadosDaPlanta.familiaMenta);
    const imagemDoAlcance = pegarImagemDoAlcance(dadosDaPlanta.alcance);
    const nomeLocalizado = getLocalizedPlantName(nomeDaPlanta);

    const classeNome = nomeDaPlanta === plantaSecreta ? "is-match" : "is-miss";
    const classePreco = dadosDaPlanta.precoEmSol === dadosDaPlantaSecreta.precoEmSol ? "is-match" : "is-miss";
    const classeAlcance = dadosDaPlanta.alcance === dadosDaPlantaSecreta.alcance ? "is-match" : "is-miss";
    const classeRecharge = dadosDaPlanta.recharge === dadosDaPlantaSecreta.recharge ? "is-match" : "is-miss";
    const classeFamilia = dadosDaPlanta.familiaMenta === dadosDaPlantaSecreta.familiaMenta ? "is-match" : "is-miss";
    const classeMundo = dadosDaPlanta.mundo === dadosDaPlantaSecreta.mundo ? "is-match" : "is-miss";
    const classeDano = dadosDaPlanta.dano === dadosDaPlantaSecreta.dano ? "is-match" : "is-miss";
    const classeSetaPreco = classePreco === "is-miss" ? pegarClasseDeSeta(dadosDaPlanta.precoEmSol, dadosDaPlantaSecreta.precoEmSol) : "";
    const classeSetaRecharge = classeRecharge === "is-miss" ? pegarClasseDeSeta(dadosDaPlanta.recharge, dadosDaPlantaSecreta.recharge) : "";
    const classeSetaDano = classeDano === "is-miss" ? pegarClasseDeSeta(dadosDaPlanta.dano, dadosDaPlantaSecreta.dano) : "";

    if (guessRows.querySelector(".empty-row")) {
        guessRows.innerHTML = "";
    }

    const novaLinha = document.createElement("div");
    novaLinha.classList.add("guess-row");

    novaLinha.innerHTML = `
        <div class="name-cell ${classeNome}" data-plant-name="${nomeDaPlanta}" tabindex="0"><img src="${dadosDaPlanta.perfil}" alt="${nomeLocalizado}"></div>
        <div class="stat-cell ${classePreco} ${classeSetaPreco}"><span class="cell-value">${dadosDaPlanta.precoEmSol}</span></div>
        <div class="stat-cell range-cell ${classeAlcance}">
            ${imagemDoAlcance ? `<img src="${imagemDoAlcance}" alt="${dadosDaPlanta.alcance}" title="${dadosDaPlanta.alcance}">` : ""}
           
        </div>
        <div class="stat-cell ${classeRecharge} ${classeSetaRecharge}"><span class="cell-value">${dadosDaPlanta.recharge}</span></div>
        <div class="stat-cell ${classeFamilia}"${dadosDaPlanta.familiaMenta ? ` data-mint-name="${dadosDaPlanta.familiaMenta}" tabindex="0"` : ""}>
            ${imagemDaMenta ? `<img src="${imagemDaMenta}" alt="${getLocalizedMintName(dadosDaPlanta.familiaMenta)}">` : ""}
        
        </div>
        <div class="stat-cell world-cell ${classeMundo}" data-world-name="${dadosDaPlanta.mundo}" tabindex="0">
            ${imagemDoMundo ? `<img src="${imagemDoMundo}" alt="${getLocalizedWorldName(dadosDaPlanta.mundo)}">` : ""}
        </div>
        <div class="stat-cell ${classeDano} ${classeSetaDano}"><span class="cell-value">${dadosDaPlanta.dano}</span></div>
    `;

    guessRows.prepend(novaLinha);
    plantInput.value = "";
}

applyLanguage(getSavedLanguage());
