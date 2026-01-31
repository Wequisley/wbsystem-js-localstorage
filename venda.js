let modoCartaoGlobal = "";

// --- RENDERIZAR CARRINHO ---
function renderizarVenda() {
    const listaVenda = document.getElementById("listaVenda");
    const totalExibicao = document.getElementById("totalVenda");
    if (!listaVenda || !totalExibicao) return;

    let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    listaVenda.innerHTML = ""; 
    let somaTotal = 0;

    if (carrinho.length === 0) {
        listaVenda.innerHTML = "<li style='color:gray; text-align:center;'>Carrinho vazio</li>";
        totalExibicao.innerText = "0.00";
        return;
    }

    carrinho.forEach((item, index) => {
        let li = document.createElement("li");
        li.style = "display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid #eee;";
        li.innerHTML = `
            <span>${item.nome} - R$ ${Number(item.preco).toFixed(2)}</span>
            <button onclick="removerDoCarrinho(${index})" style="color:red; border:none; background:none; cursor:pointer;">Remover</button>
        `;
        listaVenda.appendChild(li);
        somaTotal += Number(item.preco);
    });
    totalExibicao.innerText = somaTotal.toFixed(2);
}

function removerDoCarrinho(index) {
    let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    carrinho.splice(index, 1);
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
    renderizarVenda();
}

function limparVenda() {
    if(confirm("Limpar carrinho?")) {
        localStorage.removeItem("carrinho");
        renderizarVenda();
    }
}

// --- LOGICA DO MODAL ---
function finalizarVenda() {
    let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    if (carrinho.length === 0) return alert("Adicione produtos primeiro!");
    document.getElementById("modalPagamento").style.display = "flex";
}

function fecharModalPagamento() {
    document.getElementById("modalPagamento").style.display = "none";
    voltarModal();
}

function abrirConfigCartao(tipo) {
    modoCartaoGlobal = tipo;
    document.getElementById('selecaoMetodo').style.display = 'none';
    document.getElementById('opcoesCartao').style.display = 'flex';
    document.getElementById('tituloCartao').innerText = "Venda no " + tipo;
    
    // Ajuste de visualização de parcelas e taxas iniciais
    document.getElementById('divParcelas').style.display = (tipo === 'Crédito') ? 'block' : 'none';
    document.getElementById('taxaMaquininha').value = (tipo === 'Débito') ? '0.75' : '4.99';

    document.getElementById('btnConfirmarCartao').onclick = () => confirmarPagamento(tipo);
}

function voltarModal() {
    document.getElementById('selecaoMetodo').style.display = 'flex';
    document.getElementById('opcoesCartao').style.display = 'none';
}

// --- PROCESSAR VENDA ---
function confirmarPagamento(forma) {
    let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
    let estoque = JSON.parse(localStorage.getItem("produtos")) || [];
    let somaTotalBruto = 0;
    let somaTotalCusto = 0;
    let itensVendidos = [];

    carrinho.forEach(item => {
        let pEstoque = estoque.find(p => p.nome.trim() === item.nome.trim());
        let custoProd = pEstoque ? Number(pEstoque.gasto) : 0;
        if (pEstoque && pEstoque.estoque > 0) pEstoque.estoque--;

        somaTotalBruto += Number(item.preco);
        somaTotalCusto += custoProd;
        itensVendidos.push({ 
            nome: item.nome, 
            preco: Number(item.preco), 
            gasto: custoProd 
        });
    });

    let taxaValorTotal = 0;
    let infoPagamento = forma;

    // Cálculo de Taxas para Cartão
    if (forma === 'Crédito' || forma === 'Débito') {
        let taxaPerc = parseFloat(document.getElementById("taxaMaquininha").value) || 0;
        taxaValorTotal = somaTotalBruto * (taxaPerc / 100);
        
        if (forma === 'Crédito') {
            let parc = document.getElementById("parcelas").value;
            infoPagamento = `Crédito ${parc}x`;
        }
    }

    let novaVenda = {
        id: Date.now(),
        data: new Date().toLocaleDateString(),
        bruto: somaTotalBruto,
        custo: somaTotalCusto,
        taxa: taxaValorTotal,
        lucro: (somaTotalBruto - somaTotalCusto - taxaValorTotal),
        itens: itensVendidos,
        pagamento: infoPagamento,
        tipoOriginal: forma
    };

    let historico = JSON.parse(localStorage.getItem("historicoVendas")) || [];
    historico.push(novaVenda);
    
    localStorage.setItem("historicoVendas", JSON.stringify(historico));
    localStorage.setItem("produtos", JSON.stringify(estoque));
    localStorage.setItem("carrinho", JSON.stringify([])); 

    fecharModalPagamento();
    alert("Venda concluída!");
    renderizarVenda();
    renderizarHistorico();
    atualizarFaturamento();
}

