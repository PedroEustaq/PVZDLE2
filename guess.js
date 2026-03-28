import { plants } from "./infoPlantas.js";

const plantInput = document.getElementById("plantInput");
const suggestions = document.getElementById("suggestions");
const guessRows = document.getElementById("guessRows");
const guessForm = document.getElementById("guessForm");
const plantShadowImage = document.getElementById("plantfoodImage");
const guessTitle = document.getElementById("plantfoodTitle");
const guessSubtitle = document.getElementById("plantfoodSubtitle");
const languageToggle = document.getElementById("languageToggle");
const languageMenu = document.getElementById("languageMenu");
const currentLanguageIcon = document.getElementById("currentLanguageIcon");
const languageOptions = document.querySelectorAll(".language-option");
const headerIcon = document.getElementById("plantfoodHeaderIcon");
const headerName = document.getElementById("plantfoodHeaderName");
const translationData = await fetch("./traducao.json").then((response) => response.json());

const LANGUAGE_STORAGE_KEY = "pvzdle-language";
const SHADOW_SCALE_STEPS = [3.5, 3.3, 3.1, 2.8, 2.5, 2.2, 2.1, 2];
const SHADOW_TRANSLATE_LIMIT = 26;

const supportedLanguages = {
    english: {
        label: "English",
        htmlLang: "en",
        flag: "svgsBandeiras/twemoji_flag-united-states.svg",
        placeholder: "Ex: Peashooter",
        title: "Which plant is this shadow?",
        subtitle: "Each mistake shrinks the silhouette and makes it easier.",
        headers: ["Plant", "Name"],
        empty: "Your guesses will appear here.",
        won: "Correct. The shadow belongs to {plant}.",
        alreadyTried: "You already tried {plant}.",
        invalid: "Choose a valid plant from the list."
    },
    brazilian_portuguese: {
        label: "Portugues do Brasil",
        htmlLang: "pt-BR",
        flag: "svgsBandeiras/twemoji_flag-brazil.svg",
        placeholder: "Ex: Disparervilha",
        title: "Que planta e esta sombra?",
        subtitle: "Cada erro diminui a silhueta e facilita descobrir.",
        headers: ["Planta", "Nome"],
        empty: "Suas tentativas vao aparecer aqui.",
        won: "Acertou. A sombra era da planta {plant}.",
        alreadyTried: "Voce ja tentou {plant}.",
        invalid: "Escolha uma planta valida da lista."
    },
    spanish: {
        label: "Espanol",
        htmlLang: "es",
        flag: "svgsBandeiras/twemoji_flag-spain.svg",
        placeholder: "Ej: Lanzaguisantes",
        title: "Que planta es esta sombra?",
        subtitle: "Cada error reduce la silueta y hace mas facil adivinar.",
        headers: ["Planta", "Nombre"],
        empty: "Tus intentos apareceran aqui.",
        won: "Correcto. La sombra era de {plant}.",
        alreadyTried: "Ya probaste con {plant}.",
        invalid: "Elige una planta valida de la lista."
    },
    french: {
        label: "Francais",
        htmlLang: "fr",
        flag: "svgsBandeiras/twemoji_flag-france.svg",
        placeholder: "Ex : Pisto-pois",
        title: "Quelle plante correspond a cette ombre ?",
        subtitle: "Chaque erreur reduit la silhouette et aide a deviner.",
        headers: ["Plante", "Nom"],
        empty: "Vos essais apparaitront ici.",
        won: "Correct. L'ombre etait celle de {plant}.",
        alreadyTried: "Vous avez deja essaye {plant}.",
        invalid: "Choisissez une plante valide dans la liste."
    },
    german: {
        label: "Deutsch",
        htmlLang: "de",
        flag: "svgsBandeiras/twemoji_flag-germany.svg",
        placeholder: "Bsp.: Erbsenkanone",
        title: "Welche Pflanze ist dieser Schatten?",
        subtitle: "Jeder Fehler verkleinert die Silhouette und macht es leichter.",
        headers: ["Pflanze", "Name"],
        empty: "Deine Versuche erscheinen hier.",
        won: "Richtig. Der Schatten gehoert zu {plant}.",
        alreadyTried: "{plant} hast du bereits versucht.",
        invalid: "Waehle eine gueltige Pflanze aus der Liste."
    },
    italian: {
        label: "Italiano",
        htmlLang: "it",
        flag: "svgsBandeiras/twemoji_flag-italy.svg",
        placeholder: "Es: Sparasemi",
        title: "Quale pianta e questa ombra?",
        subtitle: "Ogni errore rimpicciolisce la sagoma e aiuta a capirla.",
        headers: ["Pianta", "Nome"],
        empty: "I tuoi tentativi compariranno qui.",
        won: "Corretto. L'ombra era di {plant}.",
        alreadyTried: "Hai gia provato con {plant}.",
        invalid: "Scegli una pianta valida dall'elenco."
    },
    japanese: {
        label: "Japanese",
        htmlLang: "ja",
        flag: "svgsBandeiras/twemoji_flag-japan.svg",
        placeholder: "Ex: Peashooter",
        title: "Which plant is this shadow?",
        subtitle: "Each mistake shrinks the silhouette and makes it easier.",
        headers: ["Plant", "Name"],
        empty: "Your guesses will appear here.",
        won: "Correct. The shadow belongs to {plant}.",
        alreadyTried: "You already tried {plant}.",
        invalid: "Choose a valid plant from the list."
    }
};

