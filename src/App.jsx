import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './App.css';

function App() {
  // Modo de Operação do App
  const [modoAtual, setModoAtual] = useState('producao'); // 'producao' ou 'compras'

  // Persistência de Dados Básicos
  const [listaMateriais, setListaMateriais] = useState(() => {
    try {
      const materiaisSalvos = localStorage.getItem('revoo_materiais_v2');
      const parsed = materiaisSalvos ? JSON.parse(materiaisSalvos) : null;
      return Array.isArray(parsed) ? parsed : [
        'Adesivo Bopp Fosco Ac10',
        'Adesivo Bopp Fosco Bo10',
        'Adesivo Bopp Fosco Bo30',
        'Adesivo Bopp Transparente Ac10',
        'Adesivo Bopp Metalizado Ac10',
        'Adesivo Bopp Metalizado Bo10',
        'Adesivo Couche Ac10',
        'Adesivo Couche Bo10',
        'Adesivo Couche Bo30',
        'Adesivo Térmico Ac10',
        'Adesivo Térmico Bo10',
        'Adesivo Térmico Bo30',
        'Cartão 170g',
        'Cartão Inviolável',
        'Cartão Duplex',
        'Cartão Triplex',
        'Nylon ECN',
        'Termocolante'
      ];
    } catch (e) {
      return [];
    }
  });

  const [listaJumbos, setListaJumbos] = useState(() => {
    try {
      const jumbosSalvos = localStorage.getItem('revoo_jumbos_v1');
      const parsed = jumbosSalvos ? JSON.parse(jumbosSalvos) : null;
      return Array.isArray(parsed) ? parsed : [200, 222, 300, 400, 500, 750, 800, 1000];
    } catch (e) {
      return [200, 222, 300, 400, 500, 750, 800, 1000];
    }
  });

  const [fila, setFila] = useState(() => {
    try {
      const filaSalva = localStorage.getItem('revoo_fila_v2');
      const parsed = filaSalva ? JSON.parse(filaSalva) : null;
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });

  // Banco de dados histórico imutável
  const [historicoGeral, setHistoricoGeral] = useState(() => {
    try {
      const historicoSalvo = localStorage.getItem('revoo_historico_geral_v2');
      const parsed = historicoSalvo ? JSON.parse(historicoSalvo) : null;
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  });

  // Salvar estados no LocalStorage
  useEffect(() => { localStorage.setItem('revoo_materiais_v2', JSON.stringify(listaMateriais)); }, [listaMateriais]);
  useEffect(() => { localStorage.setItem('revoo_jumbos_v1', JSON.stringify(listaJumbos)); }, [listaJumbos]);
  useEffect(() => { localStorage.setItem('revoo_fila_v2', JSON.stringify(fila)); }, [fila]);
  useEffect(() => { localStorage.setItem('revoo_historico_geral_v2', JSON.stringify(historicoGeral)); }, [historicoGeral]);

  // Sincronizador Automático
  useEffect(() => {
    if (fila.length > 0) {
      setHistoricoGeral(prevHistorico => {
        let historicoAtualizado = [...prevHistorico];
        fila.forEach(itemFila => {
          const index = historicoAtualizado.findIndex(h => h.id === itemFila.id);
          if (index >= 0) {
            historicoAtualizado[index] = itemFila;
          } else {
            historicoAtualizado.push(itemFila);
          }
        });
        return historicoAtualizado;
      });
    }
  }, [fila]);

  // Variáveis do formulário e interface
  const [dataAtual, setDataAtual] = useState(new Date().toISOString().split('T')[0]);
  const [horaAtual, setHoraAtual] = useState(new Date().toTimeString().slice(0, 5));
  
  const [numeroOS, setNumeroOS] = useState('');
  const [isEstoque, setIsEstoque] = useState(false);
  const [operador, setOperador] = useState('');
  
  const [material, setMaterial] = useState(listaMateriais[0] || '');
  const [larguraOS, setLarguraOS] = useState('');
  const [metragemTotalOS, setMetragemTotalOS] = useState('');
  const [quantidadeBobinas, setQuantidadeBobinas] = useState(''); // Específico para Compras
  
  const [larguraJumbo, setLarguraJumbo] = useState(listaJumbos[0] || '');
  const [metragemInicialJumbo, setMetragemInicialJumbo] = useState('1000');

  // Variáveis de Modais
  const [menuGestaoAberto, setMenuGestaoAberto] = useState(false);
  const [itemConjugacaoComprasAberto, setItemConjugacaoComprasAberto] = useState(null);

  useEffect(() => {
    if (!larguraJumbo && listaJumbos.length > 0) setLarguraJumbo(listaJumbos[0]);
  }, [listaJumbos, larguraJumbo]);

  // Fila filtrada com base no modo selecionado
  const filaAtiva = fila.filter(item => item.modo === modoAtual);

  const handleMaterialChange = (e) => {
    const valorSelecionado = e.target.value;
    if (valorSelecionado === 'adicionar_novo') {
      const novoMaterial = window.prompt("Digite o nome exato do novo material:");
      if (novoMaterial && novoMaterial.trim() !== "") {
        const materialFormatado = novoMaterial.trim();
        if (!listaMateriais.includes(materialFormatado)) {
          setListaMateriais([...listaMateriais, materialFormatado]);
        }
        setMaterial(materialFormatado);
      } else {
        setMaterial(listaMateriais[0] || '');
      }
    } else {
      setMaterial(valorSelecionado);
    }
  };

  const excluirMaterialSelecionado = () => {
    if (!material || material === 'adicionar_novo') return;
    if (window.confirm(`Tem certeza que deseja apagar o material "${material}" da lista?`)) {
      const novaLista = listaMateriais.filter(mat => mat !== material);
      setListaMateriais(novaLista);
      setMaterial(novaLista.length > 0 ? novaLista[0] : '');
    }
  };

  const handleJumboChange = (e) => {
    const valorSelecionado = e.target.value;
    if (valorSelecionado === 'adicionar_novo') {
      const novoJumbo = window.prompt("Digite a largura exata do novo Jumbo (em mm):");
      if (novoJumbo && !isNaN(novoJumbo) && novoJumbo.trim() !== "") {
        const jumboFormatado = Number(novoJumbo.trim());
        if (!listaJumbos.includes(jumboFormatado)) {
          const novaListaDeJumbos = [...listaJumbos, jumboFormatado].sort((a, b) => a - b);
          setListaJumbos(novaListaDeJumbos);
        }
        setLarguraJumbo(jumboFormatado);
      } else {
        setLarguraJumbo(listaJumbos[0] || '');
      }
    } else {
      setLarguraJumbo(Number(valorSelecionado));
    }
  };

  const excluirJumboSelecionado = () => {
    if (!larguraJumbo || larguraJumbo === 'adicionar_novo') return;
    if (window.confirm(`Tem certeza que deseja apagar o jumbo de ${larguraJumbo}mm do banco de dados? Ele não aparecerá mais nas sugestões.`)) {
      const novaLista = listaJumbos.filter(jumbo => jumbo !== Number(larguraJumbo));
      setListaJumbos(novaLista);
      setLarguraJumbo(novaLista.length > 0 ? novaLista[0] : '');
    }
  };

  // Motor centralizado de cálculos de Refile e Área
  const calcularMetricasDoCorte = (largOS, metTotalOS, largJumbo, metInicialJumbo, arrayJumbosDisponiveis, modoApp, qtdBobinasReq) => {
    const bobinasPorCorte = Math.floor(largJumbo / largOS);

    if (bobinasPorCorte < 1) {
      return { erro: "A largura solicitada é maior que a largura do Jumbo." };
    }

    let producaoTotalUtil = 0;
    let metragemPendenteOS = 0;
    
    if (modoApp === 'producao') {
      producaoTotalUtil = bobinasPorCorte * metInicialJumbo;
      metragemPendenteOS = metTotalOS - producaoTotalUtil;
      if (metragemPendenteOS < 0) metragemPendenteOS = 0;
    }

    const sobraRefileLargura = largJumbo - (bobinasPorCorte * largOS);
    const areaTotalJumbo = ((largJumbo / 1000) * metInicialJumbo).toFixed(2);
    const areaUnitaria = ((largOS / 1000) * metInicialJumbo).toFixed(2);
    const areaUtilTotal = (bobinasPorCorte * parseFloat(areaUnitaria)).toFixed(2);
    const areaPerdaRefile = (parseFloat(areaTotalJumbo) - parseFloat(areaUtilTotal)).toFixed(2);

    let statusPerda = "";
    let corStatus = "";
    let infoEstoque = "";
    let jumbosIdeaisRecomendados = [];
    let sugestoesProximoJumbo = [];
    let opcoesConjugacaoCompras = [];

    if (modoApp === 'compras') {
      statusPerda = sobraRefileLargura <= 20 ? `✅ Ideal` : `⚠️ Ajuste Recomendado`;
      corStatus = sobraRefileLargura <= 20 ? "#28a745" : "#ff9800";
      infoEstoque = `Sobram ${sobraRefileLargura}mm no Jumbo 1500mm`;

      for (let bReq = bobinasPorCorte; bReq >= 1; bReq--) {
        let sobraAcumulada = largJumbo - (bReq * largOS);
        
        if (sobraAcumulada === 0) {
          opcoesConjugacaoCompras.push({ bobsPrincipal: bReq, bobsSec: 0, largSec: 0, perda: 0 });
          continue;
        }

        for (let w = 80; w <= 306; w++) {
          let bSec = Math.floor(sobraAcumulada / w);
          if (bSec > 0) {
            let perda = sobraAcumulada - (bSec * w);
            if (perda <= 25) {
              opcoesConjugacaoCompras.push({
                bobsPrincipal: bReq,
                bobsSec: bSec,
                largSec: w,
                perda: perda
              });
            }
          }
        }
      }
      
      opcoesConjugacaoCompras.sort((a, b) => a.perda - b.perda || b.bobsPrincipal - a.bobsPrincipal);
      opcoesConjugacaoCompras = opcoesConjugacaoCompras.filter((opcao, index, self) =>
        index === self.findIndex((t) => (
          t.bobsPrincipal === opcao.bobsPrincipal && t.bobsSec === opcao.bobsSec && t.largSec === opcao.largSec
        ))
      ).slice(0, 100);

    } else {
      if (sobraRefileLargura <= 15) {
        statusPerda = `✅ Ideal`;
        corStatus = "#28a745"; 
        infoEstoque = `Perca mínima (${sobraRefileLargura}mm)`;
      } else if (sobraRefileLargura >= 80) {
        statusPerda = `⚠️ Standby`;
        corStatus = "#ffc107"; 
        infoEstoque = `Guardar bobina de ${sobraRefileLargura}mm no estoque`;
      } else {
        statusPerda = `❌ Inviável`;
        corStatus = "#dc3545"; 
        infoEstoque = `Descarte de ${sobraRefileLargura}mm (Acima da meta)`;
        
        // Varredura de TODAS as opções para o Setup Primário (mesmo as inviáveis)
        arrayJumbosDisponiveis.forEach(tamanho => {
          if (tamanho === largJumbo) return; 
          const bobs = Math.floor(tamanho / largOS);
          if (bobs > 0) {
            const sobra = tamanho - (bobs * largOS);
            const areaTotalSug = ((tamanho / 1000) * metInicialJumbo).toFixed(2);
            const areaUtilSug = (bobs * parseFloat(areaUnitaria)).toFixed(2);
            const areaPerdaSug = (parseFloat(areaTotalSug) - parseFloat(areaUtilSug)).toFixed(2);

            let classificacao = '';
            if (sobra === 0) classificacao = '⭐ Zero Perda';
            else if (sobra <= 15) classificacao = '✅ Ideal';
            else if (sobra >= 80) classificacao = '⚠️ Standby';
            else classificacao = '❌ Inviável';
            
            jumbosIdeaisRecomendados.push({ tamanho, sobra, classificacao, bobs, areaUtilSug, areaPerdaSug });
          }
        });

        // Ordenação: Menor sobra de refile primeiro
        jumbosIdeaisRecomendados.sort((a, b) => a.sobra - b.sobra);
      }

      if (metragemPendenteOS > 0) {
        arrayJumbosDisponiveis.forEach(tamanho => {
          const bobsSugestao = Math.floor(tamanho / largOS);
          if (bobsSugestao > 0) {
            const sobraLarguraSugestao = tamanho - (bobsSugestao * largOS);
            const geradoPorJumbo = bobsSugestao * metInicialJumbo;
            const jumbosNecessarios = Math.ceil(metragemPendenteOS / geradoPorJumbo);
            const entregaTotal = jumbosNecessarios * geradoPorJumbo;

            const areaTotalSug = ((tamanho / 1000) * metInicialJumbo).toFixed(2);
            const areaUtilSug = (bobsSugestao * parseFloat(areaUnitaria)).toFixed(2);
            const areaPerdaSug = (parseFloat(areaTotalSug) - parseFloat(areaUtilSug)).toFixed(2);

            let tipo = '';
            if (sobraLarguraSugestao === 0) tipo = '⭐ Zero Perda';
            else if (sobraLarguraSugestao <= 15) tipo = '✅ Ideal';
            else if (sobraLarguraSugestao >= 80) tipo = '⚠️ Standby';
            else tipo = '❌ Inviável';

            sugestoesProximoJumbo.push({ tamanhoJumbo: tamanho, jumbosNecessarios, entregaTotal, sobra: sobraLarguraSugestao, tipo, bobsPorJumbo: bobsSugestao, areaUtilSug, areaPerdaSug });
          }
        });
      }
    }

    return {
      bobinasPorCorte,
      producaoTotalUtil,
      metragemPendenteOS,
      sobraRefileLargura,
      areaTotalJumbo,
      areaUnitaria,
      areaUtilTotal,
      areaPerdaRefile,
      statusPerda,
      corStatus,
      infoEstoque,
      jumbosIdeaisRecomendados,
      sugestoesProximoJumbo,
      opcoesConjugacaoCompras,
      larguraJumbo: largJumbo,
      qtdBobinasReq: qtdBobinasReq
    };
  };

  // Função segura para gerar ID (Fallback para contextos não-HTTPS ou Electron antigo)
  const gerarIdUnico = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
  };

  const handleCalcularConjugacao = (e) => {
    e.preventDefault();
    const largOS = parseFloat(larguraOS);
    const metInicialJumbo = parseFloat(metragemInicialJumbo);
    
    const metTotalOS = modoAtual === 'producao' ? parseFloat(metragemTotalOS) : 0;
    const qtdBobinasReq = modoAtual === 'compras' ? parseInt(quantidadeBobinas, 10) : 0;
    
    const largJumbo = modoAtual === 'compras' ? 1500 : parseFloat(larguraJumbo);
    const jumbosParaCalculo = modoAtual === 'compras' ? [1500] : listaJumbos;

    const metricas = calcularMetricasDoCorte(largOS, metTotalOS, largJumbo, metInicialJumbo, jumbosParaCalculo, modoAtual, qtdBobinasReq);
    
    if (metricas.erro) {
      alert(`Erro de cálculo: ${metricas.erro}`);
      return;
    }

    const novaConjugacao = {
      id: crypto.randomUUID(),
      modo: modoAtual,
      data: dataAtual,
      hora: horaAtual,
      numeroOS: isEstoque ? 'ESTOQUE' : numeroOS,
      operador: operador,
      material,
      larguraOS: largOS,
      metTotalOS: metTotalOS,
      metInicialJumbo: metInicialJumbo,
      ...metricas,
      sugestaoEscolhida: null,
      conjugacaoCompraEscolhida: null,
      statusOperacao: modoAtual === 'compras' ? 'Aguardando Compra' : 'Aguardando',
      motivoPausa: ''
    };

    setFila([...fila, novaConjugacao]);
    setHoraAtual(new Date().toTimeString().slice(0, 5));
    setIsEstoque(false);
    setNumeroOS('');
  };

  // Função para aplicar a correção do Jumbo Primário diretamente na fila
  const aplicarCorrecaoSetup = (idItem, novaLarguraJumbo) => {
    const novaFila = fila.map(item => {
      if (item.id === idItem) {
        const jumbosParaCalculo = item.modo === 'compras' ? [1500] : listaJumbos;
        const novasMetricas = calcularMetricasDoCorte(item.larguraOS, item.metTotalOS, novaLarguraJumbo, item.metInicialJumbo, jumbosParaCalculo, item.modo, item.qtdBobinasReq);
        return { ...item, ...novasMetricas, sugestaoEscolhida: null };
      }
      return item;
    });
    setFila(novaFila);
  };

  const aplicarConjugacaoCompra = (idItem, opcaoSelecionada) => {
    const novaFila = fila.map(item => {
      if (item.id === idItem) return { ...item, conjugacaoCompraEscolhida: opcaoSelecionada };
      return item;
    });
    setFila(novaFila);
    setItemConjugacaoComprasAberto(null);
  };

  const selecionarSugestao = (idItem, indexSugestao) => {
    const novaFila = fila.map(item => {
      if (item.id === idItem) return { ...item, sugestaoEscolhida: indexSugestao };
      return item;
    });
    setFila(novaFila);
  };

  const moverCorte = (index, direcao) => {
    const novaFila = [...fila];
    const filaFiltrada = fila.filter(i => i.modo === modoAtual);
    if (!filaFiltrada[index]) return;

    const idAtual = filaFiltrada[index].id;
    const indexGlobal = novaFila.findIndex(i => i.id === idAtual);

    if (direcao === 'up' && index > 0) {
      const idAnterior = filaFiltrada[index - 1].id;
      const indexGlobalAnterior = novaFila.findIndex(i => i.id === idAnterior);
      [novaFila[indexGlobalAnterior], novaFila[indexGlobal]] = [novaFila[indexGlobal], novaFila[indexGlobalAnterior]];
    } else if (direcao === 'down' && index < filaFiltrada.length - 1) {
      const idProximo = filaFiltrada[index + 1].id;
      const indexGlobalProximo = novaFila.findIndex(i => i.id === idProximo);
      [novaFila[indexGlobalProximo], novaFila[indexGlobal]] = [novaFila[indexGlobal], novaFila[indexGlobalProximo]];
    }
    setFila(novaFila);
  };

  const alterarStatusCorte = (id, novoStatus, motivo = '') => {
    const novaFila = fila.map(item => {
      if (item.id === id) return { ...item, statusOperacao: novoStatus, motivoPausa: motivo };
      return item;
    });
    setFila(novaFila);
  };

  const iniciarAcaoComValidacao = (item) => {
    if (item.modo === 'producao') {
      if (item.statusPerda === '❌ Inviável') {
        alert('⚠️ CORTE BLOQUEADO: O setup atual gera um descarte fora da meta. Por favor, selecione uma opção válida no estoque antes de iniciar a máquina.');
        return;
      }
      if (item.metragemPendenteOS > 0 && item.sugestaoEscolhida === null) {
        alert(`⚠️ ATENÇÃO: É obrigatório selecionar uma opção em "Jumbos Extras" para concluir a metragem pendente.`);
        return;
      }
      alterarStatusCorte(item.id, 'Em Andamento');
    } else if (item.modo === 'compras') {
      alterarStatusCorte(item.id, 'Pedido Feito');
    }
  };

  const removerCorte = (idItem) => {
    if (window.confirm("Tem certeza que deseja excluir este registro da fila?")) {
      const novaFila = fila.filter(item => item.id !== idItem);
      setFila(novaFila);
    }
  };

  const limparHistorico = () => {
    if(window.confirm(`Isso apagará a fila atual de ${modoAtual.toUpperCase()}. Prosseguir?`)) {
      const novaFila = fila.filter(item => item.modo !== modoAtual);
      setFila(novaFila);
    }
  };

  const gerarPDF = (dadosParaExportar, tituloArquivo, dataSubtitulo) => {
    const doc = new jsPDF('landscape');
    doc.setFontSize(16);
    doc.text(`Relatório de ${modoAtual === 'compras' ? 'Compras de Material' : 'Produção - Máquina Revoo'}`, 14, 15);
    doc.setFontSize(10);
    doc.text(dataSubtitulo, 14, 22);

    const dadosTabela = dadosParaExportar.map(item => {
      let statusTextoPDF = item.statusOperacao;
      if (item.statusOperacao === 'Pausado') statusTextoPDF = `Pausado: ${item.motivoPausa}`;

      if (item.modo === 'compras') {
        const conf = item.conjugacaoCompraEscolhida;
        const bobsPorJumbo = conf ? conf.bobsPrincipal : item.bobinasPorCorte;
        const jumbosReq = Math.ceil(item.qtdBobinasReq / bobsPorJumbo);
        
        let conjStr = conf ? `${conf.bobsPrincipal}x${item.larguraOS}\n+ ${conf.bobsSec}x${conf.largSec}` : `${item.bobinasPorCorte}x${item.larguraOS}`;
        let prodStr = `${jumbosReq * bobsPorJumbo} bobs (${item.larguraOS})`;
        if (conf) prodStr += `\n+ ${jumbosReq * conf.bobsSec} bobs (${conf.largSec})`;

        return [
          item.data?.split('-').reverse().join('/') || '',
          item.hora || '',
          item.numeroOS || '',
          item.operador || '',
          item.material || '',
          `${item.qtdBobinasReq} bobs`,
          `${jumbosReq} un de 1500mm`,
          conjStr,
          prodStr,
          `Perda/Jumbo: ${conf ? conf.perda : item.sobraRefileLargura}mm`,
          statusTextoPDF || ''
        ];
      } else {
        let areaTotalProcessada = parseFloat(item.areaTotalJumbo) || 0;
        let areaUtilFinal = parseFloat(item.areaUtilTotal) || 0;
        let descricaoJumbos = `${item.larguraJumbo}mm (1x)`;
        let producaoLinearFinal = item.producaoTotalUtil || 0;
        let detalheBobsCorte = `1x${item.bobinasPorCorte}x${item.metInicialJumbo}`;

        if (item.sugestaoEscolhida !== null && item.sugestoesProximoJumbo && item.sugestoesProximoJumbo[item.sugestaoEscolhida]) {
          const sug = item.sugestoesProximoJumbo[item.sugestaoEscolhida];
          areaTotalProcessada += (sug.tamanhoJumbo / 1000) * item.metInicialJumbo * sug.jumbosNecessarios;
          areaUtilFinal += (sug.bobsPorJumbo * parseFloat(item.areaUnitaria)) * sug.jumbosNecessarios;
          descricaoJumbos += `\n+ ${sug.tamanhoJumbo}mm (${sug.jumbosNecessarios}x)`;
          producaoLinearFinal += sug.entregaTotal;
          detalheBobsCorte += `\n+ ${sug.jumbosNecessarios}x${Math.floor(sug.tamanhoJumbo / item.larguraOS)}x${item.metInicialJumbo}`;
        }

        return [
          item.data?.split('-').reverse().join('/') || '',
          item.hora || '',
          item.numeroOS || '',
          item.operador || '',
          item.material || '',
          `${item.larguraOS}mm`,
          descricaoJumbos,
          detalheBobsCorte,
          `${producaoLinearFinal}m`,
          `Útil: ${areaUtilFinal.toFixed(2)}m²\nTotal: ${areaTotalProcessada.toFixed(2)}m²`,
          statusTextoPDF || ''
        ];
      }
    });

    const cabecalho = modoAtual === 'compras' 
      ? [['Data', 'Hora', 'Pedido', 'Comprador', 'Material', 'Qtd. Solicitada', 'Jumbos Necessários', 'Conjugação/Jumbo', 'Produção Total', 'Aproveitamento', 'Status']]
      : [['Data', 'Hora', 'O.S.', 'Operador', 'Material', 'Larg. Req.', 'Jumbos Usados', 'Bobs/Corte', 'Prod. Linear', 'Área Útil/Físico', 'Status']];

    autoTable(doc, {
      head: cabecalho,
      body: dadosTabela,
      startY: 30,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2, valign: 'middle' },
      headStyles: { fillColor: modoAtual === 'compras' ? [40, 167, 69] : [0, 86, 179] }
    });

    doc.save(`${tituloArquivo}.pdf`);
  };

  const exportarFilaParaPDF = () => {
    gerarPDF(filaAtiva, `Fila_${modoAtual}_${new Date().toISOString().split('T')[0]}`, `Fila de ${modoAtual.toUpperCase()} - Emissão: ${new Date().toLocaleDateString('pt-BR')}`);
  };

  const renderizarModalConjugacoesCompras = () => {
    const item = fila.find(i => i.id === itemConjugacaoComprasAberto);
    if (!item || !item.opcoesConjugacaoCompras) return null;

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 10500, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ backgroundColor: '#1e1e1e', padding: '25px', borderRadius: '8px', width: '90%', maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', border: '1px solid #28a745' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #444', paddingBottom: '15px', marginBottom: '15px' }}>
            <h3 style={{ margin: 0, color: '#28a745' }}>🔍 Otimização de Jumbo 1500mm</h3>
            <button onClick={() => setItemConjugacaoComprasAberto(null)} style={{ background: 'transparent', color: '#dc3545', border: '1px solid #dc3545', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>X</button>
          </div>
          
          <p style={{ color: '#bbb', fontSize: '13px', marginBottom: '15px' }}>
            Pedido original: <strong style={{color: '#fff'}}>{item.qtdBobinasReq} bobinas de {item.larguraOS}mm</strong>.<br/>
            Selecione uma composição abaixo (corte principal + secundário) para reduzir a perda lateral por Jumbo:
          </p>

          <div style={{ overflowY: 'auto', flex: 1, paddingRight: '5px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {item.opcoesConjugacaoCompras.length > 0 ? item.opcoesConjugacaoCompras.map((opcao, i) => {
              const perdaBoa = opcao.perda <= 15;
              const bobsNecessarios = Math.ceil(item.qtdBobinasReq / opcao.bobsPrincipal);
              const geracaoSecundaria = bobsNecessarios * opcao.bobsSec;

              return (
                <button
                  key={i}
                  onClick={() => aplicarConjugacaoCompra(item.id, opcao)}
                  style={{ textAlign: 'left', padding: '15px', backgroundColor: '#2d2d2d', border: `1px solid ${perdaBoa ? '#28a745' : '#ffc107'}`, borderRadius: '6px', cursor: 'pointer', transition: '0.2s', position: 'relative' }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#383838'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#2d2d2d'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '15px', color: '#fff', fontWeight: 'bold' }}>
                        {opcao.bobsPrincipal}x {item.larguraOS}mm <span style={{color: '#888'}}>+</span> <span style={{color: '#4da6ff'}}>{opcao.bobsSec}x {opcao.largSec}mm</span>
                      </span>
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: 'bold', color: perdaBoa ? '#28a745' : '#ffc107', backgroundColor: '#1e1e1e', padding: '4px 8px', borderRadius: '4px' }}>
                      Perda: {opcao.perda}mm
                    </span>
                  </div>
                  
                  <div style={{ fontSize: '12px', color: '#aaa', borderTop: '1px dashed #555', paddingTop: '8px' }}>
                    <strong style={{color: '#fff'}}>Simulação de Pedido:</strong> Para fechar {item.qtdBobinasReq} bobs, você pedirá <strong style={{color: '#28a745'}}>{bobsNecessarios} Jumbos</strong>, que vão gerar de brinde <strong style={{color: '#4da6ff'}}>{geracaoSecundaria} bobs de {opcao.largSec}mm</strong> para o estoque.
                  </div>
                </button>
              );
            }) : (
              <div style={{ color: '#ff6b6b', textAlign: 'center', padding: '20px' }}>Nenhuma conjugação viável encontrada.</div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="container" style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '1500px', margin: '0 auto' }}>
      
      {/* HEADER E CHAVE DE OPERAÇÃO */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ position: 'relative' }}>
            <button onClick={() => setMenuGestaoAberto(!menuGestaoAberto)} style={{ background: '#2a2a2a', border: '1px solid #555', color: '#fff', borderRadius: '4px', fontSize: '24px', cursor: 'pointer', padding: '0 12px', height: '40px' }} title="Menu de Gestão">&#8942;</button>
          </div>
          <h1 style={{ color: '#f1f1f1', margin: 0 }}>Sistema Revoo - Controle</h1>
        </div>

        <div style={{ display: 'flex', gap: '5px', backgroundColor: '#2a2a2a', padding: '6px', borderRadius: '8px', border: '1px solid #444' }}>
          <button onClick={() => setModoAtual('producao')} style={{ padding: '10px 20px', backgroundColor: modoAtual === 'producao' ? '#0056b3' : 'transparent', color: modoAtual === 'producao' ? '#fff' : '#aaa', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.2s' }}>🏭 Produção Interna</button>
          <button onClick={() => setModoAtual('compras')} style={{ padding: '10px 20px', backgroundColor: modoAtual === 'compras' ? '#28a745' : 'transparent', color: modoAtual === 'compras' ? '#fff' : '#aaa', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.2s' }}>🛒 Compras / Fornecedor</button>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        
        {/* Lado Esquerdo: Formulário */}
        <section className="form-section" style={{ flex: '1', minWidth: '320px', backgroundColor: '#1e1e1e', padding: '20px', borderRadius: '8px', border: `1px solid ${modoAtual === 'compras' ? '#28a745' : '#333'}` }}>
          <h2 style={{ marginTop: 0, color: modoAtual === 'compras' ? '#28a745' : '#f1f1f1' }}>
            {modoAtual === 'compras' ? '🛒 Planejar Compra' : '🏭 Planejar Setup'}
          </h2>
          <form onSubmit={handleCalcularConjugacao} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Data:</label>
                <input type="date" value={dataAtual} onChange={(e) => setDataAtual(e.target.value)} required style={{ padding: '8px' }} />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Hora:</label>
                <input type="time" value={horaAtual} onChange={(e) => setHoraAtual(e.target.value)} required style={{ padding: '8px' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>{modoAtual === 'compras' ? 'Nº Pedido:' : 'Nº da O.S.:'}</label>
                  <label style={{ fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', color: '#4da6ff', fontWeight: 'bold' }}><input type="checkbox" checked={isEstoque} onChange={(e) => setIsEstoque(e.target.checked)} /> P/ Estoque</label>
                </div>
                <input type="text" placeholder={isEstoque ? "ESTOQUE" : "Ex: 15420"} value={isEstoque ? "ESTOQUE" : numeroOS} onChange={(e) => setNumeroOS(e.target.value)} disabled={isEstoque} required={!isEstoque} style={{ padding: '8px' }} />
              </div>
              <div style={{ flex: 2, display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>{modoAtual === 'compras' ? 'Comprador:' : 'Operador:'}</label>
                <input type="text" placeholder="Nome do responsável" value={operador} onChange={(e) => setOperador(e.target.value)} required style={{ padding: '8px' }} />
              </div>
            </div>

            <hr style={{ width: '100%', borderColor: '#444', margin: '10px 0' }} />

            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Material Solicitado:</label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <select value={material} onChange={handleMaterialChange} style={{ padding: '8px', flex: 1 }}>
                {listaMateriais.map((mat, index) => <option key={index} value={mat}>{mat}</option>)}
                <option value="adicionar_novo" style={{ fontWeight: 'bold', color: '#4da6ff' }}>+ Adicionar Novo Material</option>
              </select>
              <button type="button" onClick={excluirMaterialSelecionado} style={{ padding: '8px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>🗑️</button>
            </div>

            <label style={{ fontSize: '13px', fontWeight: 'bold', marginTop: '4px', color: '#f1f1f1' }}>Largura de entrega (mm):</label>
            <input type="number" value={larguraOS} onChange={(e) => setLarguraOS(e.target.value)} required style={{ padding: '8px' }} />

            {modoAtual === 'compras' ? (
              <>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Quantidade de bobinas (un):</label>
                <input type="number" value={quantidadeBobinas} onChange={(e) => setQuantidadeBobinas(e.target.value)} required style={{ padding: '8px' }} />
              </>
            ) : (
              <>
                <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Metragem Linear Total da O.S (m):</label>
                <input type="number" step="0.01" value={metragemTotalOS} onChange={(e) => setMetragemTotalOS(e.target.value)} required style={{ padding: '8px' }} />
              </>
            )}

            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Largura do Jumbo (mm):</label>
            {modoAtual === 'compras' ? (
              <input type="text" value="1500 mm (Padrão Fornecedor)" disabled style={{ padding: '8px', backgroundColor: '#2d2d2d', color: '#28a745', border: '1px solid #28a745', borderRadius: '4px', fontWeight: 'bold', textAlign: 'center' }} />
            ) : (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <select value={larguraJumbo} onChange={handleJumboChange} style={{ padding: '8px', flex: 1 }} required>
                  {listaJumbos.map((jumbo, index) => <option key={index} value={jumbo}>{jumbo} mm</option>)}
                  <option value="adicionar_novo" style={{ fontWeight: 'bold', color: '#4da6ff' }}>+ Adicionar Nova Largura</option>
                </select>
                <button type="button" onClick={excluirJumboSelecionado} style={{ padding: '8px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>🗑️</button>
              </div>
            )}

            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Comprimento do Jumbo (m):</label>
            <input type="number" step="0.01" value={metragemInicialJumbo} onChange={(e) => setMetragemInicialJumbo(e.target.value)} required style={{ padding: '8px' }} />

            <button type="submit" style={{ marginTop: '15px', padding: '12px', backgroundColor: modoAtual === 'compras' ? '#28a745' : '#0056b3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>
              {modoAtual === 'compras' ? 'Validar Compra e Enviar p/ Fila' : 'Validar Refile e Enviar p/ Fila'}
            </button>
          </form>
        </section>

        {/* Lado Direito: Tabela e Histórico */}
        <section className="queue-section" style={{ flex: '3', minWidth: '850px', backgroundColor: '#1e1e1e', padding: '20px', borderRadius: '8px', border: `1px solid ${modoAtual === 'compras' ? '#28a745' : '#333'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ margin: 0, color: modoAtual === 'compras' ? '#28a745' : '#f1f1f1' }}>
              {modoAtual === 'compras' ? '🛒 Fila de Compras de Materiais' : '🏭 Fila de Produção da Revoo'}
            </h2>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={limparHistorico} disabled={filaAtiva.length === 0} style={{ padding: '8px 12px', backgroundColor: filaAtiva.length === 0 ? '#444' : '#dc3545', color: filaAtiva.length === 0 ? '#777' : 'white', border: 'none', borderRadius: '4px', cursor: filaAtiva.length === 0 ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>Limpar Fila Atual</button>
              <button onClick={exportarFilaParaPDF} disabled={filaAtiva.length === 0} style={{ padding: '8px 12px', backgroundColor: filaAtiva.length === 0 ? '#444' : '#28a745', color: filaAtiva.length === 0 ? '#777' : 'white', border: 'none', borderRadius: '4px', cursor: filaAtiva.length === 0 ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>🖨️ Exportar PDF</button>
            </div>
          </div>

          {filaAtiva.length === 0 ? (
            <div style={{ padding: '30px', textAlign: 'center', backgroundColor: '#2a2a2a', borderRadius: '8px', color: '#888', border: '1px dashed #555' }}>
              A fila de {modoAtual.toUpperCase()} está vazia. Comece a planejar no painel lateral.
            </div>
          ) : (
            <div style={{ overflowX: 'auto', borderRadius: '8px', border: `1px solid ${modoAtual === 'compras' ? '#28a745' : '#0056b3'}` }}>
              
              {/* TABELA DE COMPRAS */}
              {modoAtual === 'compras' && (
                <table border="0" cellPadding="12" style={{ borderCollapse: 'collapse', width: '100%', textAlign: 'left', fontSize: '12px' }}>
                  <thead style={{ backgroundColor: '#184d26', color: 'white' }}>
                    <tr>
                      <th style={{ textAlign: 'center' }}>Ordem</th>
                      <th>Apontamento</th>
                      <th>Material & Refile</th>
                      <th>Composição do Jumbo</th>
                      <th>Resultados do Pedido</th>
                      <th>Controle de Pedido</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filaAtiva.map((item, index) => {
                      const isConcluido = item.statusOperacao === 'Concluído';
                      const isPausado = item.statusOperacao === 'Pausado' || item.statusOperacao.includes('Falta');
                      const isAndamento = item.statusOperacao === 'Em Andamento' || item.statusOperacao === 'Pedido Feito';

                      let rendimentoPrimario = item.bobinasPorCorte;
                      let rendimentoSecundario = 0;
                      let larguraSecundaria = 0;
                      let perdaRefile = item.sobraRefileLargura;

                      if (item.conjugacaoCompraEscolhida) {
                        rendimentoPrimario = item.conjugacaoCompraEscolhida.bobsPrincipal;
                        rendimentoSecundario = item.conjugacaoCompraEscolhida.bobsSec;
                        larguraSecundaria = item.conjugacaoCompraEscolhida.largSec;
                        perdaRefile = item.conjugacaoCompraEscolhida.perda;
                      }

                      let jumbosNecessariosParaEntrega = Math.ceil(item.qtdBobinasReq / rendimentoPrimario);
                      let producaoPrincipal = jumbosNecessariosParaEntrega * rendimentoPrimario;
                      let producaoSecundaria = jumbosNecessariosParaEntrega * rendimentoSecundario;

                      return (
                        <tr key={item.id} style={{ borderBottom: '1px solid #28a745', backgroundColor: isConcluido ? '#183020' : isPausado ? '#3b1a1a' : (isAndamento ? '#1a2b3c' : '#1e1e1e'), opacity: isConcluido ? 0.7 : 1, verticalAlign: 'top', color: '#e0e0e0' }}>
                          <td style={{ textAlign: 'center', width: '60px', verticalAlign: 'middle', borderRight: '1px solid #28a745' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                              <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#fff' }}>{index + 1}º</span>
                              <button onClick={() => moverCorte(index, 'up')} disabled={index === 0} style={{ cursor: index === 0 ? 'not-allowed' : 'pointer', padding: '2px', border: '1px solid #555', borderRadius: '3px', background: '#2d2d2d', color: '#fff' }}>⬆️</button>
                              <button onClick={() => moverCorte(index, 'down')} disabled={index === filaAtiva.length - 1} style={{ cursor: index === filaAtiva.length - 1 ? 'not-allowed' : 'pointer', padding: '2px', border: '1px solid #555', borderRadius: '3px', background: '#2d2d2d', color: '#fff' }}>⬇️</button>
                              <button onClick={() => removerCorte(item.id)} style={{ cursor: 'pointer', padding: '4px', border: '1px solid #dc3545', backgroundColor: '#2d2d2d', color: '#dc3545', marginTop: '8px', borderRadius: '4px', fontSize: '12px' }} title="Excluir da fila">🗑️</button>
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', borderRight: '1px solid #28a745' }}>
                            Nº: <strong style={{ color: '#fff' }}>{item.numeroOS}</strong><br/>
                            Resp: {item.operador}<br/>
                            <span style={{ fontSize: '10px', color: '#bbb' }}>{item.data?.split('-').reverse().join('/')}</span>
                          </td>
                          <td style={{ borderRight: '1px solid #28a745' }}>
                            <strong style={{ color: '#fff' }}>{item.material}</strong><br/>
                            Largura Principal: {item.larguraOS}mm<br/>
                            Qtd Pedida: <strong style={{ color: '#28a745', fontSize: '14px' }}>{item.qtdBobinasReq} bobs</strong>
                          </td>
                          <td style={{ minWidth: '180px', borderRight: '1px solid #28a745' }}>
                            Jumbo: <strong style={{ color: '#28a745' }}>{item.larguraJumbo}mm</strong> x {item.metInicialJumbo}m<br/>
                            <div style={{ marginTop: '8px', padding: '8px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#252525' }}>
                              <strong style={{color: '#fff', fontSize: '12px'}}>Composição p/ Jumbo:</strong><br/>
                              <span style={{color: '#fff'}}>{rendimentoPrimario}x {item.larguraOS}mm</span>
                              {rendimentoSecundario > 0 && (
                                <><br/><span style={{color: '#4da6ff'}}>+ {rendimentoSecundario}x {larguraSecundaria}mm</span></>
                              )}
                              <br/>
                              <span style={{color: perdaRefile > 20 ? '#ff6b6b' : '#28a745', fontSize: '11px', fontWeight: 'bold'}}>
                                Perda: {perdaRefile}mm
                              </span>
                            </div>
                            <button 
                              onClick={() => setItemConjugacaoComprasAberto(item.id)}
                              style={{ marginTop: '10px', width: '100%', padding: '6px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #28a745', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>
                              🔍 Ver Opções de Conjugação
                            </button>
                          </td>
                          <td style={{ minWidth: '180px', borderRight: '1px solid #28a745' }}>
                            Comprar: <strong style={{ color: '#fff', fontSize: '14px' }}>{jumbosNecessariosParaEntrega} Jumbos</strong><br/>
                            <span style={{fontSize: '11px', color: '#bbb'}}>Totalizando as entregas:</span><br/>
                            <span style={{color: '#28a745', fontWeight: 'bold'}}>{producaoPrincipal} bobs de {item.larguraOS}mm</span>
                            {producaoSecundaria > 0 && (
                              <><br/><span style={{color: '#4da6ff'}}>+ {producaoSecundaria} bobs de {larguraSecundaria}mm</span></>
                            )}
                          </td>
                          <td style={{ width: '180px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {item.statusOperacao === 'Aguardando Compra' && (
                                <>
                                  <span style={{ color: '#ffc107', fontWeight: 'bold' }}>⏳ Pedido Pendente</span>
                                  <button onClick={() => iniciarAcaoComValidacao(item)} style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>🛒 Realizar Pedido</button>
                                </>
                              )}
                              {item.statusOperacao === 'Pedido Feito' && (
                                <>
                                  <span style={{ color: '#4da6ff', fontWeight: 'bold' }}>📦 Aguardando Entrega</span>
                                  <button onClick={() => alterarStatusCorte(item.id, 'Concluído')} style={{ backgroundColor: '#0056b3', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>✔️ Marcar Recebido</button>
                                  <select onChange={(e) => { if(e.target.value) alterarStatusCorte(item.id, 'Pausado', e.target.value); }} value="" style={{ padding: '6px', border: '1px solid #dc3545', borderRadius: '4px', color: '#ff6b6b', backgroundColor: '#2d2d2d', fontWeight: 'bold', cursor: 'pointer' }}>
                                    <option value="" disabled>🛑 Relatar Problema...</option>
                                    <option value="FALTA ESTOQUE FORNECEDOR">Falta de Estoque Forn.</option>
                                    <option value="ATRASO NA ENTREGA">Atraso na Entrega</option>
                                  </select>
                                </>
                              )}
                              {item.statusOperacao === 'Concluído' && (
                                <>
                                  <span style={{ color: '#28a745', fontWeight: 'bold', fontSize: '14px' }}>✅ Finalizado</span>
                                  <button onClick={() => alterarStatusCorte(item.id, 'Pedido Feito')} style={{ backgroundColor: '#444', color: '#fff', border: '1px solid #666', padding: '4px', cursor: 'pointer', borderRadius: '4px', fontSize: '10px' }}>↩️ Reabrir</button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {/* TABELA DE PRODUÇÃO */}
              {modoAtual === 'producao' && (
                <table border="0" cellPadding="12" style={{ borderCollapse: 'collapse', width: '100%', textAlign: 'left', fontSize: '12px' }}>
                  <thead style={{ backgroundColor: '#0056b3', color: 'white' }}>
                    <tr>
                      <th style={{ textAlign: 'center' }}>Ordem</th>
                      <th>Apontamento</th>
                      <th>Material & Refile</th>
                      <th>Detalhes & Processamento</th>
                      <th>Resultados & Estoque</th>
                      <th>Controle de Máquina</th>
                      <th>Jumbos Extras (Para concluir O.S)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filaAtiva.map((item, index) => {
                      const isConcluido = item.statusOperacao === 'Concluído';
                      const isPausado = item.statusOperacao === 'Pausado';
                      const isAndamento = item.statusOperacao === 'Em Andamento';

                      return (
                        <tr key={item.id} style={{ borderBottom: '1px solid #0056b3', backgroundColor: isConcluido ? '#183020' : isPausado ? '#3b1a1a' : (isAndamento ? '#1a2b3c' : '#1e1e1e'), opacity: isConcluido ? 0.7 : 1, verticalAlign: 'top', color: '#e0e0e0' }}>
                          <td style={{ textAlign: 'center', width: '60px', verticalAlign: 'middle', borderRight: '1px solid #0056b3' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center' }}>
                              <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#fff' }}>{index + 1}º</span>
                              <button onClick={() => moverCorte(index, 'up')} disabled={index === 0} style={{ cursor: index === 0 ? 'not-allowed' : 'pointer', padding: '2px', border: '1px solid #555', borderRadius: '3px', background: '#2d2d2d', color: '#fff' }}>⬆️</button>
                              <button onClick={() => moverCorte(index, 'down')} disabled={index === filaAtiva.length - 1} style={{ cursor: index === filaAtiva.length - 1 ? 'not-allowed' : 'pointer', padding: '2px', border: '1px solid #555', borderRadius: '3px', background: '#2d2d2d', color: '#fff' }}>⬇️</button>
                              <button onClick={() => removerCorte(item.id)} style={{ cursor: 'pointer', padding: '4px', border: '1px solid #dc3545', backgroundColor: '#2d2d2d', color: '#dc3545', marginTop: '8px', borderRadius: '4px', fontSize: '12px' }} title="Excluir da fila">🗑️</button>
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', borderRight: '1px solid #0056b3' }}>
                            O.S: <strong style={{ color: '#fff' }}>{item.numeroOS}</strong><br/>
                            Op: {item.operador}<br/>
                            <span style={{ fontSize: '10px', color: '#bbb' }}>{item.data?.split('-').reverse().join('/')} às {item.hora}</span>
                          </td>
                          <td style={{ borderRight: '1px solid #0056b3' }}>
                            <strong style={{ color: '#fff', fontSize: '14px' }}>{item.material}</strong><br/><br/>
                            Largura (Refile):<br/><strong style={{color: '#fff'}}>{item.larguraOS}mm</strong><br/><br/>
                            Metragem Total:<br/><strong style={{color: '#fff'}}>{item.metTotalOS}m</strong>
                          </td>
                          <td style={{ minWidth: '180px', borderRight: '1px solid #0056b3' }}>
                            Jumbo: <strong style={{ color: '#fff' }}>{item.larguraJumbo}mm x {item.metInicialJumbo}m</strong><br/>
                            Rendimento: <strong style={{ color: '#fff' }}>{item.bobinasPorCorte} bobs</strong><br/><br/>
                            
                            <div style={{ padding: '10px', borderRadius: '6px', border: '1px dashed #555', backgroundColor: '#222' }}>
                              <span style={{fontSize: '11px', color: '#aaa'}}>Área Fís. Jumbo:</span><br/>
                              <strong style={{color: '#fff'}}>{item.areaTotalJumbo}m²</strong><br/>
                              <span style={{fontSize: '11px', color: '#aaa'}}>Área Unitária: {item.areaUnitaria}m²</span><br/>
                              <span style={{fontSize: '11px', color: '#aaa'}}>Área Útil O.S.:</span> <strong style={{color: '#4da6ff'}}>{item.areaUtilTotal}m²</strong><br/><br/>
                              <span style={{fontSize: '11px', color: '#aaa'}}>Perda (Refile):</span><br/>
                              <strong style={{color: '#ff6b6b'}}>{item.areaPerdaRefile}m²</strong>
                            </div>
                          </td>
                          <td style={{ minWidth: '220px', borderRight: '1px solid #0056b3' }}>
                            Entregue: <strong style={{ color: '#fff' }}>{item.producaoTotalUtil}m</strong><br/><br/>
                            <span style={{ color: item.corStatus, fontWeight: 'bold' }}>{item.statusPerda}</span><br/>
                            <span style={{ fontSize: '11px', color: '#bbb' }}>{item.infoEstoque}</span><br/><br/>

                            {item.metragemPendenteOS > 0 && (
                              <strong style={{ color: '#ff6b6b', fontSize: '12px', display: 'block', marginTop: '10px', marginBottom: '15px' }}>
                                * Faltará {item.metragemPendenteOS}m p/ fechar a O.S.
                              </strong>
                            )}
                            
                            {/* Bloco Renderizado Exato: CORTE BLOQUEADO */}
                            {item.statusPerda === '❌ Inviável' && item.jumbosIdeaisRecomendados && item.jumbosIdeaisRecomendados.length > 0 && (
                               <div style={{ marginTop: '10px', padding: '15px', backgroundColor: '#2a1111', border: '1px solid #dc3545', borderRadius: '8px' }}>
                                  <div style={{ color: '#dc3545', fontWeight: 'bold', fontSize: '14px', marginBottom: '12px', lineHeight: '1.4' }}>
                                    🚫 CORTE<br/>BLOQUEADO
                                  </div>
                                  <span style={{ color: '#e0e0e0', fontSize: '13px', display: 'block', marginBottom: '12px' }}>
                                    Opções no estoque:
                                  </span>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                     {item.jumbosIdeaisRecomendados.map((sug, i) => {
                                        const isIdeal = sug.sobra <= 15;
                                        const borderColor = isIdeal ? '#ffc107' : '#444';
                                        
                                        return (
                                          <button
                                            key={i}
                                            onClick={() => aplicarCorrecaoSetup(item.id, sug.tamanho)}
                                            style={{
                                              backgroundColor: '#1e1e1e', 
                                              border: `1px solid ${borderColor}`, 
                                              color: '#fff',
                                              padding: '12px', 
                                              fontSize: '12px', 
                                              cursor: 'pointer', 
                                              borderRadius: '6px',
                                              textAlign: 'left', 
                                              transition: '0.2s',
                                              display: 'flex',
                                              flexDirection: 'column',
                                              gap: '4px'
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.borderColor = '#ffc107'}
                                            onMouseOut={(e) => e.currentTarget.style.borderColor = borderColor}
                                          >
                                            <div style={{ color: '#ffc107', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                              <span style={{fontSize: '14px'}}>🔄</span> Aplicar Jumbo
                                            </div>
                                            <strong style={{ color: '#fff', fontSize: '14px' }}>{sug.tamanho}mm</strong>
                                            <strong style={{ color: '#ff6b6b', fontSize: '13px' }}>{sug.bobs}x{item.larguraOS}</strong>
                                            
                                            <div style={{ color: '#bbb', marginTop: '2px' }}>
                                              Sobra de {sug.sobra}mm ({sug.classificacao})
                                            </div>
                                            <div style={{ color: '#888' }}>
                                              Útil: {sug.areaUtilSug}m² | Perda:<br/>{sug.areaPerdaSug}m²
                                            </div>
                                          </button>
                                        );
                                     })}
                                  </div>
                               </div>
                            )}

                          </td>
                          <td style={{ width: '160px', borderRight: '1px solid #0056b3' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {item.statusOperacao === 'Aguardando' && (
                                <button 
                                  onClick={() => iniciarAcaoComValidacao(item)} 
                                  style={{ backgroundColor: item.statusPerda === '❌ Inviável' ? '#444' : '#28a745', color: item.statusPerda === '❌ Inviável' ? '#888' : 'white', border: 'none', padding: '8px', cursor: item.statusPerda === '❌ Inviável' ? 'not-allowed' : 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>
                                  ▶ Iniciar Setup
                                </button>
                              )}
                              {item.statusOperacao === 'Em Andamento' && (
                                <>
                                  <button onClick={() => alterarStatusCorte(item.id, 'Concluído')} style={{ backgroundColor: '#0056b3', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>✔️ Finalizar Setup</button>
                                  <button onClick={() => alterarStatusCorte(item.id, 'Pausado', 'Setup Interrompido')} style={{ backgroundColor: '#ff9800', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>⏸️ Pausar</button>
                                </>
                              )}
                              {item.statusOperacao === 'Pausado' && (
                                <>
                                  <span style={{ color: '#ff9800', fontWeight: 'bold' }}>⚠️ Pausado</span>
                                  <button onClick={() => alterarStatusCorte(item.id, 'Em Andamento')} style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>▶ Retomar Setup</button>
                                </>
                              )}
                              {item.statusOperacao === 'Concluído' && (
                                <>
                                  <span style={{ color: '#28a745', fontWeight: 'bold', fontSize: '14px' }}>✅ Finalizado</span>
                                  <button onClick={() => alterarStatusCorte(item.id, 'Aguardando')} style={{ backgroundColor: '#444', color: '#fff', border: '1px solid #666', padding: '4px', cursor: 'pointer', borderRadius: '4px', fontSize: '10px' }}>↩️ Reabrir Produção</button>
                                </>
                              )}
                            </div>
                          </td>
                          <td style={{ minWidth: '220px' }}>
                            {item.metragemPendenteOS > 0 && item.sugestoesProximoJumbo && item.sugestoesProximoJumbo.length > 0 ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto', paddingRight: '5px' }}>
                                {item.sugestoesProximoJumbo.map((sugestao, idx) => (
                                  <label key={idx} style={{ display: 'flex', gap: '8px', padding: '10px', border: `1px solid ${item.sugestaoEscolhida === idx ? '#4da6ff' : '#444'}`, borderRadius: '6px', cursor: 'pointer', backgroundColor: item.sugestaoEscolhida === idx ? '#1a2b3c' : '#252525' }}>
                                    <input 
                                      type="radio" 
                                      name={`sugestao-${item.id}`} 
                                      checked={item.sugestaoEscolhida === idx} 
                                      onChange={() => selecionarSugestao(item.id, idx)} 
                                      style={{ marginTop: '3px' }}
                                    />
                                    <div style={{ display: 'flex', flexDirection: 'column', fontSize: '11px' }}>
                                      <strong style={{ color: '#fff', fontSize: '12px' }}>Puxar {sugestao.jumbosNecessarios}x Jumbo {sugestao.tamanhoJumbo}mm</strong>
                                      <span style={{ color: '#aaa', marginTop: '4px' }}><strong style={{color: '#fff'}}>{sugestao.jumbosNecessarios}x{sugestao.bobsPorJumbo}</strong> (Entrega linear: +{sugestao.entregaTotal}m)</span>
                                      <span style={{ color: '#aaa' }}>Área Útil/Jumbo: {sugestao.areaUtilSug}m² | Perda/Jumbo: {sugestao.areaPerdaSug}m²</span>
                                      <span style={{ color: '#aaa', marginTop: '2px' }}>Sobra lateral: {sugestao.sobra}mm ({sugestao.tipo})</span>
                                    </div>
                                  </label>
                                ))}
                              </div>
                            ) : (
                              <span style={{ color: '#888', fontStyle: 'italic' }}>
                                {item.metragemPendenteOS <= 0 ? 'O.S. Completa no 1º Setup' : 'Sem sugestões viáveis'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </div>

      {itemConjugacaoComprasAberto && renderizarModalConjugacoesCompras()}

    </div>
  );
}

export default App;