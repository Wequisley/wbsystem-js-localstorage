let idServicoParaFinalizar = null;
let formaEscolhida = "";

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("dataEntrada").valueAsDate = new Date();
    renderizarTudo();
});

function adicionarServico() {
    const entrada = document.getElementById("dataEntrada").value;
    const prazo = document.getElementById("dataPrazo").value;
    const cliente = document.getElementById("cliente").value;
    const tipo = document.getElementById("tipoServico").value;
    const cobrado = parseFloat(document.getElementById("valorCobrado").value) || 0;
    const custo = parseFloat(document.getElementById("custoServico").value) || 0;

    if (!cliente || !prazo || !tipo) return alert("Preencha os campos obrigatórios!");

    const novoServico = {
        id: Date.now(),
        entrada, prazo, cliente, tipo, cobrado, custo, lucro: cobrado - custo,
        valorTaxaMaquininha: 0
    };

    let pendentes = JSON.parse(localStorage.getItem("servicos")) || [];
    pendentes.push(novoServico);
    pendentes.sort((a, b) => new Date(a.prazo) - new Date(b.prazo));
    localStorage.setItem("servicos", JSON.stringify(pendentes));
    limparCampos();
    renderizarTudo();
}

function limparCampos() {
    document.getElementById("cliente").value = "";
    document.getElementById("tipoServico").value = "";
    document.getElementById("valorCobrado").value = "";
    document.getElementById("custoServico").value = "";
    document.getElementById("dataPrazo").value = "";
}

function renderizarTudo() {
    renderizarPendentes();
    renderizarFinalizados();
}

function renderizarPendentes() {
    const corpo = document.getElementById("corpoServicos");
    let pendentes = JSON.parse(localStorage.getItem("servicos")) || [];
    corpo.innerHTML = "";
    pendentes.forEach(s => {
        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${formatarData(s.entrada)}</td>
            <td style="color: blue; font-weight: bold;">${formatarData(s.prazo)}</td>
            <td>${s.cliente}</td><td>${s.tipo}</td>
            <td>R$ ${s.cobrado.toFixed(2).replace(".", ",")}</td>
            <td>R$ ${s.custo.toFixed(2).replace(".", ",")}</td>
            <td>
                <button onclick="abrirModalFinalizar(${s.id})" style="background:green; color:white; border:none; padding:5px; cursor:pointer; border-radius:3px;">Finalizar</button>
                <button onclick="excluirRegistro(${s.id}, 'servicos')" style="background:red; color:white; border:none; padding:5px; cursor:pointer; border-radius:3px;">X</button>
            </td>`;
        corpo.appendChild(tr);
    });
}

function renderizarFinalizados() {
    const corpo = document.getElementById("corpoFinalizados");
    const resumo = document.getElementById("resumoMensal");
    const estatisticas = document.getElementById("estatisticasPagamento");
    
    let finalizados = JSON.parse(localStorage.getItem("servicosFinalizados")) || [];
    corpo.innerHTML = "";
    
    // Variáveis para o resumo geral
    let tE = 0, tG = 0, tL = 0;

    // Objeto para contar tipos de pagamento
    const contagem = {
        "Pix": { qtd: 0, total: 0, cor: "#32bcad" },
        "Dinheiro": { qtd: 0, total: 0, cor: "#28a745" },
        "Crédito": { qtd: 0, total: 0, cor: "#007bff" },
        "Débito": { qtd: 0, total: 0, cor: "#5b32bc" }
    };

    finalizados.forEach(s => {
        tE += s.cobrado; 
        tG += s.custo; 
        tL += s.lucro;

        // Lógica de contagem por tipo (usando 'includes' para pegar crédito mesmo com parcelas)
        Object.keys(contagem).forEach(tipo => {
            if (s.formaPagamento && s.formaPagamento.includes(tipo)) {
                contagem[tipo].qtd++;
                contagem[tipo].total += s.cobrado;
            }
        });

        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${s.dataConclusao}</td><td>${s.cliente}</td><td>${s.tipo}</td>
            <td style="font-size: 12px; font-weight:bold;">${s.formaPagamento}</td>
            <td>R$ ${s.cobrado.toFixed(2).replace(".", ",")}</td>
            <td style="color: green; font-weight: bold;">R$ ${s.lucro.toFixed(2).replace(".", ",")}</td>
            <td>
                <button onclick="editarFinalizado(${s.id})" style="background:#ffc107; border:none; padding:5px; cursor:pointer; border-radius:3px;">Edit</button>
                <button onclick="excluirRegistro(${s.id}, 'servicosFinalizados')" style="background:red; color:white; border:none; padding:5px; cursor:pointer; border-radius:3px;">X</button>
            </td>`;
        corpo.appendChild(tr);
    });

    // Renderiza o Resumo Geral (Laranja, Vermelho, Verde)
    resumo.innerHTML = `
        <span style="color: #dd7a00;">Faturamento: R$ ${tE.toFixed(2).replace(".", ",")}</span>
        <span style="color: #333;">&nbsp; | &nbsp;</span>
        <span style="color: #FF4444;">Gastos: R$ ${tG.toFixed(2).replace(".", ",")}</span>
        <span style="color: #333;">&nbsp; | &nbsp;</span>
        <span style="color: #00C851;">Lucro: R$ ${tL.toFixed(2).replace(".", ",")}</span>
    `;

    // Renderiza os "quadradinhos" de estatísticas por tipo
    estatisticas.innerHTML = "";
    Object.keys(contagem).forEach(tipo => {
        const info = contagem[tipo];
        let div = document.createElement("div");
        div.style = `background: white; border: 1px solid ${info.cor}; border-left: 5px solid ${info.cor}; padding: 10px; border-radius: 5px; text-align: center; box-shadow: 2px 2px 5px rgba(0,0,0,0.05);`;
        div.innerHTML = `
            <div style="font-size: 12px; color: #666; font-weight: bold;">${tipo.toUpperCase()} (${info.qtd})</div>
            <div style="font-size: 16px; color: ${info.cor}; font-weight: bold;">R$ ${info.total.toFixed(2).replace(".", ",")}</div>
        `;
        estatisticas.appendChild(div);
    });
}

