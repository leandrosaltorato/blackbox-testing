const API = "http://localhost:3000";

let usuarios = [];

const nome = document.getElementById("nome");

const email = document.getElementById("email");

const btnCadastrar = document.getElementById("btnCadastrar");

const btnAtualizar = document.getElementById("btnAtualizar");

const pesquisa = document.getElementById("pesquisa");

const listaUsuarios = document.getElementById("listaUsuarios");

const totalUsuarios = document.getElementById("totalUsuarios");

const usuariosCadastrados = document.getElementById("usuariosCadastrados");

const emprestimosAtivos = document.getElementById("emprestimosAtivos");

const erro = document.getElementById("erro");

const sucesso = document.getElementById("sucesso");

async function carregarUsuarios() {
  try {
    const resposta = await fetch(`${API}/users/listar`);

    if (!resposta.ok) {
      throw new Error("Erro ao carregar usuários.");
    }

    usuarios = await resposta.json();

    atualizarIndicadores();

    filtrarUsuarios();
  } catch (error) {
    mostrarErro(error.message);
  }
}

async function carregarEmprestimos() {
  try {
    const resposta = await fetch(`${API}/loans/listar`);

    if (!resposta.ok) {
      throw new Error("Erro ao carregar empréstimos.");
    }

    const emprestimos = await resposta.json();

    const ativos = emprestimos.filter((emprestimo) => !emprestimo.returnDate);

    emprestimosAtivos.textContent = ativos.length;
  } catch (error) {
    emprestimosAtivos.textContent = "0";
  }
}

function atualizarIndicadores() {
  totalUsuarios.textContent = usuarios.length;

  usuariosCadastrados.textContent = usuarios.length;
}

function filtrarUsuarios() {
  const texto = pesquisa.value.toLowerCase().trim();

  const resultado = usuarios.filter((usuario) => {
    const nomeUsuario = String(usuario.name || "").toLowerCase();

    const emailUsuario = String(usuario.email || "").toLowerCase();

    return nomeUsuario.includes(texto) || emailUsuario.includes(texto);
  });

  mostrarUsuarios(resultado);
}

function mostrarUsuarios(lista) {
  listaUsuarios.innerHTML = "";

  if (lista.length === 0) {
    listaUsuarios.innerHTML = `
            <tr>
                <td colspan="3">
                    Nenhum usuário encontrado.
                </td>
            </tr>
        `;

    return;
  }

  lista.forEach((usuario) => {
    const linha = document.createElement("tr");

    linha.innerHTML = `
            <td>${usuario.id}</td>

            <td>
                <strong>${usuario.name}</strong>
            </td>

            <td>
                ${usuario.email}
            </td>
        `;

    listaUsuarios.appendChild(linha);
  });
}

btnCadastrar.addEventListener("click", cadastrarUsuario);

async function cadastrarUsuario() {
  esconderMensagens();

  const nomeValor = nome.value.trim();

  const emailValor = email.value.trim();

  if (!nomeValor) {
    mostrarErro("Informe o nome do usuário.");

    return;
  }

  if (!emailValor) {
    mostrarErro("Informe o e-mail do usuário.");

    return;
  }

  try {
    const resposta = await fetch(`${API}/users/cadastrar`, {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        name: nomeValor,

        email: emailValor,
      }),
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.message || "Erro ao cadastrar usuário.");
    }

    mostrarSucesso("Usuário cadastrado com sucesso.");

    nome.value = "";
    email.value = "";

    await carregarUsuarios();
  } catch (error) {
    mostrarErro(error.message);
  }
}

pesquisa.addEventListener("input", filtrarUsuarios);

btnAtualizar.addEventListener("click", () => {
  carregarUsuarios();
  carregarEmprestimos();
});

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

carregarUsuarios();
carregarEmprestimos();
