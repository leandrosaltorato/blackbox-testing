const API = "http://localhost:3000";

const totalLivros = document.getElementById("totalLivros");

const totalUsuarios = document.getElementById("totalUsuarios");

const totalEmprestimos = document.getElementById("totalEmprestimos");

const livrosIndisponiveis = document.getElementById("livrosIndisponiveis");

const livrosRecentes = document.getElementById("livrosRecentes");

const statusServidor = document.getElementById("statusServidor");

const btnAtualizar = document.getElementById("btnAtualizar");

async function carregarDashboard() {
  try {
    const [respostaLivros, respostaUsuarios, respostaEmprestimos] =
      await Promise.all([
        fetch(`${API}/books/listar`),

        fetch(`${API}/users/listar`),

        fetch(`${API}/loans/listar`),
      ]);

    if (!respostaLivros.ok) {
      throw new Error("Erro ao carregar livros.");
    }

    if (!respostaUsuarios.ok) {
      throw new Error("Erro ao carregar usuários.");
    }

    if (!respostaEmprestimos.ok) {
      throw new Error("Erro ao carregar empréstimos.");
    }

    const livros = await respostaLivros.json();

    const usuarios = await respostaUsuarios.json();

    const emprestimos = await respostaEmprestimos.json();

    totalLivros.textContent = livros.length;

    totalUsuarios.textContent = usuarios.length;

    totalEmprestimos.textContent = emprestimos.length;

    const indisponiveis = livros.filter((livro) => livro.quantity === 0);

    livrosIndisponiveis.textContent = indisponiveis.length;

    mostrarLivros(livros);

    statusServidor.textContent = "Online";
  } catch (error) {
    console.error(error);

    statusServidor.textContent = "Indisponível";
  }
}

function mostrarLivros(livros) {
  livrosRecentes.innerHTML = "";

  if (livros.length === 0) {
    livrosRecentes.innerHTML = `
            <tr>
                <td colspan="4">
                    Nenhum livro cadastrado.
                </td>
            </tr>
        `;

    return;
  }

  livros
    .slice(-5)
    .reverse()
    .forEach((livro) => {
      const linha = document.createElement("tr");

      let status = "";

      if (livro.quantity === 0) {
        status = `
                    <span class="badge vermelho">
                        Indisponível
                    </span>
                `;
      } else if (livro.quantity <= 2) {
        status = `
                    <span class="badge amarelo">
                        ${livro.quantity} unidade(s)
                    </span>
                `;
      } else {
        status = `
                    <span class="badge verde">
                        ${livro.quantity} unidades
                    </span>
                `;
      }

      linha.innerHTML = `
                <td>${livro.id}</td>
                <td><strong>${livro.title}</strong></td>
                <td>${livro.author}</td>
                <td>${status}</td>
            `;

      livrosRecentes.appendChild(linha);
    });
}

btnAtualizar.addEventListener("click", carregarDashboard);

carregarDashboard();
