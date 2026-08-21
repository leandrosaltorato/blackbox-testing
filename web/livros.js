const API = "http://localhost:3000";

let livros = [];

const titulo = document.getElementById("titulo");
const autor = document.getElementById("autor");
const quantidade = document.getElementById("quantidade");

const btnCadastrar = document.getElementById("btnCadastrar");

const btnAtualizar = document.getElementById("btnAtualizar");

const pesquisa = document.getElementById("pesquisa");

const filtroEstoque = document.getElementById("filtroEstoque");

const listaLivros = document.getElementById("listaLivros");

const totalLivros = document.getElementById("totalLivros");

const livrosDisponiveis = document.getElementById("livrosDisponiveis");

const totalEstoque = document.getElementById("totalEstoque");

const semEstoque = document.getElementById("semEstoque");

const erro = document.getElementById("erro");

const sucesso = document.getElementById("sucesso");

async function carregarLivros() {
  try {
    const resposta = await fetch(`${API}/books/listar`);

    if (!resposta.ok) {
      throw new Error("Erro ao carregar livros.");
    }

    livros = await resposta.json();

    atualizarIndicadores();

    filtrarLivros();
  } catch (error) {
    mostrarErro(error.message);
  }
}

function atualizarIndicadores() {
  totalLivros.textContent = livros.length;

  livrosDisponiveis.textContent = livros.filter(
    (livro) => Number(livro.quantity) > 0,
  ).length;

  totalEstoque.textContent = livros.reduce(
    (total, livro) => total + Number(livro.quantity),
    0,
  );

  semEstoque.textContent = livros.filter(
    (livro) => Number(livro.quantity) === 0,
  ).length;
}

function filtrarLivros() {
  const texto = pesquisa.value.toLowerCase().trim();

  const filtro = filtroEstoque.value;

  const resultado = livros.filter((livro) => {
    const tituloLivro = String(livro.title || "").toLowerCase();

    const autorLivro = String(livro.author || "").toLowerCase();

    const correspondeTexto =
      tituloLivro.includes(texto) || autorLivro.includes(texto);

    let correspondeEstoque = true;

    if (filtro === "disponivel") {
      correspondeEstoque = Number(livro.quantity) > 0;
    }

    if (filtro === "baixo") {
      correspondeEstoque =
        Number(livro.quantity) > 0 && Number(livro.quantity) <= 2;
    }

    if (filtro === "indisponivel") {
      correspondeEstoque = Number(livro.quantity) === 0;
    }

    return correspondeTexto && correspondeEstoque;
  });

  mostrarLivros(resultado);
}

function mostrarLivros(lista) {
  listaLivros.innerHTML = "";

  if (lista.length === 0) {
    listaLivros.innerHTML = `
            <tr>
                <td colspan="6">
                    Nenhum livro encontrado.
                </td>
            </tr>
        `;

    return;
  }

  lista.forEach((livro) => {
    const linha = document.createElement("tr");

    let status;

    if (Number(livro.quantity) === 0) {
      status = `
                <span class="badge vermelho">
                    Sem estoque
                </span>
            `;
    } else if (Number(livro.quantity) <= 2) {
      status = `
                <span class="badge amarelo">
                    Estoque baixo
                </span>
            `;
    } else {
      status = `
                <span class="badge verde">
                    Disponível
                </span>
            `;
    }

    linha.innerHTML = `
            <td>${livro.id}</td>

            <td>
                <strong>${livro.title}</strong>
            </td>

            <td>${livro.author}</td>

            <td>${livro.quantity}</td>

            <td>${status}</td>

            <td>

                <button
                    class="btn-editar"
                    onclick="editarLivro(${livro.id})"
                >
                    Editar
                </button>

                <button
                    class="btn-excluir"
                    onclick="excluirLivro(${livro.id})"
                >
                    Excluir
                </button>

            </td>
        `;

    listaLivros.appendChild(linha);
  });
}

async function cadastrarLivro() {
  esconderMensagens();

  const tituloValor = titulo.value.trim();

  const autorValor = autor.value.trim();

  const quantidadeValor = quantidade.value;

  if (!tituloValor) {
    mostrarErro("Informe o título do livro.");

    return;
  }

  if (!autorValor) {
    mostrarErro("Informe o autor do livro.");

    return;
  }

  if (quantidadeValor === "") {
    mostrarErro("Informe a quantidade.");

    return;
  }

  try {
    const resposta = await fetch(`${API}/books/cadastrar`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        title: tituloValor,
        author: autorValor,
        quantity: Number(quantidadeValor),
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.message || "Erro ao cadastrar livro.");
    }

    mostrarSucesso("Livro cadastrado com sucesso.");

    titulo.value = "";
    autor.value = "";
    quantidade.value = "";

    await carregarLivros();
  } catch (error) {
    mostrarErro(error.message);
  }
}

async function editarLivro(id) {
  const livro = livros.find((item) => item.id === id);

  if (!livro) {
    return;
  }

  const novoTitulo = prompt("Digite o novo título:", livro.title);

  if (novoTitulo === null) {
    return;
  }

  const novoAutor = prompt("Digite o novo autor:", livro.author);

  if (novoAutor === null) {
    return;
  }

  const novaQuantidade = prompt("Digite a nova quantidade:", livro.quantity);

  if (novaQuantidade === null) {
    return;
  }

  if (
    novoTitulo.trim() === "" ||
    novoAutor.trim() === "" ||
    novaQuantidade.trim() === ""
  ) {
    mostrarErro("Preencha todos os campos.");

    return;
  }

  if (Number(novaQuantidade) < 0) {
    mostrarErro("A quantidade não pode ser negativa.");

    return;
  }

  try {
    const resposta = await fetch(`${API}/books/atualizar/${id}`, {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        title: novoTitulo.trim(),

        author: novoAutor.trim(),

        quantity: Number(novaQuantidade),
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.message || "Erro ao atualizar livro.");
    }

    mostrarSucesso("Livro atualizado com sucesso.");

    await carregarLivros();
  } catch (error) {
    mostrarErro(error.message);
  }
}

async function excluirLivro(id) {
  const confirmar = confirm("Deseja realmente excluir este livro?");

  if (!confirmar) {
    return;
  }

  try {
    const resposta = await fetch(`${API}/books/excluir/${id}`, {
      method: "DELETE",
    });

    if (!resposta.ok) {
      let dados = {};

      try {
        dados = await resposta.json();
      } catch {}

      throw new Error(dados.message || "Erro ao excluir livro.");
    }

    mostrarSucesso("Livro excluído com sucesso.");

    await carregarLivros();
  } catch (error) {
    mostrarErro(error.message);
  }
}

btnCadastrar.addEventListener("click", cadastrarLivro);

btnAtualizar.addEventListener("click", carregarLivros);

pesquisa.addEventListener("input", filtrarLivros);

filtroEstoque.addEventListener("change", filtrarLivros);

function mostrarErro(mensagem) {
  erro.textContent = mensagem;

  erro.style.display = "block";

  sucesso.style.display = "none";
}

function mostrarSucesso(mensagem) {
  sucesso.textContent = mensagem;

  sucesso.style.display = "block";

  erro.style.display = "none";
}

function esconderMensagens() {
  erro.style.display = "none";

  sucesso.style.display = "none";
}

carregarLivros();
