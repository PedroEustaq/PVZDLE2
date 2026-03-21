import { plants } from "./infoPlantas.js";

const plantInput = document.getElementById("plantInput");
const suggestions = document.getElementById("suggestions");



console.log(plants)
/*
const plants = [
    { name: "Peashooter", world: "Planta basica" },
    { name: "Sunflower", world: "Planta basica" },
    { name: "Wall-nut", world: "Planta defensiva" },
    { name: "Cherry Bomb", world: "Explosiva" },
    { name: "Snow Pea", world: "Gelo" },
    { name: "Repeater", world: "Ataque rapido" },
    { name: "Cabbage-pult", world: "Telhado" },
    { name: "Bonk Choy", world: "Ancient Egypt" }
];
*/
function renderizarSugestoes(list) {
    suggestions.innerHTML = list.map((plant) => `
        <button type="button" class="packet-suggestion" data-name="${plant.nome}">
            <span class="packet-figure packet-figure--small is-fallback">
            </span>

            <span>
                <span class="packet-suggestion-name">${plant.nome}</span>
            </span>
        </button>
    `).join("");

    suggestions.classList.add("is-open");
}


function filterPlants(value) {
    const textoDigitado = value.trim().toLowerCase();
    const nomesDasPlantas = Object.keys(plants);
    const plantasFiltradas = [];

    for (let i = 0; i < nomesDasPlantas.length; i++) {
        const nomeDaPlanta = nomesDasPlantas[i];
        const dadosDaPlanta = plants[nomeDaPlanta];

        if (nomeDaPlanta.toLowerCase().includes(textoDigitado)) {
            plantasFiltradas.push({
                nome: nomeDaPlanta,
                dados: dadosDaPlanta
            });
        }
    }

    renderizarSugestoes(plantasFiltradas);
}



function closeSuggestions() {
    suggestions.classList.remove("is-open");
}

// Quando o usuario clicar no input digitar e começar a digitar
plantInput.addEventListener("input", () => {
    filterPlants(plantInput.value);
});

suggestions.addEventListener("click", (event) => {
    const button = event.target.closest(".packet-suggestion[data-name]");

    if (!button) {
        return;
    }

    plantInput.value = button.dataset.name;
    closeSuggestions();
});

document.addEventListener("click", (event) => {
    const clickedInsideInput = event.target.closest(".input-stack");

    if (!clickedInsideInput) {
        closeSuggestions();
    }
});
