
const usuario = "coelhinhosfofos";
const repositorio = "atividades";
const branch = "main";

const listaProjetos = document.querySelector("#listaProjetos");
const pesquisa = document.querySelector("#pesquisa");
const categoria = document.querySelector("#categoria");
const mensagem = document.querySelector("#mensagem");

let projetos = [];

// Função utilizada para buscar os arquivos do repositório.
async function buscarProjetos() {
    mensagem.textContent = "Carregando projetos...";

    try {
        const url = `https://api.github.com/repos/${usuario}/${repositorio}/git/trees/${branch}?recursive=1`;

        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error("Não foi possível acessar o repositório.");
        }

        const dados = await resposta.json();

        // Filtra os arquivos que podem fazer parte das atividades.
        projetos = dados.tree.filter(arquivo =>
            arquivo.type === "blob" &&
            /\.(html?|css|js|por)$/i.test(arquivo.path)
        );

        // Organiza os projetos em ordem alfabética.
        projetos.sort((a, b) =>
            a.path.localeCompare(b.path)
        );

        carregarCategorias();
        mostrarProjetos();

        mensagem.textContent = "";

    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

// Função utilizada para carregar as categorias.
function carregarCategorias() {
    const pastas = [...new Set(
        projetos.map(projeto => {
            const partes = projeto.path.split("/");
            return partes.length > 1
                ? partes.slice(0, -1).join("/")
                : "Arquivos principais";
        })
    )];

    pastas.sort();

    pastas.forEach(pasta => {
        const opcao = document.createElement("option");

        opcao.value = pasta;
        opcao.textContent = pasta;

        categoria.appendChild(opcao);
    });
}

// Função utilizada para mostrar os projetos na tela.
function mostrarProjetos() {
    listaProjetos.innerHTML = "";

    const texto = pesquisa.value.toLowerCase();
    const filtro = categoria.value;

    const filtrados = projetos.filter(projeto => {
        const nome = projeto.path.toLowerCase();

        const partes = projeto.path.split("/");
        const pasta = partes.length > 1
            ? partes.slice(0, -1).join("/")
            : "Arquivos principais";

        const correspondeTexto = nome.includes(texto);

        const correspondeCategoria =
            filtro === "todos" || pasta === filtro;

        return correspondeTexto && correspondeCategoria;
    });

    if (filtrados.length === 0) {
        mensagem.textContent = "Nenhum projeto encontrado.";
        return;
    }

    mensagem.textContent = `${filtrados.length} arquivos encontrados.`;

    filtrados.forEach((projeto, indice) => {
        const partes = projeto.path.split("/");
        const arquivo = partes[partes.length - 1];

        const nome = arquivo
            .replace(/\.[^.]+$/, "")
            .replace(/[-_]/g, " ");

        const pasta = partes.length > 1
            ? partes.slice(0, -1).join(" / ")
            : "Arquivos principais";

        const link = `https://github.com/${usuario}/${repositorio}/blob/${branch}/${projeto.path.split("/").map(encodeURIComponent).join("/")}`;

        const card = document.createElement("div");
        card.classList.add("projeto");

        const titulo = document.createElement("h3");
        titulo.textContent = nome;

        const descricao = document.createElement("p");
        descricao.textContent = pasta;

        const numero = document.createElement("small");
        numero.textContent = `Projeto ${indice + 1}`;

        const acesso = document.createElement("a");
        acesso.href = link;
        acesso.target = "_blank";
        acesso.rel = "noreferrer";
        acesso.textContent = "Ver arquivo ↗";

        card.appendChild(numero);
        card.appendChild(titulo);
        card.appendChild(descricao);
        card.appendChild(acesso);

        listaProjetos.appendChild(card);
    });
}

// Evento utilizado para pesquisar projetos.
pesquisa.addEventListener("input", mostrarProjetos);

// Evento utilizado para filtrar as categorias.
categoria.addEventListener("change", mostrarProjetos);

// Chama a função para carregar os projetos.
buscarProjetos();