// --- RENDERIZAR HISTÓRICO ---
function renderizarHistorico() {
    const corpo = document.getElementById("corpoHistorico");
    const spanTotalItens = document.getElementById("totalItensRelatorio");
    if (!corpo) return;

    let historico = JSON.parse(localStorage.getItem("historicoVendas")) || [];
    corpo.innerHTML = "";
    let totalItensContador = 0;

    historico.forEach(venda => {
        venda.itens.forEach((item, index) => {
            totalItensContador++;
            let tr = document.createElement("tr");
            let taxaIndividual = (venda.taxa || 0) / venda.itens.length;
            let lucroItem = item.preco - item.gasto - taxaIndividual;

            tr.innerHTML = `
                <td>${venda.data}</td>
                <td>${item.nome}</td>
                <td>R$ ${item.preco.toFixed(2)}</td>
                <td style="color:red">R$ ${item.gasto.toFixed(2)}</td>
                <td style="color:green; font-weight:bold">R$ ${lucroItem.toFixed(2)}</td>
                <td><small>${venda.pagamento}</small></td>
                <td><button onclick="excluirItem(${venda.id}, ${index})" style="background:red; color:white; border:none; border-radius:3px; cursor:pointer; padding:2px 6px;">X</button></td>
            `;
            corpo.appendChild(tr);
        });
    });
    if(spanTotalItens) spanTotalItens.innerText = totalItensContador;
}

// --- ATUALIZAR FATURAMENTO ---
function atualizarFaturamento() {
    let historico = JSON.parse(localStorage.getItem("historicoVendas")) || [];
    const statsDiv = document.getElementById("estatisticasVendas");
    
    let totais = { 
        Pix: { v: 0, q: 0, c: "#32bcad" }, 
        Dinheiro: { v: 0, q: 0, c: "#28a745" }, 
        Crédito: { v: 0, q: 0, c: "#6f42c1" }, 
        Débito: { v: 0, q: 0, c: "#007bff" } 
    };

    let fatBruto = 0, fatLucro = 0;

    historico.forEach(v => {
        fatBruto += v.bruto;
        fatLucro += v.lucro;
        if (totais[v.tipoOriginal]) {
            totais[v.tipoOriginal].v += v.bruto;
            totais[v.tipoOriginal].q += 1;
        }
    });

    if(document.getElementById("valorFaturamento")) 
        document.getElementById("valorFaturamento").innerText = fatBruto.toFixed(2).replace(".", ",");
    if(document.getElementById("valorLucro"))
        document.getElementById("valorLucro").innerText = fatLucro.toFixed(2).replace(".", ",");

    if(statsDiv) {
        statsDiv.innerHTML = "";
        Object.keys(totais).forEach(t => {
            statsDiv.innerHTML += `
                <div style="background:white; padding:10px; border-radius:8px; border-left: 5px solid ${totais[t].c}; box-shadow: 2px 2px 5px rgba(0,0,0,0.05);">
                    <div style="display:flex; justify-content:space-between;">
                        <small style="color:gray">${t}</small>
                        <span style="background:${totais[t].c}; color:white; border-radius:10px; padding:1px 6px; font-size:10px;">${totais[t].q} vend.</span>
                    </div>
                    <strong style="color:${totais[t].c}">R$ ${totais[t].v.toFixed(2)}</strong>
                </div>
            `;
        });
    }
}

// --- IMPORTAR/EXPORTAR E RESET ---
function importarDados(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = function(e) {
        const conteudo = e.target.result;
        const linhas = conteudo.split("\n");
        let novoHistorico = [];
        for (let i = 1; i < linhas.length; i++) {
            if (linhas[i].trim() === "") continue;
            const colunas = linhas[i].split(";");
            if (colunas.length >= 6) {
                novoHistorico.push({
                    id: Date.now() + i,
                    data: colunas[0],
                    bruto: parseFloat(colunas[2]),
                    custo: parseFloat(colunas[3]),
                    taxa: 0,
                    lucro: parseFloat(colunas[4]),
                    pagamento: colunas[5],
                    tipoOriginal: colunas[5].split(" ")[0],
                    itens: [{ nome: colunas[1], preco: parseFloat(colunas[2]), gasto: parseFloat(colunas[3]) }]
                });
            }
        }
        let histAtual = JSON.parse(localStorage.getItem("historicoVendas")) || [];
        localStorage.setItem("historicoVendas", JSON.stringify(histAtual.concat(novoHistorico)));
        location.reload();
    };
    leitor.readAsText(arquivo);
}

function excluirItem(vendaId, itemIndex) {
    if(confirm("Excluir este item?")) {
        let historico = JSON.parse(localStorage.getItem("historicoVendas")) || [];
        let vIdx = historico.findIndex(v => v.id === vendaId);
        if (vIdx !== -1) {
            historico[vIdx].itens.splice(itemIndex, 1);
            if (historico[vIdx].itens.length === 0) historico.splice(vIdx, 1);
            localStorage.setItem("historicoVendas", JSON.stringify(historico));
            renderizarHistorico();
            atualizarFaturamento();
        }
    }
}

function resetarHistorico() {
    if(confirm("Apagar tudo?")) {
        localStorage.removeItem("historicoVendas");
        location.reload();
    }
}

function baixarPlanilha() {
    let historico = JSON.parse(localStorage.getItem("historicoVendas")) || [];
    let csv = "Data;Produto;Venda(R$);Gasto(R$);Lucro(R$);Pagamento\n";
    historico.forEach(v => {
        v.itens.forEach(i => { 
            let taxaInd = (v.taxa || 0) / v.itens.length;
            csv += `${v.data};${i.nome};${i.preco.toFixed(2)};${i.gasto.toFixed(2)};${(i.preco - i.gasto - taxaInd).toFixed(2)};${v.pagamento}\n`;
        });
    });
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Relatorio_Vendas.csv";
    link.click();
}

document.addEventListener("DOMContentLoaded", () => {
    renderizarVenda();
    renderizarHistorico();
    atualizarFaturamento();
});