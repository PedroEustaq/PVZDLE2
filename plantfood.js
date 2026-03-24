import { plants } from "./infoPlantas.js";

const plantInput = document.getElementById("plantInput");
const suggestions = document.getElementById("suggestions");
const guessRows = document.getElementById("guessRows");
const guessForm = document.getElementById("guessForm");
const plantfoodImage = document.getElementById("plantfoodImage");
const plantfoodTitle = document.getElementById("plantfoodTitle");
const plantfoodSubtitle = document.getElementById("plantfoodSubtitle");
const languageToggle = document.getElementById("languageToggle");
const languageMenu = document.getElementById("languageMenu");
const currentLanguageIcon = document.getElementById("currentLanguageIcon");
const languageOptions = document.querySelectorAll(".language-option");
const headerIcon = document.getElementById("plantfoodHeaderIcon");
const headerName = document.getElementById("plantfoodHeaderName");
const translationData = await fetch("./traducao.json").then((response) => response.json());
const LANGUAGE_STORAGE_KEY = "pvzdle-language";
const PF_REVEAL_STEPS = [
    { blur: 18, grayscale: 1, saturate: 0, brightness: 0.45 },
    { blur: 14, grayscale: 0.9, saturate: 0.2, brightness: 0.5 },
    { blur: 10, grayscale: 0.72, saturate: 0.45, brightness: 0.58 },
    { blur: 7, grayscale: 0.54, saturate: 0.7, brightness: 0.68 },
    { blur: 4, grayscale: 0.32, saturate: 0.92, brightness: 0.82 },
    { blur: 2, grayscale: 0.14, saturate: 1.04, brightness: 0.92 },
    { blur: 0, grayscale: 0, saturate: 1.1, brightness: 1 }
];

const supportedLanguages = {
    english: {
        label: "English",
        htmlLang: "en",
        flag: "svgsBandeiras/twemoji_flag-united-states.svg",
        placeholder: "Ex: Peashooter",
        title: "From which plant is this plant food?",
        subtitle: "Each guess reveals more of the image.",
        headers: ["Plant", "Name"],
        empty: "Your guesses will appear here.",
        won: "Correct. The plant food belongs to {plant}.",
        alreadyTried: "You already tried {plant}.",
        invalid: "Choose a valid plant from the list."
    },
    brazilian_portuguese: {
        label: "Portugues do Brasil",
        htmlLang: "pt-BR",
        flag: "svgsBandeiras/twemoji_flag-brazil.svg",
        placeholder: "Ex: Disparervilha",
        title: "De qual planta e esta plant food?",
        subtitle: "Cada tentativa revela mais da imagem.",
        headers: ["Planta", "Nome"],
        empty: "Suas tentativas vao aparecer aqui.",
        won: "Acertou. Esta plant food e da planta {plant}.",
        alreadyTried: "Voce ja tentou {plant}.",
        invalid: "Escolha uma planta valida da lista."
    },
    spanish: {
        label: "Espanol",
        htmlLang: "es",
        flag: "svgsBandeiras/twemoji_flag-spain.svg",
        placeholder: "Ej: Lanzaguisantes",
        title: "De que planta es este plant food?",
        subtitle: "Cada intento revela mas de la imagen.",
        headers: ["Planta", "Nombre"],
        empty: "Tus intentos apareceran aqui.",
        won: "Correcto. Este plant food pertenece a {plant}.",
        alreadyTried: "Ya probaste con {plant}.",
        invalid: "Elige una planta valida de la lista."
    },
    french: {
        label: "Francais",
        htmlLang: "fr",
        flag: "svgsBandeiras/twemoji_flag-france.svg",
        placeholder: "Ex : Pisto-pois",
        title: "De quelle plante provient ce plant food ?",
        subtitle: "Chaque essai revele un peu plus l'image.",
        headers: ["Plante", "Nom"],
        empty: "Vos essais apparaitront ici.",
        won: "Correct. Ce plant food appartient a {plant}.",
        alreadyTried: "Vous avez deja essaye {plant}.",
        invalid: "Choisissez une plante valide dans la liste."
    },
    german: {
        label: "Deutsch",
        htmlLang: "de",
        flag: "svgsBandeiras/twemoji_flag-germany.svg",
        placeholder: "Bsp.: Erbsenkanone",
        title: "Zu welcher Pflanze gehoert dieses Plant Food?",
        subtitle: "Mit jedem Versuch wird das Bild deutlicher.",
        headers: ["Pflanze", "Name"],
        empty: "Deine Versuche erscheinen hier.",
        won: "Richtig. Dieses Plant Food gehoert zu {plant}.",
        alreadyTried: "{plant} hast du bereits versucht.",
        invalid: "Waehle eine gueltige Pflanze aus der Liste."
    },
    italian: {
        label: "Italiano",
        htmlLang: "it",
        flag: "svgsBandeiras/twemoji_flag-italy.svg",
        placeholder: "Es: Sparasemi",
        title: "Di quale pianta e questo plant food?",
        subtitle: "Ogni tentativo rivela piu dettagli dell'immagine.",
        headers: ["Pianta", "Nome"],
        empty: "I tuoi tentativi compariranno qui.",
        won: "Corretto. Questo plant food appartiene a {plant}.",
        alreadyTried: "Hai gia provato con {plant}.",
        invalid: "Scegli una pianta valida dall'elenco."
    },
    japanese: {
        label: "Japanese",
        htmlLang: "ja",
        flag: "svgsBandeiras/twemoji_flag-japan.svg",
        placeholder: "Ex: Peashooter",
        title: "Which plant owns this plant food?",
        subtitle: "Each guess reveals more of the image.",
        headers: ["Plant", "Name"],
        empty: "Your guesses will appear here.",
        won: "Correct. The plant food belongs to {plant}.",
        alreadyTried: "You already tried {plant}.",
        invalid: "Choose a valid plant from the list."
    }
};

