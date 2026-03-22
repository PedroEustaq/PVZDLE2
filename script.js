import { plants } from "./infoPlantas.js";
import { mints } from "./infoMentas.js";

const plantInput = document.getElementById("plantInput");
const suggestions = document.getElementById("suggestions");
const guessRows = document.getElementById("guessRows");
const nomesDasPlantas = Object.keys(plants);
const plantaSecreta = nomesDasPlantas[Math.floor(Math.random() * nomesDasPlantas.length)];


console.log(plants)
console.log("Planta secreta:", plantaSecreta);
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
    const dadosDaPlantaSecreta = plants[plantaSecreta];
    const imagemDoMundo = pegarImagemDoMundo(dadosDaPlanta.mundo);
    const imagemDaMenta = pegarImagemDaMenta(dadosDaPlanta.familiaMenta);
    const imagemDoAlcance = pegarImagemDoAlcance(dadosDaPlanta.alcance);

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
        <div class="name-cell ${classeNome}"><img src="${dadosDaPlanta.perfil}" alt="${nomeDaPlanta}"></div>
        <div class="stat-cell ${classePreco} ${classeSetaPreco}"><span class="cell-value">${dadosDaPlanta.precoEmSol}</span></div>
        <div class="stat-cell range-cell ${classeAlcance}">
            ${imagemDoAlcance ? `<img src="${imagemDoAlcance}" alt="${dadosDaPlanta.alcance}" title="${dadosDaPlanta.alcance}">` : ""}
            <span>${dadosDaPlanta.alcance}</span>
        </div>
        <div class="stat-cell ${classeRecharge} ${classeSetaRecharge}"><span class="cell-value">${dadosDaPlanta.recharge}</span></div>
        <div class="stat-cell ${classeFamilia}">
            ${imagemDaMenta ? `<img src="${imagemDaMenta}" alt="${dadosDaPlanta.familiaMenta}">` : ""}
            <span>${dadosDaPlanta.familiaMenta}</span>
        </div>
        <div class="stat-cell world-cell ${classeMundo}">
            ${imagemDoMundo ? `<img src="${imagemDoMundo}" alt="${dadosDaPlanta.mundo}">` : ""}
        </div>
        <div class="stat-cell ${classeDano} ${classeSetaDano}"><span class="cell-value">${dadosDaPlanta.dano}</span></div>
    `;

    guessRows.prepend(novaLinha);
    plantInput.value = ""
}