function abrirModalFinalizar(id) {
    idServicoParaFinalizar = id;
    formaEscolhida = "";
    document.getElementById("etapa1").style.display = "block";
    document.getElementById("etapaCartao").style.display = "none";
    document.getElementById("modalPagamento").style.display = "block";
}

function fecharModal() {
    document.getElementById("modalPagamento").style.display = "none";
}

function proximoPasso(forma) {
    formaEscolhida = forma;
    if (forma === 'Crédito' || forma === 'Débito') {
        document.getElementById("etapa1").style.display = "none";
        document.getElementById("etapaCartao").style.display = "block";
        document.getElementById("txtCartao").innerText = "Taxa do " + forma;
        document.getElementById("divParcelas").style.display = (forma === 'Crédito') ? "block" : "none";
    } else {
        processarFinalizacao(forma, 0, 1);
    }
}

function finalizarComCartao() {
    const taxa = parseFloat(document.getElementById("taxaMaquininha").value) || 0;
    const parcelas = document.getElementById("qtdParcelas").value;
    processarFinalizacao(formaEscolhida, taxa, parcelas);
}

function processarFinalizacao(forma, taxaPerc, parc) {
    let pendentes = JSON.parse(localStorage.getItem("servicos")) || [];
    let finalizados = JSON.parse(localStorage.getItem("servicosFinalizados")) || [];
    const index = pendentes.findIndex(s => s.id === idServicoParaFinalizar);

    if (index !== -1) {
        let s = pendentes.splice(index, 1)[0];
        const vTaxa = s.cobrado * (taxaPerc / 100);
        
        s.dataConclusao = new Date().toLocaleDateString();
        s.formaPagamento = forma + (parc > 1 ? ` (${parc}x)` : "");
        s.valorTaxaMaquininha = vTaxa;
        s.lucro = s.cobrado - s.custo - vTaxa;

        finalizados.push(s);
        localStorage.setItem("servicos", JSON.stringify(pendentes));
        localStorage.setItem("servicosFinalizados", JSON.stringify(finalizados));
        fecharModal();
        renderizarTudo();
    }
}