const guessedPlants = new Set();
const plantfoodCandidates = [];
const candidateImageCache = new Map();
let currentLanguage = "english";
let secretPlantName = null;
let gameWon = false;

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

    for (const { name } of plantfoodCandidates) {
        const localizedName = getLocalizedPlantName(name).toLowerCase();

        if (name.toLowerCase() === normalizedSearch || localizedName === normalizedSearch) {
            return name;
        }
    }

    return null;
}

function createCandidatePaths(plantName, plantData) {
    const candidates = new Set();
    const basePaths = [plantData.imagem, plantData.perfil].filter(Boolean);

    for (const basePath of basePaths) {
        const lastSlashIndex = basePath.lastIndexOf("/");

        if (lastSlashIndex === -1) {
            continue;
        }

        const folder = basePath.slice(0, lastSlashIndex + 1);
        const fileName = basePath.slice(lastSlashIndex + 1);
        const bareFileName = fileName.replace(/\.[^/.]+$/, "");
        const seedPacketStem = bareFileName.replace(/_Newer_Seed_Packet$/, "").replace(/2$/, "");
        const folderName = folder.split("/").filter(Boolean).at(-1) || "";

        [
            `${folder}${seedPacketStem}PF.webp`,
            `${folder}${seedPacketStem}_Plant_food.webp`,
            `${folder}${seedPacketStem}PF2.webp`,
            `${folder}${folderName}PF.webp`,
            `${folder}${folderName}_Plant_food.webp`,
            `${folder}${folderName}PF2.webp`
        ].forEach((path) => candidates.add(path));
    }

    if (plantName === "Red Stinger") {
        candidates.add("Plants/red_stinger/Red_Stinger_Plant_food.webp");
    }

    if (plantName === "Sun Bean") {
        candidates.add("Plants/sun_bean/Sun_BeanPF2.webp");
    }

    return [...candidates];
}

function loadImage(path) {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(true);
        image.onerror = () => resolve(false);
        image.src = path;
    });
}

