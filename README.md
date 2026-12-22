# 📊 Dashboard de Utilidades Diárias

Dashboard web responsivo feito com **HTML5**, **CSS3 (Grid e Flexbox)** e **JavaScript** (`fetch`, `async/await` e manipulação do DOM), que consome dados reais de **7 APIs públicas gratuitas**.

🔗 **Site online:** https://joseliooliver982-crypto.github.io/faculdade/

## 🖼️ Prints da tela

| Desktop (tema claro) | Desktop (modo escuro) | Celular |
|---|---|---|
| ![Desktop claro](img/desktop-claro.png) | ![Desktop escuro](img/desktop-escuro.png) | ![Celular](img/celular.png) |

## 🌐 APIs utilizadas

| Card | API | Endpoint | Interação |
|---|---|---|---|
| 🌤️ Clima Atual | [Open-Meteo](https://open-meteo.com) | `/v1/forecast` | Seletor de cidade |
| 💰 Cotação de Moedas | [AwesomeAPI](https://docs.awesomeapi.com.br) | `/json/daily/{moeda}/7` | Seletor de moeda + gráfico dos últimos 7 dias |
| 📍 Consulta de CEP | [BrasilAPI](https://brasilapi.com.br) | `/api/cep/v1/{cep}` | Campo de busca |
| 👤 Nomes no Brasil | [IBGE](https://servicodados.ibge.gov.br/api/docs) | `/api/v2/censos/nomes/{nome}` | Campo de busca |
| 🐶 Cachorro do Dia | [Dog API](https://dog.ceo/dog-api/) | `/api/breeds/image/random` | Botão "Outro cachorro" |
| 💡 Conselho do Dia | [Advice Slip](https://api.adviceslip.com) | `/advice` | Botão "Novo conselho" |
| ⚡ Pokédex | [PokéAPI](https://pokeapi.co) | `/api/v2/pokemon/{nome ou número}` | Campo de busca + botão de Pokémon aleatório |

Nenhuma delas precisa de chave ou token.

## ✅ Requisitos atendidos

- **Layout responsivo:** os cards ficam em um **CSS Grid** (`repeat(auto-fit, minmax(300px, 1fr))`). No celular (até 700px) tudo vira uma coluna só. O cabeçalho, os campos e os blocos de informação usam **Flexbox**.
- **Loading:** enquanto cada API responde, o card mostra um spinner animado com uma mensagem ("Consultando CEP...", etc.).
- **Tratamento de erros:** toda chamada usa `async/await` dentro de `try...catch`. Se a API cair ou a busca for inválida (CEP inexistente, nome não encontrado), aparece uma mensagem clara no próprio card. O CEP e o nome também são validados antes da requisição.
- **Interatividade:** 2 seletores (cidade e moeda), 3 campos de busca (que também funcionam com Enter), sorteio de Pokémon, botões de atualizar e o botão "Atualizar Tudo" no topo.
- **Organização:** estrutura em `index.html`, estilo em `style.css` e lógica em `script.js`, com o código separado em seções comentadas.

## ⭐ Extras

- **Modo escuro** com a preferência salva no `localStorage`.
- **Deploy online** no GitHub Pages: https://joseliooliver982-crypto.github.io/faculdade/
- **Gráfico com [Chart.js](https://www.chartjs.org/)** da cotação dos últimos 7 dias. Ele acompanha as cores do tema.

## ▶️ Como executar

1. Baixe ou clone este repositório.
2. Abra o `index.html` no navegador (ou use a extensão **Live Server** do VS Code).

É preciso estar conectado à internet, porque os dados vêm das APIs.

## 📁 Estrutura

```
├── index.html   → estrutura da página
├── style.css    → estilos, temas e responsividade
├── script.js    → chamadas às APIs e manipulação do DOM
├── img/         → prints usados neste README
└── README.md
```