const guessablePlants = Object.entries(plants)
    .filter(([, data]) => data.shadowImage && data.perfil)
    .map(([name, data]) => ({
        name,
        profilePath: data.perfil,
        shadowImage: data.shadowImage
    }));

const guessedPlants = new Set();
let currentLanguage = "english";
let secretPlantName = null;
let gameWon = false;
let currentShadowOffset = { x: 0, y: 0 };

function getSavedLanguage() {
    try {
        const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
        return supportedLanguages[savedLanguage] ? savedLanguage : "english";
    } catch {
        return "english";
    }
}

function getLocalizedPlantName(englishName) {
    return translationData[englishName]?.nomes?.[currentLanguage] || englishName;
}

function getEnglishPlantName(searchValue) {
    const normalizedSearch = searchValue.trim().toLowerCase();

    if (!normalizedSearch) {
        return null;
    }

    for (const { name } of guessablePlants) {
        const localizedName = getLocalizedPlantName(name).toLowerCase();

        if (name.toLowerCase() === normalizedSearch || localizedName === normalizedSearch) {
            return name;
        }
    }

    return null;
}

function closeSuggestions() {
    suggestions.classList.remove("is-open");
}

function renderSuggestions(list) {
    suggestions.innerHTML = list.map((plant) => `
        <button type="button" class="packet-suggestion" data-name="${plant.name}">
            <img src="${plant.profilePath}" alt="${getLocalizedPlantName(plant.name)}">
        </button>
    `).join("");

    suggestions.classList.toggle("is-open", list.length > 0);
}

function filterPlants(value) {
    const typedValue = value.trim().toLowerCase();

    if (!typedValue) {
        suggestions.innerHTML = "";
        closeSuggestions();
        return;
    }

    const filteredPlants = guessablePlants.filter((plant) => {
        const localizedName = getLocalizedPlantName(plant.name).toLowerCase();
        return plant.name.toLowerCase().includes(typedValue) || localizedName.includes(typedValue);
    });

    renderSuggestions(filteredPlants);
}

function openLanguageMenu() {
    languageMenu.classList.add("is-open");
    languageToggle.setAttribute("aria-expanded", "true");
}

function closeLanguageMenu() {
    languageMenu.classList.remove("is-open");
    languageToggle.setAttribute("aria-expanded", "false");
}

function formatCopy(template, plantName) {
    return template.replace("{plant}", getLocalizedPlantName(plantName));
}

function pickShadowPosition() {
    const nextOffset = {
        x: Math.round((Math.random() * 2 - 1) * SHADOW_TRANSLATE_LIMIT),
        y: Math.round((Math.random() * 2 - 1) * SHADOW_TRANSLATE_LIMIT)
    };

    currentShadowOffset = nextOffset;
    return nextOffset;
}

function updateShadowReveal() {
    const mistakeCount = gameWon ? SHADOW_SCALE_STEPS.length - 1 : Math.min(guessedPlants.size, SHADOW_SCALE_STEPS.length - 1);
    const currentScale = SHADOW_SCALE_STEPS[mistakeCount];
    const brightness = gameWon ? 1 : 0;
    const grayscale = gameWon ? 0 : 1;

    plantShadowImage.style.transform = `translate(${currentShadowOffset.x}px, ${currentShadowOffset.y}px) scale(${currentScale})`;
    plantShadowImage.style.filter = `brightness(${brightness}) grayscale(${grayscale}) contrast(1.2)`;
    plantShadowImage.style.opacity = "1";
}

