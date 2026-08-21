const API = "http://localhost:3000";

let emprestimos = [];
let livros = [];
let usuarios = [];

const usuario = document.getElementById("usuario");

const livro = document.getElementById("livro");

const btnEmprestar = document.getElementById("btnEmprestar");

const btnAtualizar = document.getElementById("btnAtualizar");

const pesquisa = document.getElementById("pesquisa");

const filtroStatus = document.getElementById("filtroStatus");

const listaEmprestimos = document.getElementById("listaEmprestimos");

const informacaoLivro = document.getElementById("informacaoLivro");

const totalEmprestimos = document.getElementById("totalEmprestimos");

const emprestimosAtivos = document.getElementById("emprestimosAtivos");

const emprestimosDevolvidos = document.getElementById("emprestimosDevolvidos");

const erro = document.getElementById("erro");

const sucesso = document.getElementById("sucesso");

async function carregarDados() {
  try {
    const [respostaUsuarios, respostaLivros, respostaEmprestimos] =
      await Promise.all([
        fetch(`${API}/users/listar`),

        fetch(`${API}/books/listar`),

        fetch(`${API}/loans/listar`),
      ]);

    if (!respostaUsuarios.ok) {
      throw new Error("Erro ao carregar usuários.");
    }

    if (!respostaLivros.ok) {
      throw new Error("Erro ao carregar livros.");
    }

    if (!respostaEmprestimos.ok) {
      throw new Error("Erro ao carregar empréstimos.");
    }

    usuarios = await respostaUsuarios.json();

    livros = await respostaLivros.json();

    emprestimos = await respostaEmprestimos.json();

    preencherUsuarios();

    preencherLivros();

    atualizarIndicadores();

    filtrarEmprestimos();
  } catch (error) {
    mostrarErro(error.message);
  }
}

function preencherUsuarios() {
  usuario.innerHTML = `
        <option value="">
            Selecione um usuário
        </option>
    `;

  usuarios.forEach((item) => {
    const option = document.createElement("option");

    option.value = item.id;

    option.textContent = item.name;

    usuario.appendChild(option);
  });
}

function preencherLivros() {
  livro.innerHTML = `
        <option value="">
            Selecione um livro
        </option>
    `;

  livros.forEach((item) => {
    const option = document.createElement("option");

    option.value = item.id;

    option.textContent = `${item.title} - ${item.author}`;

    livro.appendChild(option);
  });
}

livro.addEventListener("change", mostrarInformacaoLivro);

function mostrarInformacaoLivro() {
  const id = Number(livro.value);

  const item = livros.find((livro) => livro.id === id);

  if (!item) {
    informacaoLivro.innerHTML = `
            <span>
                Selecione um livro para consultar as informações.
            </span>
        `;

    return;
  }

  informacaoLivro.innerHTML = `
        <strong>${item.title}</strong>
        <span>Autor: ${item.author}</span>
    `;
}

btnEmprestar.addEventListener("click", registrarEmprestimo);

async function registrarEmprestimo() {
  esconderMensagens();

  const userId = Number(usuario.value);

  const bookId = Number(livro.value);

  if (!userId) {
    mostrarErro("Selecione um usuário.");

    return;
  }

  if (!bookId) {
    mostrarErro("Selecione um livro.");

    return;
  }

  try {
    const resposta = await fetch(`${API}/loans/cadastrar`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        userId,
        bookId,
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(
        dados.message || "Não foi possível registrar o empréstimo.",
      );
    }

    mostrarSucesso("Empréstimo registrado com sucesso.");

    usuario.value = "";
    livro.value = "";

    informacaoLivro.innerHTML = `
            <span>
                Selecione um livro para consultar as informações.
            </span>
        `;

    await carregarDados();
  } catch (error) {
    mostrarErro(error.message);
  }
}

function atualizarIndicadores() {
  totalEmprestimos.textContent = emprestimos.length;

  const ativos = emprestimos.filter((item) => !item.returnDate);

  const devolvidos = emprestimos.filter((item) => item.returnDate);

  emprestimosAtivos.textContent = ativos.length;

  emprestimosDevolvidos.textContent = devolvidos.length;
}

function filtrarEmprestimos() {
  const texto = pesquisa.value.toLowerCase().trim();

  const filtro = filtroStatus.value;

  const resultado = emprestimos.filter((item) => {
    const nomeUsuario = String(item.user?.name || "").toLowerCase();

    const tituloLivro = String(item.book?.title || "").toLowerCase();

    const correspondeTexto =
      nomeUsuario.includes(texto) || tituloLivro.includes(texto);

    let correspondeStatus = true;

    if (filtro === "ativos") {
      correspondeStatus = !item.returnDate;
    }

    if (filtro === "devolvidos") {
      correspondeStatus = Boolean(item.returnDate);
    }

    return correspondeTexto && correspondeStatus;
  });

  mostrarEmprestimos(resultado);
}

function mostrarEmprestimos(lista) {
  listaEmprestimos.innerHTML = "";

  if (lista.length === 0) {
    listaEmprestimos.innerHTML = `
            <tr>
                <td colspan="7">
                    Nenhum empréstimo encontrado.
                </td>
            </tr>
        `;

    return;
  }

  lista.forEach((item) => {
    const linha = document.createElement("tr");

    const data = item.createdAt
      ? new Date(item.createdAt).toLocaleDateString("pt-BR")
      : "-";

    const vencimento = item.dueDate
      ? new Date(item.dueDate).toLocaleDateString("pt-BR")
      : "-";

    const devolvido = Boolean(item.returnDate);

    const status = devolvido
      ? `<span class="badge verde">Devolvido</span>`
      : `<span class="badge amarelo">Ativo</span>`;

    const acao = devolvido
      ? `<span>Finalizado</span>`
      : `
                    <button
                        class="btn-devolver"
                        data-id="${item.id}"
                    >
                        Devolver
                    </button>
                `;

    linha.innerHTML = `
            <td>${item.id}</td>

            <td>
                ${item.user?.name || "-"}
            </td>

            <td>
                ${item.book?.title || "-"}
            </td>

            <td>${data}</td>

            <td>${vencimento}</td>

            <td>${status}</td>

            <td>${acao}</td>
        `;

    listaEmprestimos.appendChild(linha);
  });

  document.querySelectorAll(".btn-devolver").forEach((botao) => {
    botao.addEventListener("click", () => devolverLivro(botao.dataset.id));
  });
}

async function devolverLivro(id) {
  esconderMensagens();

  try {
    const resposta = await fetch(`${API}/loans/devolver/${id}`, {
      method: "PATCH",
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.message || "Erro ao realizar devolução.");
    }

    mostrarSucesso("Livro devolvido com sucesso.");

    await carregarDados();
  } catch (error) {
    mostrarErro(error.message);
  }
}

pesquisa.addEventListener("input", filtrarEmprestimos);

filtroStatus.addEventListener("change", filtrarEmprestimos);

btnAtualizar.addEventListener("click", carregarDados);

function mostrarErro(mensagem) {
  erro.textContent = mensagem;

  erro.style.display = "block";
}

function mostrarSucesso(mensagem) {
  sucesso.textContent = mensagem;

  sucesso.style.display = "block";
}

function esconderMensagens() {
  erro.style.display = "none";

  sucesso.style.display = "none";
}

carregarDados();
