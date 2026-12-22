
// SELEÇÃO DE ELEMENTOS DO DOM

const btnTema = document.getElementById('btn-tema');
const btnAtualizar = document.getElementById('btn-atualizar');

const climaContainer = document.getElementById('clima-conteudo');
const selectCidade = document.getElementById('select-cidade');

const moedaContainer = document.getElementById('moeda-conteudo');
const selectMoeda = document.getElementById('select-moeda');
const canvasGrafico = document.getElementById('grafico-moeda');

const cepContainer = document.getElementById('cep-conteudo');
const inputCep = document.getElementById('input-cep');
const btnBuscarCep = document.getElementById('btn-buscar-cep');

const nomeContainer = document.getElementById('nome-conteudo');
const inputNome = document.getElementById('input-nome');
const btnBuscarNome = document.getElementById('btn-buscar-nome');

const dogContainer = document.getElementById('dog-conteudo');
const btnNovoDog = document.getElementById('btn-novo-dog');

const conselhoContainer = document.getElementById('conselho-conteudo');
const btnNovoConselho = document.getElementById('btn-novo-conselho');

const pokemonContainer = document.getElementById('pokemon-conteudo');
const inputPokemon = document.getElementById('input-pokemon');
const btnBuscarPokemon = document.getElementById('btn-buscar-pokemon');
const btnPokemonAleatorio = document.getElementById('btn-pokemon-aleatorio');

// Guarda a instância do gráfico para poder destruí-la e recriá-la
let graficoMoeda = null;


// FUNÇÕES AUXILIARES


// Mostra a mensagem de carregamento (spinner + texto) em um container
function mostrarLoading(container, texto) {
    container.innerHTML = `<p class="loading"><span class="spinner"></span>${texto}</p>`;
}

// Mostra uma mensagem de erro em um container
function mostrarErro(container, mensagem) {
    container.innerHTML = `<p class="erro">⚠️ ${mensagem}</p>`;
}

// Evita que texto digitado pelo usuário seja interpretado como HTML
function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

// Faz o fetch, verifica o status e já devolve o JSON
async function buscarJSON(url, mensagemErro) {
    const resposta = await fetch(url, { cache: 'no-store' });
    if (!resposta.ok) {
        throw new Error(mensagemErro);
    }
    return resposta.json();
}

// Formata um número como moeda brasileira (R$)
function formatarReal(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}


// 1. CONTROLE DE TEMA (DARK MODE + LOCALSTORAGE)

function alternarTema() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');

    btnTema.textContent = isDark ? '☀️ Modo Claro' : '🌙 Modo Escuro';
    localStorage.setItem('temaPreferido', isDark ? 'escuro' : 'claro');

    // Redesenha o gráfico para as cores acompanharem o tema
    carregarMoeda();
}

function carregarTemaSalvo() {
    const temaSalvo = localStorage.getItem('temaPreferido');
    if (temaSalvo === 'escuro') {
        document.body.classList.add('dark-mode');
        btnTema.textContent = '☀️ Modo Claro';
    }
}


// 2. CLIMA (API Open-Meteo)


// Tradução dos códigos de tempo da Open-Meteo
const DESCRICAO_TEMPO = {
    0: '☀️ Céu limpo',
    1: '🌤️ Predominantemente limpo',
    2: '⛅ Parcialmente nublado',
    3: '☁️ Nublado',
    45: '🌫️ Neblina',
    48: '🌫️ Neblina com geada',
    51: '🌦️ Garoa fraca',
    53: '🌦️ Garoa',
    55: '🌦️ Garoa forte',
    61: '🌧️ Chuva fraca',
    63: '🌧️ Chuva',
    65: '🌧️ Chuva forte',
    80: '🌦️ Pancadas de chuva',
    81: '🌧️ Pancadas de chuva',
    82: '⛈️ Pancadas fortes',
    95: '⛈️ Trovoadas',
    96: '⛈️ Trovoadas com granizo',
    99: '⛈️ Trovoadas com granizo'
};