function renderEmptyState() {
    guessRows.innerHTML = `<div class="empty-row"><div class="empty-row-content">${supportedLanguages[currentLanguage].empty}</div></div>`;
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
    guessTitle.textContent = languageConfig.title;
    guessSubtitle.textContent = gameWon && secretPlantName
        ? formatCopy(languageConfig.won, secretPlantName)
        : languageConfig.subtitle;
    currentLanguageIcon.src = languageConfig.flag;
    currentLanguageIcon.alt = languageConfig.label;
    headerIcon.textContent = languageConfig.headers[0];
    headerName.textContent = languageConfig.headers[1];

    languageOptions.forEach((option) => {
        option.classList.toggle("is-active", option.dataset.language === languageKey);
    });

    guessRows.querySelectorAll(".guess-row [data-plant-name]").forEach((cell) => {
        const plantName = cell.dataset.plantName;
        const row = cell.closest(".guess-row");
        const nameLabel = row?.querySelector(".plantfood-name");

        if (nameLabel) {
            nameLabel.textContent = getLocalizedPlantName(plantName);
        }
    });

    if (guessRows.querySelector(".empty-row")) {
        renderEmptyState();
    }
}

function registerGuess(plantName) {
    if (!plantName) {
        guessSubtitle.textContent = supportedLanguages[currentLanguage].invalid;
        return;
    }

    if (gameWon) {
        return;
    }

    if (guessedPlants.has(plantName)) {
        guessSubtitle.textContent = formatCopy(supportedLanguages[currentLanguage].alreadyTried, plantName);
        return;
    }

    const candidate = guessablePlants.find((entry) => entry.name === plantName);

    if (!candidate) {
        guessSubtitle.textContent = supportedLanguages[currentLanguage].invalid;
        return;
    }

    guessedPlants.add(plantName);

    if (guessRows.querySelector(".empty-row")) {
        guessRows.innerHTML = "";
    }

    const isMatch = plantName === secretPlantName;
    const row = document.createElement("div");
    row.className = "guess-row guess-row--plantfood";
    row.innerHTML = `
        <div class="name-cell ${isMatch ? "is-match" : "is-miss"}" data-plant-name="${plantName}">
            <img src="${candidate.profilePath}" alt="${getLocalizedPlantName(plantName)}">
        </div>
        <div class="stat-cell plantfood-name-cell ${isMatch ? "is-match" : "is-miss"}">
            <span class="plantfood-name">${getLocalizedPlantName(plantName)}</span>
        </div>
    `;
    guessRows.prepend(row);

    gameWon = isMatch;
    if (!isMatch) {
        pickShadowPosition();
    }
    guessSubtitle.textContent = isMatch
        ? formatCopy(supportedLanguages[currentLanguage].won, plantName)
        : supportedLanguages[currentLanguage].subtitle;
    updateShadowReveal();
    plantInput.value = "";
    closeSuggestions();
}

function pickSecretPlant() {
    if (guessablePlants.length === 0) {
        guessTitle.textContent = "No shadow plants found.";
        guessSubtitle.textContent = "Add shadowImage entries to infoPlantas.js before using this page.";
        plantInput.disabled = true;
        return;
    }

    const randomIndex = Math.floor(Math.random() * guessablePlants.length);
    const secretEntry = guessablePlants[randomIndex];
    secretPlantName = secretEntry.name;
    pickShadowPosition();
    plantShadowImage.classList.add("is-hidden");
    plantShadowImage.src = secretEntry.shadowImage;
    plantShadowImage.alt = "Hidden plant shadow";
}

plantShadowImage.addEventListener("load", () => {
    updateShadowReveal();
    plantShadowImage.classList.remove("is-hidden");
});

plantShadowImage.addEventListener("dragstart", (event) => {
    event.preventDefault();
});

plantShadowImage.addEventListener("contextmenu", (event) => {
    event.preventDefault();
});

plantInput.addEventListener("input", () => {
    filterPlants(plantInput.value);
});

guessForm.addEventListener("submit", (event) => {
    event.preventDefault();
    registerGuess(getEnglishPlantName(plantInput.value));
});

suggestions.addEventListener("click", (event) => {
    const button = event.target.closest(".packet-suggestion[data-name]");

    if (!button) {
        return;
    }

    plantInput.value = getLocalizedPlantName(button.dataset.name);
    registerGuess(button.dataset.name);
});

languageToggle.addEventListener("click", () => {
    if (languageMenu.classList.contains("is-open")) {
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

document.addEventListener("click", (event) => {
    if (!event.target.closest(".input-stack")) {
        closeSuggestions();
    }

    if (!event.target.closest(".MudarIdioma")) {
        closeLanguageMenu();
    }
});

pickSecretPlant();
renderEmptyState();
applyLanguage(getSavedLanguage());
