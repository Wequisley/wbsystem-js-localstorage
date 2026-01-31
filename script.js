let produtos = JSON.parse(localStorage.getItem("produtos")) || [];
let venda = [];

listarProdutos();

// CADASTRAR PRODUTO
let indexEdicao = null; 
function cadastrarProduto() {
  let nome = document.getElementById("nomeProduto").value;
  let preco = document.getElementById("precoProduto").value;
  let gasto = document.getElementById("gastoProduto").value;
  let estoque = document.getElementById("estoqueProduto").value;

  if (nome === "" || preco === "" || gasto === "" || estoque === "") {
    alert("Preencha todos os campos!");
    return;
  }

  const dadosProduto = {
    nome: nome,
    preco: Number(preco),
    gasto: Number(gasto),
    estoque: Number(estoque)
  };

  if (indexEdicao !== null) {
    produtos[indexEdicao] = dadosProduto;
    indexEdicao = null; 
    
    const btn = document.querySelector("button[onclick='cadastrarProduto()']");
    btn.innerText = "Cadastrar"; 
    btn.style.backgroundColor = ""; 
    alert("Produto atualizado com sucesso!");
  } else {
    produtos.push(dadosProduto);
    alert("Produto cadastrado!");
  }

  salvarProdutos(); 
  listarProdutos(); 
  limparCampos();
}

function limparCampos() {
  document.getElementById("nomeProduto").value = "";
  document.getElementById("precoProduto").value = "";
  document.getElementById("gastoProduto").value = ""; 
  document.getElementById("estoqueProduto").value = "";
}

// --- NOVAS FUNÇÕES DE GESTÃO (BACKUP E RESET) ---

function baixarDadosProdutos() {
    if (produtos.length === 0) return alert("Não há produtos para baixar.");
    let csv = "Nome;Preco;Gasto;Estoque\n";
    produtos.forEach(p => {
        csv += `${p.nome};${p.preco};${p.gasto || 0};${p.estoque}\n`;
    });
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Estoque_Backup.csv";
    link.click();
}

function importarDadosProdutos(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = function(e) {
        try {
            const linhas = e.target.result.split("\n");
            let novosProdutos = [];
            for (let i = 1; i < linhas.length; i++) {
                const linha = linhas[i].trim();
                if (!linha) continue;
                const col = linha.split(";");
                novosProdutos.push({
                    nome: col[0],
                    preco: Number(col[1]),
                    gasto: Number(col[2]),
                    estoque: Number(col[3])
                });
            }
            if (confirm("Deseja substituir seu estoque atual pelos dados do arquivo?")) {
                produtos = novosProdutos;
                salvarProdutos();
                listarProdutos();
                alert("Importação concluída!");
            }
        } catch (err) { alert("Erro ao ler o arquivo CSV."); }
    };
    leitor.readAsText(arquivo, "UTF-8");
}

function resetarEstoque() {
    if (confirm("ATENÇÃO: Isso apagará TODOS os produtos. Tem certeza?")) {
        produtos = [];
        salvarProdutos();
        listarProdutos();
    }
}

// --- LISTAGEM E VISUAL ---

function listarProdutos() {
  let lista = document.getElementById("listaProdutos");
  if(!lista) return;
  lista.innerHTML = "";

  produtos.forEach((produto, index) => {
    let lucroUnitario = produto.preco - (produto.gasto || 0);
    let li = document.createElement("li");
    li.className = "produto-card"; // Importante para o CSS novo funcionar

    li.innerHTML = `
      <div class="info-produto">
        <strong>${produto.nome}</strong>
        <span>Venda: R$ ${Number(produto.preco).toFixed(2)} | Gasto: R$ ${Number(produto.gasto || 0).toFixed(2)}</span><br>
        <span class="lucro-destaque">Lucro Unit: R$ ${lucroUnitario.toFixed(2)}</span>
        <span style="margin-left: 10px;">Estoque: <b>${produto.estoque}</b></span>
      </div>
      <div class="btn-acoes-card">
        <button class="btn-edit" onclick="editarProduto(${index})">Editar</button>
        <button class="btn-del" onclick="removerProduto(${index})">X</button>
      </div>
    `;
    lista.appendChild(li);
  });
}

// --- LOGICA MANTIDA ---

window.onload = function() {
    const urlParams = new URLSearchParams(window.location.search);
    const indexParaEditar = urlParams.get('editar');
    if (indexParaEditar !== null) { editarProduto(parseInt(indexParaEditar)); }
};

function salvarProdutos() {
  localStorage.setItem("produtos", JSON.stringify(produtos));
}

function removerProduto(index) {
  if(confirm("Excluir produto?")) {
      produtos.splice(index, 1);
      salvarProdutos();
      listarProdutos();
  }
}

function editarProduto(index) {
  const produto = produtos[index];
  document.getElementById("nomeProduto").value = produto.nome;
  document.getElementById("precoProduto").value = produto.preco;
  document.getElementById("gastoProduto").value = produto.gasto || 0;
  document.getElementById("estoqueProduto").value = produto.estoque;

  indexEdicao = index;
  const btn = document.querySelector("button[onclick='cadastrarProduto()']");
  btn.innerText = "Salvar Alterações";
  btn.style.backgroundColor = "#ffc107";
  window.scrollTo(0,0);
}

function renderizarConsulta() {
    const lista = document.getElementById("listaConsultaCompleta");
    if(!lista) return;
    lista.innerHTML = "";
    if (produtos.length === 0) {
        lista.innerHTML = "<li>Nenhum produto cadastrado.</li>";
        return;
    }
    produtos.forEach((produto, index) => {
        let li = document.createElement("li");
        li.className = "item-produto";
        li.innerHTML = `<strong>${produto.nome}</strong><br>R$ ${Number(produto.preco).toFixed(2)} | Estoque: ${produto.estoque}`;
        li.onclick = () => voltarParaEditar(index);
        lista.appendChild(li);
    });
}

function voltarParaEditar(index) {
    window.location.href = `index.html?editar=${index}`;
}

renderizarConsulta();