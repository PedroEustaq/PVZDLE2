const ATTRIBUTE_CONFIG = [
  { key: "precoEmSol", type: "number" },
  { key: "alcance", type: "text" },
  { key: "recharge", type: "number" },
  { key: "familiaMenta", type: "text" },
  { key: "mundo", type: "text" },
  { key: "dano", type: "number" }
];

const WORLD_ICON_PATHS = {
  "Ancient Egypt": "Worlds/Ancient_Egypt_world_map_icon.webp",
  "Pirate Seas": "Worlds/Pirate_Seas_World_Map_Icon.webp",
  "Wild West": "Worlds/Wild_West_World_Map_Icon.webp",
  "Frostbite Caves": "Worlds/Frostbite_Caves_World_Map_Icon.webp",
  "Lost City": "Worlds/Lost_City_World_Map_Icon.webp",
  "Far Future": "Worlds/Far_Future_World_Map_Icon.webp",
  "Dark Ages": "Worlds/Nomoondarkages.webp",
  "Neon Mixtape Tour": "Worlds/Neon_Mixtape_Tour.webp",
  "Jurassic Marsh": "Worlds/No_White_Edge_Jurassic_Marsh.webp",
  "Big Wave Beach": "Worlds/Big_Wave_Beach_World_Map_Icon.webp",
  "Modern Day": "Worlds/Modern_Day_World_Map_Icon.webp"
};

const state = {
  plants: [],
  plantMap: new Map(),
  suggestions: [],
  activeSuggestionIndex: -1,
  answer: null,
  guesses: []
};

const elements = {
  guessCount: document.getElementById("guessCount"),
  gameStateLabel: document.getElementById("gameStateLabel"),
  guessForm: document.getElementById("guessForm"),
  plantInput: document.getElementById("plantInput"),
  suggestions: document.getElementById("suggestions"),
  guessButton: document.getElementById("guessButton"),
  newGameButton: document.getElementById("newGameButton"),
  feedback: document.getElementById("feedback"),
  guessTableBody: document.getElementById("guessTableBody")
};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  try {
    const infoPlantas = await loadJson("infoPlantas.json");
    preparePlants(infoPlantas);
    bindEvents();
    startNewGame("Nova partida iniciada. Procure a planta secreta.");
  } catch (error) {
    console.error(error);

    const localHint = location.protocol === "file:"
      ? " Abra o projeto por um servidor local para permitir carregar os arquivos JSON."
      : "";

    if (elements.gameStateLabel) {
      elements.gameStateLabel.textContent = "Erro";
    }

    elements.guessButton.disabled = true;
    elements.newGameButton.disabled = true;
    elements.plantInput.disabled = true;
    setFeedback(`Nao consegui carregar os dados do jogo.${localHint}`, "is-error");
  }
}

function bindEvents() {
  elements.plantInput.addEventListener("input", handleInput);
  elements.plantInput.addEventListener("keydown", handleInputKeydown);
  elements.guessForm.addEventListener("submit", handleSubmit);
  elements.newGameButton.addEventListener("click", () => {
    startNewGame("Nova planta sorteada. Tudo limpo para recomecar.");
  });

  document.addEventListener("click", (event) => {
    const clickedInsideForm = elements.guessForm.contains(event.target);
    const clickedInsideSuggestions = elements.suggestions.contains(event.target);

    if (!clickedInsideForm && !clickedInsideSuggestions) {
      closeSuggestions();
    }
  });
}

function preparePlants(infoPlantas) {
  state.plants = Object.entries(infoPlantas)
    .map(([name, stats]) => ({
      name,
      ...stats,
      image: buildSeedPacketPath(name),
      searchKey: normalizeText(name)
    }))
    .sort((first, second) => first.name.localeCompare(second.name));

  state.plantMap = new Map(state.plants.map((plant) => [plant.name, plant]));
}

function startNewGame(message) {
  state.answer = getRandomPlant(state.plants);
  state.guesses = [];
  state.suggestions = [];
  state.activeSuggestionIndex = -1;

  elements.plantInput.value = "";
  elements.plantInput.disabled = false;
  elements.plantInput.placeholder = "Digite em ingles: Sunflower, Peashooter...";
  closeSuggestions();
  setFeedback(message, "");
  renderAll();
  elements.plantInput.focus();
}

