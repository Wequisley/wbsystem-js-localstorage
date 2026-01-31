// Busca os produtos do estoque
let produtos = JSON.parse(localStorage.getItem("produtos")) || [];

function renderizarConsulta() {
    const lista = document.getElementById("listaConsultaCompleta");
    if (!lista) return;
    lista.innerHTML = "";

    if (produtos.length === 0) {
        lista.innerHTML = "<li>Nenhum produto cadastrado.</li>";
        return;
    }

    produtos.forEach((produto, index) => {
        let li = document.createElement("li");
        li.className = "item-produto";
        li.innerHTML = `
            <div class="info-produto">
                <strong>${produto.nome}</strong><br>
                Preço: R$ ${Number(produto.preco).toFixed(2)} | 
                Estoque: <span id="estoque-${index}">${produto.estoque}</span> un
            </div>
            <button class="btn-venda" onclick="adicionarVenda(event, ${index})">
                Adicionar à venda
            </button>
        `;
        // Clique no fundo para editar
        li.onclick = () => window.location.href = `cadastro.html?editar=${index}`;
        lista.appendChild(li);
    });
}

function adicionarVenda(event, index) {
    event.stopPropagation(); // Impede de abrir a edição ao clicar no botão
    let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    let produto = produtos[index];

    if (produto.estoque > 0) {
        carrinho.push({
            nome: produto.nome,
            preco: produto.preco,
            gasto: produto.gasto || 0 // Pega o custo do produto
        });
        localStorage.setItem("carrinho", JSON.stringify(carrinho));
        alert(`${produto.nome} adicionado!`);
    } else {
        alert("Produto sem estoque!");
    }
}

function filtrarProdutos() {
    let termo = document.getElementById("inputBusca").value.toLowerCase();
    let itens = document.getElementsByClassName("item-produto");
    Array.from(itens).forEach(item => {
        let nome = item.querySelector("strong").innerText.toLowerCase();
        item.style.display = nome.includes(termo) ? "flex" : "none";
    });
}

document.addEventListener("DOMContentLoaded", renderizarConsulta);