async function carregarClima() {
    mostrarLoading(climaContainer, 'Buscando dados meteorológicos...');

    const [lat, lon] = selectCidade.value.split(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        '&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code' +
        '&daily=temperature_2m_max,temperature_2m_min&timezone=America%2FSao_Paulo&forecast_days=1';

    try {
        const dados = await buscarJSON(url, 'Erro ao conectar com o servidor de clima.');
        const atual = dados.current;
        const descricao = DESCRICAO_TEMPO[atual.weather_code] || '🌡️ Condição desconhecida';

        climaContainer.innerHTML = `
            <p class="destaque">${Math.round(atual.temperature_2m)}°C</p>
            <p>${descricao}</p>
            <div class="info-grid">
                <div><span>Mín / Máx</span><strong>${Math.round(dados.daily.temperature_2m_min[0])}° / ${Math.round(dados.daily.temperature_2m_max[0])}°</strong></div>
                <div><span>Umidade</span><strong>${atual.relative_humidity_2m}%</strong></div>
                <div><span>Vento</span><strong>${atual.wind_speed_10m} km/h</strong></div>
            </div>
            <p><small>Atualizado às ${new Date().toLocaleTimeString('pt-BR')}</small></p>
        `;
    } catch (erro) {
        mostrarErro(climaContainer, `Falha: ${erro.message}`);
    }
}


// 3. COTAÇÃO DE MOEDAS (AwesomeAPI) + GRÁFICO (Chart.js)

async function carregarMoeda() {
    mostrarLoading(moedaContainer, 'Consultando cotação...');

    const par = selectMoeda.value; // ex: "USD-BRL"
    const url = `https://economia.awesomeapi.com.br/json/daily/${par}/7`;

    try {
        const dias = await buscarJSON(url, 'Não foi possível obter a cotação.');

        if (!Array.isArray(dias) || dias.length === 0) {
            throw new Error('A API não retornou dados para essa moeda.');
        }

        // O primeiro item é o mais recente
        const hoje = dias[0];
        const variacao = Number(hoje.pctChange);
        const classeVariacao = variacao >= 0 ? 'positivo' : 'negativo';
        const seta = variacao >= 0 ? '▲' : '▼';

        moedaContainer.innerHTML = `
            <p class="destaque">${formatarReal(hoje.bid)}</p>
            <p>${hoje.name || par} <span class="${classeVariacao}">${seta} ${variacao.toFixed(2)}%</span></p>
            <div class="info-grid">
                <div><span>Máxima</span><strong>${formatarReal(hoje.high)}</strong></div>
                <div><span>Mínima</span><strong>${formatarReal(hoje.low)}</strong></div>
            </div>
        `;

        desenharGrafico(dias, par);
    } catch (erro) {
        mostrarErro(moedaContainer, erro.message);
        if (graficoMoeda) {
            graficoMoeda.destroy();
            graficoMoeda = null;
        }
    }
}

function desenharGrafico(dias, par) {
    // Se a biblioteca não carregou (sem internet), apenas ignora o gráfico
    if (typeof Chart === 'undefined') return;

    // Inverte para mostrar do dia mais antigo para o mais recente
    const ordenados = [...dias].reverse();
    const rotulos = ordenados.map(d =>
        new Date(Number(d.timestamp) * 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    );
    const valores = ordenados.map(d => Number(d.bid));

    // Pega as cores atuais do tema (variáveis CSS)
    const estilos = getComputedStyle(document.body);
    const corPrimaria = estilos.getPropertyValue('--primary').trim();
    const corTexto = estilos.getPropertyValue('--text-muted').trim();
    const corGrade = estilos.getPropertyValue('--border-color').trim();

    if (graficoMoeda) {
        graficoMoeda.destroy();
    }

    graficoMoeda = new Chart(canvasGrafico, {
        type: 'line',
        data: {
            labels: rotulos,
            datasets: [{
                label: `${par} (últimos 7 dias)`,
                data: valores,
                borderColor: corPrimaria,
                backgroundColor: corPrimaria + '33',
                fill: true,
                tension: 0.3,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: corTexto } },
                tooltip: {
                    callbacks: { label: ctx => formatarReal(ctx.parsed.y) }
                }
            },
            scales: {
                x: { ticks: { color: corTexto }, grid: { color: corGrade } },
                y: { ticks: { color: corTexto }, grid: { color: corGrade } }
            }
        }
    });
}


// 4. CONSULTA DE CEP (BrasilAPI)

async function buscarCep() {
    const cep = inputCep.value.replace(/\D/g, ''); // remove tudo que não é número

    if (cep.length !== 8) {
        mostrarErro(cepContainer, 'Digite um CEP válido com 8 números.');
        return;
    }

    mostrarLoading(cepContainer, 'Consultando CEP...');
    const url = `https://brasilapi.com.br/api/cep/v1/${cep}`;

    try {
        const dados = await buscarJSON(url, 'CEP não encontrado.');

        cepContainer.innerHTML = `
            <p><strong>Rua:</strong> ${dados.street || 'Não informada'}</p>
            <p><strong>Bairro:</strong> ${dados.neighborhood || 'Não informado'}</p>
            <p><strong>Cidade/UF:</strong> ${dados.city} - ${dados.state}</p>
            <p><strong>CEP:</strong> ${dados.cep}</p>
        `;
    } catch (erro) {
        mostrarErro(cepContainer, erro.message);
    }
}


// 5. FREQUÊNCIA DE NOMES (API do IBGE)

async function buscarNome() {
    const nome = inputNome.value.trim();

    if (nome.length < 2 || !/^[A-Za-zÀ-ÿ]+$/.test(nome)) {
        mostrarErro(nomeContainer, 'Digite um único nome, só com letras.');
        return;
    }

    mostrarLoading(nomeContainer, 'Consultando o IBGE...');
    const url = `https://servicodados.ibge.gov.br/api/v2/censos/nomes/${encodeURIComponent(nome)}`;

    try {
        const dados = await buscarJSON(url, 'Erro ao consultar a API do IBGE.');

        if (dados.length === 0) {
            throw new Error(`O nome "${escaparHTML(nome)}" não foi encontrado no Censo.`);
        }

        const periodos = dados[0].res;
        const total = periodos.reduce((soma, p) => soma + p.frequencia, 0);
        const maior = Math.max(...periodos.map(p => p.frequencia));

        // Cria uma barra horizontal simples para cada década
        const barras = periodos.map(p => {
            // O IBGE devolve períodos como "[1930,1940[" ou "1930[" (antes de 1930)
            const [inicio, fim] = p.periodo.replace(/[\[\]]/g, '').split(',');
            const decada = fim ? `${inicio}–${fim}` : `até ${inicio}`;
            const largura = (p.frequencia / maior) * 100;
            return `
                <div class="barra-linha">
                    <span class="barra-rotulo">${decada}</span>
                    <div class="barra"><div style="width: ${largura}%"></div></div>
                    <span class="barra-valor">${p.frequencia.toLocaleString('pt-BR')}</span>
                </div>
            `;
        }).join('');

        nomeContainer.innerHTML = `
            <p><strong>${escaparHTML(dados[0].nome)}</strong>: ${total.toLocaleString('pt-BR')} registros no total</p>
            <div class="barras">${barras}</div>
        `;
    } catch (erro) {
        mostrarErro(nomeContainer, erro.message);
    }
}

// ==========================================
// 6. FOTO ALEATÓRIA DE CACHORRO (Dog API)
// ==========================================
async function carregarDog() {
    mostrarLoading(dogContainer, 'Procurando um cachorro...');

    try {
        const dados = await buscarJSON('https://dog.ceo/api/breeds/image/random', 'Não foi possível buscar a foto.');

        // A raça vem no caminho da URL: .../breeds/<raça>/arquivo.jpg
        const raca = dados.message.split('/breeds/')[1].split('/')[0].replace('-', ' ');

        dogContainer.innerHTML = `
            <img class="foto-dog" src="${dados.message}" alt="Foto de um cachorro da raça ${raca}">
            <p><strong>Raça:</strong> <span class="capitalizado">${raca}</span></p>
        `;
    } catch (erro) {
        mostrarErro(dogContainer, erro.message);
    }
}

// ==========================================
// 7. CONSELHO ALEATÓRIO (Advice Slip API)
// ==========================================
async function carregarConselho() {
    mostrarLoading(conselhoContainer, 'Pensando em um conselho...');

    try {
        // O parâmetro "t" evita que o navegador reaproveite a resposta anterior
        const url = `https://api.adviceslip.com/advice?t=${Date.now()}`;
        const dados = await buscarJSON(url, 'Não foi possível buscar um conselho.');

        conselhoContainer.innerHTML = `
            <blockquote class="conselho">“${dados.slip.advice}”</blockquote>
            <p><small>Conselho nº ${dados.slip.id} (em inglês)</small></p>
        `;
    } catch (erro) {
        mostrarErro(conselhoContainer, erro.message);
    }
}

// ==========================================
// 8. POKÉDEX (PokéAPI)
// ==========================================

// Tradução dos tipos e atributos que a PokéAPI devolve em inglês
const TIPOS_POKEMON = {
    normal: 'Normal', fire: 'Fogo', water: 'Água', grass: 'Planta', electric: 'Elétrico',
    ice: 'Gelo', fighting: 'Lutador', poison: 'Veneno', ground: 'Terra', flying: 'Voador',
    psychic: 'Psíquico', bug: 'Inseto', rock: 'Pedra', ghost: 'Fantasma', dragon: 'Dragão',
    dark: 'Sombrio', steel: 'Aço', fairy: 'Fada'
};

const ATRIBUTOS_POKEMON = {
    hp: 'HP', attack: 'Ataque', defense: 'Defesa',
    'special-attack': 'Atq. Esp.', 'special-defense': 'Def. Esp.', speed: 'Velocidade'
};

// Total de Pokémon das 9 gerações (usado no sorteio)
const TOTAL_POKEMON = 1025;

async function buscarPokemon(termo) {
    // Aceita nome ("Pikachu") ou número ("25")
    const busca = String(termo).trim().toLowerCase();

    if (!busca) {
        mostrarErro(pokemonContainer, 'Digite o nome ou o número de um Pokémon.');
        return;
    }

    mostrarLoading(pokemonContainer, 'Consultando a Pokédex...');
    const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(busca)}`;

    try {
        const resposta = await fetch(url);

        // A PokéAPI responde 404 quando o Pokémon não existe
        if (resposta.status === 404) {
            throw new Error(`Pokémon "${escaparHTML(busca)}" não encontrado.`);
        }
        if (!resposta.ok) {
            throw new Error('Erro ao conectar com a PokéAPI.');
        }

        const pokemon = await resposta.json();

        const imagem = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;
        const tipos = pokemon.types
            .map(t => `<span class="tipo tipo-${t.type.name}">${TIPOS_POKEMON[t.type.name] || t.type.name}</span>`)
            .join('');

        // Barras dos atributos base (o máximo possível é 255)
        const atributos = pokemon.stats.map(s => `
            <div class="barra-linha">
                <span class="barra-rotulo">${ATRIBUTOS_POKEMON[s.stat.name] || s.stat.name}</span>
                <div class="barra"><div style="width: ${(s.base_stat / 255) * 100}%"></div></div>
                <span class="barra-valor">${s.base_stat}</span>
            </div>
        `).join('');

        pokemonContainer.innerHTML = `
            <div class="pokemon-topo">
                <img class="foto-pokemon" src="${imagem}" alt="Imagem do Pokémon ${pokemon.name}">
                <div>
                    <p><small>#${String(pokemon.id).padStart(4, '0')}</small></p>
                    <p class="pokemon-nome capitalizado">${pokemon.name}</p>
                    <div class="tipos">${tipos}</div>
                    <p><small>Altura: ${pokemon.height / 10} m · Peso: ${pokemon.weight / 10} kg</small></p>
                </div>
            </div>
            <div class="barras">${atributos}</div>
        `;
    } catch (erro) {
        mostrarErro(pokemonContainer, erro.message);
    }
}

function buscarPokemonAleatorio() {
    const numero = Math.floor(Math.random() * TOTAL_POKEMON) + 1;
    inputPokemon.value = '';
    buscarPokemon(numero);
}

// ==========================================
// 9. EVENTOS E INICIALIZAÇÃO
// ==========================================
function atualizarTudo() {
    carregarClima();
    carregarMoeda();
    carregarDog();
    carregarConselho();
    buscarPokemonAleatorio();
}

btnTema.addEventListener('click', alternarTema);
btnAtualizar.addEventListener('click', atualizarTudo);

selectCidade.addEventListener('change', carregarClima);
selectMoeda.addEventListener('change', carregarMoeda);

btnBuscarCep.addEventListener('click', buscarCep);
inputCep.addEventListener('keydown', evento => {
    if (evento.key === 'Enter') buscarCep();
});

btnBuscarNome.addEventListener('click', buscarNome);
inputNome.addEventListener('keydown', evento => {
    if (evento.key === 'Enter') buscarNome();
});

btnNovoDog.addEventListener('click', carregarDog);
btnNovoConselho.addEventListener('click', carregarConselho);

btnBuscarPokemon.addEventListener('click', () => buscarPokemon(inputPokemon.value));
inputPokemon.addEventListener('keydown', evento => {
    if (evento.key === 'Enter') buscarPokemon(inputPokemon.value);
});
btnPokemonAleatorio.addEventListener('click', buscarPokemonAleatorio);

// Executa ao carregar a página pela primeira vez
carregarTemaSalvo();
atualizarTudo();