function handleInput() {
  if (isSolved()) {
    closeSuggestions();
    return;
  }

  const query = elements.plantInput.value.trim();

  if (!query) {
    closeSuggestions();
    return;
  }

  state.suggestions = getSuggestions(query);
  state.activeSuggestionIndex = state.suggestions.length ? 0 : -1;
  renderSuggestions();
}

function handleInputKeydown(event) {
  if (!state.suggestions.length) {
    if (event.key === "Enter") {
      event.preventDefault();
      showSuggestionResults();
    }

    return;
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    state.activeSuggestionIndex = Math.min(
      state.activeSuggestionIndex + 1,
      state.suggestions.length - 1
    );
    renderSuggestions();
    return;
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    state.activeSuggestionIndex = Math.max(state.activeSuggestionIndex - 1, 0);
    renderSuggestions();
    return;
  }

  if (event.key === "Escape") {
    closeSuggestions();
    return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    confirmActiveSuggestion();
  }
}

function handleSubmit(event) {
  event.preventDefault();
  showSuggestionResults();
}

function showSuggestionResults() {
  const query = elements.plantInput.value.trim();

  if (!query) {
    closeSuggestions();
    setFeedback("Digite o nome de uma planta para ver os seed packets disponiveis.", "is-error");
    return;
  }

  state.suggestions = getSuggestions(query);
  state.activeSuggestionIndex = state.suggestions.length ? 0 : -1;
  renderSuggestions();

  if (!state.suggestions.length) {
    setFeedback("Nenhum seed packet encontrado para esse nome.", "is-error");
    return;
  }

  setFeedback("Clique em um seed packet para registrar o palpite.", "");
}

function confirmActiveSuggestion() {
  if (
    state.activeSuggestionIndex >= 0 &&
    state.suggestions[state.activeSuggestionIndex]
  ) {
    registerGuess(state.suggestions[state.activeSuggestionIndex].name);
    return;
  }

  if (state.suggestions.length === 1) {
    registerGuess(state.suggestions[0].name);
    return;
  }

  setFeedback("Selecione um seed packet para registrar o palpite.", "is-error");
}

function registerGuess(plantName) {
  if (isSolved()) {
    setFeedback(`A resposta ja foi descoberta: ${state.answer.name}.`, "is-success");
    return;
  }

  const plant = state.plantMap.get(plantName);

  if (!plant) {
    setFeedback("Essa planta nao existe no conjunto atual do jogo.", "is-error");
    return;
  }

  const alreadyGuessed = state.guesses.some((guess) => guess.name === plant.name);

  if (alreadyGuessed) {
    setFeedback("Essa planta ja foi usada. Tente outra.", "is-error");
    return;
  }

  state.guesses.push(plant);
  elements.plantInput.value = "";
  closeSuggestions();

  if (plant.name === state.answer.name) {
    setFeedback(`Acertou! A planta secreta era ${state.answer.name}.`, "is-success");
  } else {
    setFeedback(`${plant.name} entrou na tabela. Compare as celulas para chegar mais perto.`, "");
  }

  renderAll();
}

function renderAll() {
  renderStatus();
  renderGuessTable();
  updateControls();
}

function renderStatus() {
  elements.guessCount.textContent = String(state.guesses.length);
  elements.gameStateLabel.textContent = isSolved() ? "Resolvido" : "Em andamento";
}