async function resolvePlantfoodPath(plantName, plantData) {
    const candidatePaths = createCandidatePaths(plantName, plantData);

    for (const path of candidatePaths) {
        if (candidateImageCache.has(path)) {
            if (candidateImageCache.get(path)) {
                return path;
            }

            continue;
        }

        const exists = await loadImage(path);
        candidateImageCache.set(path, exists);

        if (exists) {
            return path;
        }
    }

    return null;
}

async function buildPlantfoodCandidates() {
    for (const [name, data] of Object.entries(plants)) {
        const plantfoodPath = await resolvePlantfoodPath(name, data);

        if (!plantfoodPath || !data.perfil) {
            continue;
        }

        plantfoodCandidates.push({
            name,
            plantfoodPath,
            profilePath: data.perfil
        });
    }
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

    const filteredPlants = plantfoodCandidates.filter((plant) => {
        const localizedName = getLocalizedPlantName(plant.name).toLowerCase();
        return plant.name.toLowerCase().includes(typedValue) || localizedName.includes(typedValue);
    });

    renderSuggestions(filteredPlants);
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

function formatCopy(template, plantName) {
    return template.replace("{plant}", getLocalizedPlantName(plantName));
}

function updatePlantfoodImageReveal() {
    const revealIndex = gameWon ? PF_REVEAL_STEPS.length - 1 : Math.min(guessedPlants.size, PF_REVEAL_STEPS.length - 1);
    const revealState = PF_REVEAL_STEPS[revealIndex];
    plantfoodImage.style.filter = `blur(${revealState.blur}px) grayscale(${revealState.grayscale}) saturate(${revealState.saturate}) brightness(${revealState.brightness})`;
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
    plantfoodTitle.textContent = languageConfig.title;
    plantfoodSubtitle.textContent = gameWon && secretPlantName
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
        plantfoodSubtitle.textContent = supportedLanguages[currentLanguage].invalid;
        return;
    }

    if (gameWon) {
        return;
    }

    if (guessedPlants.has(plantName)) {
        plantfoodSubtitle.textContent = formatCopy(supportedLanguages[currentLanguage].alreadyTried, plantName);
        return;
    }

    const candidate = plantfoodCandidates.find((entry) => entry.name === plantName);

    if (!candidate) {
        plantfoodSubtitle.textContent = supportedLanguages[currentLanguage].invalid;
        return;
    }

    guessedPlants.add(plantName);

    if (guessRows.querySelector(".empty-row")) {
        guessRows.innerHTML = "";
    }

    const row = document.createElement("div");
    const isMatch = plantName === secretPlantName;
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

    plantfoodSubtitle.textContent = isMatch
        ? formatCopy(supportedLanguages[currentLanguage].won, plantName)
        : supportedLanguages[currentLanguage].subtitle;
    gameWon = isMatch;
    updatePlantfoodImageReveal();
    plantInput.value = "";
    closeSuggestions();
}

function pickSecretPlant() {
    if (plantfoodCandidates.length === 0) {
        plantfoodTitle.textContent = "No plant food images found.";
        plantfoodSubtitle.textContent = "Add PF images to the Plants folders before using this page.";
        plantInput.disabled = true;
        return;
    }

    const randomIndex = Math.floor(Math.random() * plantfoodCandidates.length);
    const secretEntry = plantfoodCandidates[randomIndex];
    secretPlantName = secretEntry.name;
    plantfoodImage.classList.add("is-hidden");
    updatePlantfoodImageReveal();
    plantfoodImage.src = secretEntry.plantfoodPath;
    plantfoodImage.alt = "Hidden plant food";
}

plantfoodImage.addEventListener("load", () => {
    updatePlantfoodImageReveal();
    plantfoodImage.classList.remove("is-hidden");
});

plantfoodImage.addEventListener("dragstart", (event) => {
    event.preventDefault();
});

plantfoodImage.addEventListener("contextmenu", (event) => {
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

await buildPlantfoodCandidates();
pickSecretPlant();
renderEmptyState();
applyLanguage(getSavedLanguage());
