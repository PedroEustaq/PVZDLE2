import { plants } from "./infoPlantas.js";

const plantInput = document.getElementById("plantInput");
const suggestions = document.getElementById("suggestions");
const guessRows = document.getElementById("guessRows");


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
                <img src="${plant.dados.imagem}" alt="">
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

    const nomeDaPlanta = button.dataset.name;

    plantInput.value = nomeDaPlanta;
    closeSuggestions();
    registrarTentativa(nomeDaPlanta);
});





//Clicar fora some as sugestões
document.addEventListener("click", (event) => {
    const clickedInsideInput = event.target.closest(".input-stack");

    if (!clickedInsideInput) {
        closeSuggestions();
    }
});



function registrarTentativa(nomeDaPlanta) {
    const dadosDaPlanta = plants[nomeDaPlanta];

    const novaLinha = document.createElement("div");
    novaLinha.classList.add("guess-row");

    novaLinha.innerHTML = `
        <div class="name-cell">${nomeDaPlanta}</div>
        <div class="stat-cell">${dadosDaPlanta.precoEmSol}</div>
        <div class="stat-cell">${dadosDaPlanta.alcance}</div>
        <div class="stat-cell">${dadosDaPlanta.recharge}</div>
        <div class="stat-cell">${dadosDaPlanta.familiaMenta}</div>
        <div class="stat-cell">${dadosDaPlanta.mundo}</div>
        <div class="stat-cell">${dadosDaPlanta.dano}</div>
    `;

    guessRows.prepend(novaLinha);
    plantInput.value = ""
}