function renderSuggestions() {
  if (!state.suggestions.length) {
    closeSuggestions();
    return;
  }

  elements.suggestions.innerHTML = "";
  elements.suggestions.classList.add("is-open");

  state.suggestions.forEach((plant, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "packet-suggestion";
    button.setAttribute("role", "option");
    button.setAttribute("aria-label", `Selecionar ${plant.name}`);
    button.setAttribute("aria-selected", String(index === state.activeSuggestionIndex));
    button.title = plant.name;

    if (index === state.activeSuggestionIndex) {
      button.classList.add("is-active");
    }

    button.appendChild(createPacketFigure(plant, "default"));

    const copy = document.createElement("span");
    const name = document.createElement("span");
    const world = document.createElement("span");

    name.className = "packet-suggestion-name";
    name.textContent = plant.name;

    world.className = "packet-suggestion-world";
    world.textContent = formatValue("mundo", plant.mundo);

    copy.appendChild(name);
    copy.appendChild(world);
    button.appendChild(copy);

    button.addEventListener("mousedown", (event) => {
      event.preventDefault();
      registerGuess(plant.name);
    });

    button.addEventListener("mouseenter", () => {
      state.activeSuggestionIndex = index;
      renderSuggestions();
    });

    elements.suggestions.appendChild(button);
  });
}

function renderGuessTable() {
  elements.guessTableBody.innerHTML = "";

  if (!state.guesses.length) {
    elements.guessTableBody.innerHTML = `
      <div class="empty-row">
        <div class="empty-row-content">
          Nenhum palpite ainda. Digite o nome de uma planta e escolha o seed packet.
        </div>
      </div>
    `;
    return;
  }

  const fragment = document.createDocumentFragment();

  [...state.guesses].reverse().forEach((guess) => {
    const row = document.createElement("div");
    row.className = "guess-row";
    row.setAttribute("role", "row");

    const isCorrectPlant = guess.name === state.answer.name;
    row.appendChild(createNameCell(guess, isCorrectPlant));

    ATTRIBUTE_CONFIG.forEach((attribute) => {
      row.appendChild(createStatCell(attribute, guess[attribute.key], state.answer[attribute.key]));
    });

    fragment.appendChild(row);
  });

  elements.guessTableBody.appendChild(fragment);
}

function createNameCell(plant, isMatch) {
  const cell = document.createElement("div");
  cell.className = `name-cell ${isMatch ? "is-match" : "is-miss"}`;

  const chip = document.createElement("div");
  chip.className = "plant-chip";
  chip.appendChild(createPacketFigure(plant, "small"));

  const copy = document.createElement("div");
  copy.className = "plant-copy";

  const title = document.createElement("span");
  title.className = "plant-name";
  title.textContent = plant.name;

  const subtitle = document.createElement("span");
  subtitle.className = "plant-subtitle";
  subtitle.textContent = formatValue("mundo", plant.mundo);

  copy.appendChild(title);
  copy.appendChild(subtitle);
  chip.appendChild(copy);
  cell.appendChild(chip);

  return cell;
}

function createStatCell(attribute, guessValue, answerValue) {
  const cell = document.createElement("div");
  const { isMatch, hint, direction } = compareValues(attribute.type, guessValue, answerValue);

  cell.className = `stat-cell ${isMatch ? "is-match" : "is-miss"}`;

  if (direction) {
    cell.classList.add(`arrow-${direction}`);
  }

  if (attribute.key === "mundo") {
    cell.classList.add("world-cell");
    cell.appendChild(createWorldCellContent(guessValue, hint));
    return cell;
  }

  const value = document.createElement("span");
  value.className = "cell-value";
  value.textContent = formatValue(attribute.key, guessValue);
  cell.appendChild(value);

  if (hint) {
    const hintElement = document.createElement("span");
    hintElement.className = "cell-hint";
    hintElement.textContent = hint;
    cell.appendChild(hintElement);
  }

  return cell;
}

function createWorldCellContent(worldName, hint) {
  const chip = document.createElement("div");
  chip.className = "world-chip";

  const iconPath = WORLD_ICON_PATHS[worldName];

  if (iconPath) {
    const icon = document.createElement("img");
    icon.className = "world-icon";
    icon.src = iconPath;
    icon.alt = "";
    icon.addEventListener("error", () => {
      icon.remove();
    });
    chip.appendChild(icon);
  }

  const label = document.createElement("span");
  label.className = "world-label";
  label.textContent = formatValue("mundo", worldName);
  chip.appendChild(label);

  if (hint) {
    const hintElement = document.createElement("span");
    hintElement.className = "cell-hint";
    hintElement.textContent = hint;
    chip.appendChild(hintElement);
  }

  return chip;
}