function editarFinalizado(id) {
    let finalizados = JSON.parse(localStorage.getItem("servicosFinalizados")) || [];
    const index = finalizados.findIndex(s => s.id === id);
    if (index !== -1) {
        let s = finalizados[index];
        const nValor = prompt("Novo Valor Cobrado:", s.cobrado);
        if (nValor === null) return;
        const nCusto = prompt("Novo Custo Material:", s.custo);
        
        s.cobrado = parseFloat(nValor) || 0;
        s.custo = parseFloat(nCusto) || 0;
        s.lucro = s.cobrado - s.custo - (s.valorTaxaMaquininha || 0);
        
        localStorage.setItem("servicosFinalizados", JSON.stringify(finalizados));
        renderizarTudo();
    }
}

function formatarData(data) {
    if (!data) return "";
    if (data.includes("/")) return data; // Já formatada
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
}

function excluirRegistro(id, chave) {
    if (confirm("Excluir este registro?")) {
        let dados = JSON.parse(localStorage.getItem(chave)) || [];
        localStorage.setItem(chave, JSON.stringify(dados.filter(i => i.id !== id)));
        renderizarTudo();
    }
}

function baixarRelatorioServicos() {
    let p = JSON.parse(localStorage.getItem("servicos")) || [];
    let f = JSON.parse(localStorage.getItem("servicosFinalizados")) || [];
    let csv = "Status;Data;Cliente;Servico;Pagamento;Valor;Custo;Taxa;Lucro\n";
    
    // Pendentes
    p.forEach(s => {
        csv += `PENDENTE;${s.entrada};${s.cliente};${s.tipo};-;${s.cobrado};${s.custo};0;${s.lucro}\n`;
    });
    // Finalizados
    f.forEach(s => {
        csv += `FINALIZADO;${s.dataConclusao};${s.cliente};${s.tipo};${s.formaPagamento};${s.cobrado};${s.custo};${s.valorTaxaMaquininha};${s.lucro}\n`;
    });

    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Relatorio_OS.csv";
    link.click();
}

// FUNÇÃO DE IMPORTAÇÃO QUE ESTAVA FALTANDO
function importarDadosServicos(event) {
    const arquivo = event.target.files[0];
    if (!arquivo) return;

    const leitor = new FileReader();
    leitor.onload = function(e) {
        const linhas = e.target.result.split("\n");
        let nPendentes = [], nFinalizados = [];

        for (let i = 1; i < linhas.length; i++) {
            const linha = linhas[i].trim();
            if (!linha) continue;
            const col = linha.split(";");

            const s = {
                id: Date.now() + i,
                cliente: col[2],
                tipo: col[3],
                formaPagamento: col[4],
                cobrado: parseFloat(col[5]) || 0,
                custo: parseFloat(col[6]) || 0,
                valorTaxaMaquininha: parseFloat(col[7]) || 0,
                lucro: parseFloat(col[8]) || 0
            };

            if (col[0] === "PENDENTE") {
                s.entrada = col[1];
                s.prazo = col[1];
                nPendentes.push(s);
            } else {
                s.dataConclusao = col[1];
                nFinalizados.push(s);
            }
        }

        if (confirm("Importar dados? Isso substituirá os atuais.")) {
            localStorage.setItem("servicos", JSON.stringify(nPendentes));
            localStorage.setItem("servicosFinalizados", JSON.stringify(nFinalizados));
            renderizarTudo();
        }
    };
    leitor.readAsText(arquivo, "UTF-8");
}

function resetarTodosServicos() {
    // Mensagem mais clara para o usuário
    if (confirm("Atenção: Isso apagará apenas os dados desta página (Pendentes e Finalizados). Outras páginas não serão afetadas. Deseja continuar?")) {
        
        // Em vez de clear(), removemos apenas as chaves específicas desta página
        localStorage.removeItem("servicos");
        localStorage.removeItem("servicosFinalizados");
        
        // Atualiza as tabelas e o resumo financeiro na tela
        renderizarTudo();
        
        alert("Dados de Ordem de Serviço resetados com sucesso!");
    }
}