function createPacketFigure(plant, size) {
  const figure = document.createElement("div");
  figure.className = `packet-figure ${size === "small" ? "packet-figure--small" : ""}`.trim();

  const img = document.createElement("img");
  img.src = plant.image;
  img.alt = "";
  img.loading = "lazy";
  img.addEventListener("error", () => {
    figure.classList.add("is-fallback");
    img.remove();
  });

  const fallback = document.createElement("span");
  fallback.className = "packet-fallback";
  fallback.textContent = getPacketFallbackLabel(plant.name);

  figure.appendChild(img);
  figure.appendChild(fallback);
  return figure;
}

function getPacketFallbackLabel(plantName) {
  const tokens = plantName
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!tokens.length) {
    return "PVZ";
  }

  if (tokens.length === 1) {
    return tokens[0].slice(0, 3).toUpperCase();
  }

  return tokens
    .slice(0, 3)
    .map((token) => token[0].toUpperCase())
    .join("");
}

function compareValues(type, guessValue, answerValue) {
  const isMatch = guessValue === answerValue;

  if (isMatch || type !== "number") {
    return { isMatch, hint: "", direction: "" };
  }

  if (
    typeof guessValue === "number" &&
    typeof answerValue === "number"
  ) {
    if (guessValue < answerValue) {
      return { isMatch: false, hint: "Maior", direction: "up" };
    }

    if (guessValue > answerValue) {
      return { isMatch: false, hint: "Menor", direction: "down" };
    }
  }

  return { isMatch: false, hint: "", direction: "" };
}

function updateControls() {
  const solved = isSolved();
  elements.plantInput.disabled = solved;
  elements.guessButton.disabled = solved;

  if (solved) {
    elements.plantInput.placeholder = `Resposta encontrada: ${state.answer.name}`;
    closeSuggestions();
  } else {
    elements.plantInput.placeholder = "Digite em ingles: Sunflower, Peashooter...";
  }
}

function getSuggestions(query) {
  const normalizedQuery = normalizeText(query);
  const guessedNames = new Set(state.guesses.map((guess) => guess.name));

  return state.plants
    .filter((plant) => !guessedNames.has(plant.name))
    .filter((plant) => plant.searchKey.includes(normalizedQuery))
    .sort((first, second) => {
      const firstStarts = first.searchKey.startsWith(normalizedQuery) ? 0 : 1;
      const secondStarts = second.searchKey.startsWith(normalizedQuery) ? 0 : 1;

      if (firstStarts !== secondStarts) {
        return firstStarts - secondStarts;
      }

      return first.name.localeCompare(second.name);
    })
    .slice(0, 8);
}

function buildSeedPacketPath(plantName) {
  const folderName = plantName
    .toLowerCase()
    .replaceAll(" ", "_")
    .replace(/[.]+$/g, "");

  const fileName = `${plantName.replaceAll(" ", "_")}_Newer_Seed_Packet.webp`;
  return `Plants/${folderName}/${fileName}`;
}

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function formatValue(key, value) {
  if (value === null || value === undefined) {
    if (key === "dano") {
      return "Sem dano";
    }

    if (key === "alcance") {
      return "Sem alcance";
    }

    return "--";
  }

  return String(value);
}

function getRandomPlant(plants) {
  return plants[Math.floor(Math.random() * plants.length)];
}

function isSolved() {
  return state.guesses.some((guess) => guess.name === state.answer?.name);
}

function closeSuggestions() {
  state.suggestions = [];
  state.activeSuggestionIndex = -1;
  elements.suggestions.innerHTML = "";
  elements.suggestions.classList.remove("is-open");
}

function setFeedback(message, variant) {
  elements.feedback.textContent = message;
  elements.feedback.className = "feedback";

  if (variant) {
    elements.feedback.classList.add(variant);
  }
}

async function loadJson(path) {
  const response = await fetch(path);

  if (!response.ok) {
    throw new Error(`Falha ao carregar ${path}: ${response.status}`);
  }

  return response.json();
}
