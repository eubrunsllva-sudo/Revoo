import { useState, useEffect, useRef } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as pdfjsLib from 'pdfjs-dist';
import './App.css';

// --- CORREÇÃO DEFINITIVA DO WORKER (Versão Fixada - Código 2) ---
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js';

// --- BANCO DE DADOS DE ESTOQUE INICIAL ---
const bancoDeDadosEstoqueInicial = [
  { cod: "01791", desc: "ADESIVO COLA CHLOROS 10", qtd: 290, un: "kg" },
  { cod: "02213", desc: "ÁGUA DESMINERALIZADA", qtd: 4, un: "un" },
  { cod: "02222", desc: "ÁLCOOL ISOPROPÍLICO", qtd: 3, un: "un" },
  { cod: "00260", desc: "Desengripante 300ml/200g", qtd: 15, un: "un" },
  { cod: "02124", desc: "FITA ADESIVA TRANSPARENTE 45MM", qtd: 11, un: "Caix" },
  { cod: "02209", desc: "LUBRIFICANTE", qtd: 16, un: "un" },
  { cod: "02210", desc: "SILICONE", qtd: 30, un: "un" },
  { cod: "00107", desc: "Tubete 040x38x2.0", qtd: 50, un: "kg" },
  { cod: "01032", desc: "Tubete 100x30,0x2,0", qtd: 50, un: "kg" },
  { cod: "00099", desc: "Tubete 100x38,0x2,0", qtd: 200, un: "kg" },
  { cod: "00838", desc: "Tubete 100x76,2x4,0", qtd: 40, un: "kg" },
  { cod: "00101", desc: "Tubete 105x38,0x2,0", qtd: 110, un: "kg" },
  { cod: "01026", desc: "Tubete 105x76,0x4,0", qtd: 90, un: "kg" },
  { cod: "00100", desc: "Tubete 108x38,0x2,0", qtd: 110, un: "kg" },
  { cod: "02001", desc: "Tubete 110x38,0x2,0", qtd: 10, un: "kg" },
  { cod: "00839", desc: "Tubete 110x76.2x4,0", qtd: 90, un: "kg" },
  { cod: "00267", desc: "Tubete 15x25,4x2,0", qtd: 50, un: "kg" },
  { cod: "00265", desc: "Tubete 15x76,2x3,0", qtd: 40, un: "kg" },
  { cod: "02091", desc: "Tubete 20x76x2x4,0", qtd: 40, un: "kg" },
  { cod: "02271", desc: "Tubete 25x38,0x6,0", qtd: 30, un: "kg" },
  { cod: "00109", desc: "Tubete 60x38,0x2,0", qtd: 100, un: "kg" },
  { cod: "01261", desc: "Tubete 70x38,0x2,0", qtd: 110, un: "kg" },
  { cod: "00111", desc: "Tubete 80x38,0x2,0", qtd: 160, un: "kg" },
  { cod: "00113", desc: "Tubete 90x38,0x2,0", qtd: 90, un: "kg" },
  { cod: "00878", desc: "Tubo 1.000x76.2x10.0", qtd: 660, un: "kg" },
  { cod: "00820", desc: "Tubo 1.000X76,2X4,0", qtd: 707, un: "kg" },
  { cod: "00547", desc: "Tubo 600X38X2,0 C/LOGOTIPO", qtd: 1160, un: "kg" },
  { cod: "01410", desc: "Tubo 750X76,2X4,0", qtd: 137161, un: "kg" },
  { cod: "00036", desc: "BCD 85g 100 mm", qtd: 1150, un: "mt2" },
  { cod: "00314", desc: "BCD 85g 200 mm", qtd: 2900, un: "mt2" },
  { cod: "01939", desc: "BCD 85G 111 mm", qtd: 1998, un: "mt2" },
  { cod: "00455", desc: "BOPP BCO FOS AC10 126g 168 mm", qtd: 1999.2, un: "mt2" },
  { cod: "01638", desc: "BOPP BCO FOS AC10 CRN 126g 100 mm", qtd: 1700, un: "mt2" },
  { cod: "01786", desc: "BOPP BCO FOS AC10 CRN 126g 1000 mm", qtd: 4500, un: "mt2" },
  { cod: "01884", desc: "BOPP BCO FOS AC10 CRN 126g 106 mm", qtd: 2669.19, un: "mt2" },
  { cod: "00001", desc: "BOPP BCO FOS AC10 CRN 126g 111 mm", qtd: 3800.85, un: "mt2" },
  { cod: "00482", desc: "BOPP BCO FOS AC10 CRN 126g 125 mm", qtd: 1250, un: "mt2" },
  { cod: "01052", desc: "BOPP BCO FOS AC10 CRN 126g 142 mm", qtd: 2369.5, un: "mt2" },
  { cod: "00090", desc: "BOPP BCO FOS AC10 CRN 126g 150 mm", qtd: 3699.46, un: "mt2" },
  { cod: "01360", desc: "BOPP BCO FOS AC10 CRN 126g 196 mm", qtd: 6188.93, un: "mt2" },
  { cod: "00764", desc: "BOPP BCO FOS AC10 CRN 126g 222 mm", qtd: 4662, un: "mt2" },
  { cod: "00557", desc: "BOPP BCO FOS AC10 CRN 126g 500 mm", qtd: 8530, un: "mt2" },
  { cod: "01917", desc: "BOPP BCO FOS BO10 126g 500 mm", qtd: 3000, un: "mt2" },
  { cod: "01918", desc: "BOPP BCO FOS BO30 151g 1000 mm", qtd: 3800, un: "mt2" },
  { cod: "00577", desc: "BOPP METALIZ AC10 126g 1000 mm", qtd: 3000, un: "mt2" },
  { cod: "00578", desc: "BOPP METALIZ AC10 126g 500 mm", qtd: 4000, un: "mt2" },
  { cod: "00665", desc: "CARTAO 170g 1020 mm", qtd: 35156.8, un: "mt2" },
  { cod: "01066", desc: "CARTAO 170g 111 mm", qtd: 3802.84, un: "mt2" },
  { cod: "02110", desc: "CARTAO 170g 140 mm", qtd: 1400, un: "mt2" },
  { cod: "01065", desc: "CARTAO 170g 91 mm", qtd: 2366, un: "mt2" },
  { cod: "02023", desc: "CARTAO INVIOLAVEL 170g 170 mm", qtd: 6851, un: "mt2" },
  { cod: "01088", desc: "COUCHE AC10 163g 1000 mm", qtd: 7700, un: "mt2" },
  { cod: "00023", desc: "COUCHE AC10 163g 111 mm", qtd: 4662, un: "mt2" },
  { cod: "00436", desc: "COUCHE AC10 163g 125 mm", qtd: 5873.38, un: "mt2" },
  { cod: "00269", desc: "COUCHE AC10 163g 150 mm", qtd: 5640, un: "mt2" },
  { cod: "00086", desc: "COUCHE AC10 163g 222 mm", qtd: 7038.44, un: "mt2" },
  { cod: "02345", desc: "COUCHE AC10 163g 300 mm", qtd: 5100, un: "mt2" },
  { cod: "00886", desc: "COUCHE AC10 163g 306 mm", qtd: 19308.4, un: "mt2" },
  { cod: "01881", desc: "COUCHE AC10 163g 500 mm", qtd: 9750, un: "mt2" },
  { cod: "01188", desc: "Filme fosco 20 micras 170mm", qtd: 27248.357, un: "mt2" },
  { cod: "01402", desc: "NYLON DP6 35mm", qtd: 2236.15, un: "mt2" },
  { cod: "01098", desc: "Nylon ECI 100g 85 mm", qtd: 654, un: "mt2" },
  { cod: "00262", desc: "NYLON ECN 100g 100 mm", qtd: 2760, un: "mt2" },
  { cod: "00441", desc: "NYLON ECN 100g 110 mm", qtd: 1518, un: "mt2" },
  { cod: "02164", desc: "NYLON ECN 100g 150 mm", qtd: 1, un: "mt2" },
  { cod: "00520", desc: "NYLON ECN 100g 180 mm", qtd: 3325.79, un: "mt2" },
  { cod: "00519", desc: "NYLON ECN 100g 200 mm", qtd: 21758, un: "mt2" },
  { cod: "02048", desc: "NYLON ECN 100g 70 mm", qtd: 0.5, un: "mt2" },
  { cod: "00507", desc: "NYLON ECN 100g 80 mm", qtd: 208, un: "mt2" },
  { cod: "00539", desc: "NYLON ECN 100g 90 mm", qtd: 1208.23, un: "mt2" },
  { cod: "02323", desc: "NYLON ECN 100g 95 mm", qtd: 113.09, un: "mt2" },
  { cod: "01999", desc: "NYLON ECN 800 mm", qtd: 8320, un: "mt2" },
  { cod: "02148", desc: "NYLON ECN AMOSTRA 100g", qtd: 250, un: "mt2" },
  { cod: "02121", desc: "NYLON ECO 360mm amostra", qtd: 360, un: "mt2" },
  { cod: "00052", desc: "NYLON FUSÃO PRM 100MM 100g 100 mm", qtd: 363, un: "mt2" },
  { cod: "01522", desc: "NYLON FUSÃO STD 100g 35 mm", qtd: 2611, un: "mt2" },
  { cod: "01789", desc: "NYLON PRN 100mm", qtd: 10, un: "mt2" },
  { cod: "01138", desc: "TERMOCOLANTE STD 100MM", qtd: 6, un: "mt2" },
  { cod: "01986", desc: "TERMOCOLANTE ECO 150 mm", qtd: 360, un: "mt2" },
  { cod: "02279", desc: "TERMOCOLANTE PREMIUM 100MM", qtd: 1200, un: "mt2" },
  { cod: "02269", desc: "TERMOCOLANTE PREMIUM 30MM", qtd: 498, un: "mt2" },
  { cod: "01752", desc: "TERMOCOLANTE STD 150MM", qtd: 105, un: "mt2" },
  { cod: "02270", desc: "TERMOCOLANTE STD 20MM", qtd: 167, un: "mt2" },
  { cod: "02186", desc: "TERMOCOLANTE STD 30MM", qtd: 132, un: "mt2" },
  { cod: "02165", desc: "TERMOCOLANTE STD 460MM", qtd: 1104, un: "mt2" },
  { cod: "01742", desc: "COMPOSTO PVC CRISTAL ISD 877", qtd: 2900, un: "kg" },
  { cod: "01689", desc: "LED TRANSPARENT WHITE", qtd: 135, un: "kg" },
  { cod: "01512", desc: "LED YELLOW", qtd: 20, un: "kg" },
  { cod: "01632", desc: "AM CLEANER", qtd: 10, un: "kg" },
  { cod: "01316", desc: "BASE ÁGUA BRANCO OPACO", qtd: 7.5, un: "kg" },
  { cod: "01341", desc: "BASE AGUA GREEN", qtd: 5, un: "kg" },
  { cod: "01328", desc: "BASE AGUA PROCESS BLACK", qtd: 10, un: "kg" },
  { cod: "01313", desc: "BASE AGUA PROCESS MAGENTA", qtd: 10, un: "kg" },
  { cod: "01312", desc: "BASE AGUA PROCESS YELLOW", qtd: 15, un: "kg" },
  { cod: "01031", desc: "BASE SOLVENTE BLACK", qtd: 2, un: "kg" },
  { cod: "01769", desc: "BASE SOLVENTE PROCESS CYAN", qtd: 5, un: "kg" },
  { cod: "01510", desc: "LED CYAN", qtd: 25, un: "kg" },
  { cod: "01511", desc: "LED MAGENTA", qtd: 29.4, un: "kg" },
  { cod: "01690", desc: "LED OPAQUE WHITE", qtd: 9.3, un: "kg" },
  { cod: "01763", desc: "LED REFLEX BLUE", qtd: 29.8, un: "kg" },
  { cod: "01182", desc: "UV VERNIZ HOLOGRÁFICO", qtd: 15, un: "kg" },
  { cod: "01117", desc: "UV VERNIZ FOSCO", qtd: 5, un: "kg" }
];

function App() {
  const [modoAtual, setModoAtual] = useState('producao');

  const defaultMateriais = [
    'Adesivo Bopp Fosco Ac10', 'Adesivo Bopp Fosco Bo10', 'Adesivo Bopp Fosco Bo30',
    'Adesivo Bopp Transparente Ac10', 'Adesivo Bopp Metalizado Ac10', 'Adesivo Bopp Metalizado Bo10',
    'Adesivo Couche Ac10', 'Adesivo Couche Bo10', 'Adesivo Couche Bo30',
    'Adesivo Térmico Ac10', 'Adesivo Térmico Bo10', 'Adesivo Térmico Bo30',
    'Cartão 170g', 'Cartão Inviolável', 'Cartão Duplex', 'Cartão Triplex', 'Nylon ECN', 'Termocolante'
  ];
  const defaultJumbos = [200, 222, 300, 400, 500, 750, 800, 1000];

  const [estoqueFabrica, setEstoqueFabrica] = useState(() => {
    try { 
      const salvo = localStorage.getItem('revoo_estoque_zenite'); 
      if (salvo) {
        const estoqueLocal = JSON.parse(salvo);
        const codigosLocais = new Set(estoqueLocal.map(item => item.cod));
        const novosItensDoCodigo = bancoDeDadosEstoqueInicial.filter(item => !codigosLocais.has(item.cod));
        return [...estoqueLocal, ...novosItensDoCodigo];
      } 
    } catch (e) {}
    return bancoDeDadosEstoqueInicial;
  });

  const [auditorias, setAuditorias] = useState(() => {
    try { const salvo = localStorage.getItem('revoo_auditorias_v1'); return salvo ? JSON.parse(salvo) : {}; } catch (e) { return {}; }
  });

  const [bancoDeDadosZenite, setBancoDeDadosZenite] = useState(() => {
    try { 
      const salvo = localStorage.getItem('revoo_estoque_zenite_v1'); 
      return salvo ? JSON.parse(salvo) : [
        { material: 'Adesivo Bopp Fosco Ac10', fisicoZenite: 15000, empenhoZenite: 0, pontoDePedir: 5000 },
        { material: 'Adesivo Bopp Transparente Ac10', fisicoZenite: 12000, empenhoZenite: 0, pontoDePedir: 4000 },
        { material: 'Adesivo Couche Ac10', fisicoZenite: 25000, empenhoZenite: 0, pontoDePedir: 8000 }
      ];
    } catch(e) { return []; }
  });
  const [statusImportacao, setStatusImportacao] = useState('');

  const [listaMateriais, setListaMateriais] = useState(() => {
    try { const salvos = localStorage.getItem('revoo_materiais_v3'); if (salvos) return JSON.parse(salvos); } catch (e) {}
    return defaultMateriais;
  });

  const [listaJumbos, setListaJumbos] = useState(() => {
    try { const salvos = localStorage.getItem('revoo_jumbos_v3'); if (salvos) return JSON.parse(salvos); } catch (e) {}
    return defaultJumbos;
  });

  const [fila, setFila] = useState(() => {
    try { const salva = localStorage.getItem('revoo_fila_v3'); return salva ? JSON.parse(salva) : []; } catch (e) { return []; }
  });

  const [historicoGeral, setHistoricoGeral] = useState(() => {
    try { const salvo = localStorage.getItem('revoo_historico_geral_v3'); return salvo ? JSON.parse(salvo) : []; } catch (e) { return []; }
  });

  useEffect(() => { try { localStorage.setItem('revoo_estoque_zenite', JSON.stringify(estoqueFabrica)); } catch(e){} }, [estoqueFabrica]);
  useEffect(() => { try { localStorage.setItem('revoo_materiais_v3', JSON.stringify(listaMateriais)); } catch(e){} }, [listaMateriais]);
  useEffect(() => { try { localStorage.setItem('revoo_jumbos_v3', JSON.stringify(listaJumbos)); } catch(e){} }, [listaJumbos]);
  useEffect(() => { try { localStorage.setItem('revoo_fila_v3', JSON.stringify(fila)); } catch(e){} }, [fila]);
  useEffect(() => { try { localStorage.setItem('revoo_historico_geral_v3', JSON.stringify(historicoGeral)); } catch(e){} }, [historicoGeral]);
  useEffect(() => { try { localStorage.setItem('revoo_auditorias_v1', JSON.stringify(auditorias)); } catch(e){} }, [auditorias]);
  useEffect(() => { try { localStorage.setItem('revoo_estoque_zenite_v1', JSON.stringify(bancoDeDadosZenite)); } catch(e){} }, [bancoDeDadosZenite]);

  useEffect(() => {
    if (fila.length > 0) {
      setHistoricoGeral(prevHistorico => {
        let historicoAtualizado = [...prevHistorico];
        fila.forEach(itemFila => {
          const index = historicoAtualizado.findIndex(h => h.id === itemFila.id);
          if (index >= 0) historicoAtualizado[index] = itemFila;
          else historicoAtualizado.push(itemFila);
        });
        return historicoAtualizado;
      });
    }
  }, [fila]);

  const [dataAtual, setDataAtual] = useState(new Date().toISOString().split('T')[0]);
  const [horaAtual, setHoraAtual] = useState(new Date().toTimeString().slice(0, 5));
  const [numeroOS, setNumeroOS] = useState('');
  const [isEstoque, setIsEstoque] = useState(false);
  const [operador, setOperador] = useState('');
  const [material, setMaterial] = useState(listaMateriais[0] || '');
  
  // --- NOVOS CAMPOS PARA SETUP MANUAL DE ATÉ 3 LARGURAS ---
  const [larguraOS, setLarguraOS] = useState('');
  const [qtdEixo1, setQtdEixo1] = useState(''); // Qtd de bobinas no eixo da Largura 1
  const [larguraOS2, setLarguraOS2] = useState('');
  const [qtdEixo2, setQtdEixo2] = useState('');
  const [larguraOS3, setLarguraOS3] = useState('');
  const [qtdEixo3, setQtdEixo3] = useState('');

  const [metragemTotalOS, setMetragemTotalOS] = useState('');
  const [quantidadeBobinas, setQuantidadeBobinas] = useState(''); // Usado como total pedido
  const [larguraJumbo, setLarguraJumbo] = useState(listaJumbos[0] || '');
  const [metragemInicialJumbo, setMetragemInicialJumbo] = useState('1000');

  // --- MODO TUBETES ---
  const materialSeguro = String(material || '').toLowerCase();
  const isModoTubete = materialSeguro.includes('tubet') || materialSeguro.includes('tubo');
  
  const [tamanhoCorteTubete, setTamanhoCorteTubete] = useState('');
  const [metragemOSTubete, setMetragemOSTubete] = useState('');
  const [pistasTubete, setPistasTubete] = useState('');
  const [metrosPorRoloTubete, setMetrosPorRoloTubete] = useState('');
  const [comprimentoBarraTubete, setComprimentoBarraTubete] = useState('1000');

  useEffect(() => {
    if (isModoTubete) {
      const matLower = materialSeguro;
      if (matLower.includes('1.000') || matLower.includes('1000')) setComprimentoBarraTubete('1000');
      else if (matLower.includes('600')) setComprimentoBarraTubete('600');
      else if (matLower.includes('750')) setComprimentoBarraTubete('750');
    }
  }, [materialSeguro, isModoTubete]);

  const [menuGestaoAberto, setMenuGestaoAberto] = useState(false);
  const [modalSugestoes, setModalSugestoes] = useState(null); 
  const [alerta, setAlerta] = useState(null);
  const [promptAberto, setPromptAberto] = useState(null);
  const [promptValor, setPromptValor] = useState('');
  const [modalFiltroData, setModalFiltroData] = useState(false);
  const [dataInicioFiltro, setDataInicioFiltro] = useState(dataAtual);
  const [dataFimFiltro, setDataFimFiltro] = useState(dataAtual);
  const [itemParaReceber, setItemParaReceber] = useState(null);
  const [dataEntregaInput, setDataEntregaInput] = useState(dataAtual);
  const [modalEstoqueAberto, setModalEstoqueAberto] = useState(false);
  const [modalAuditoriaAberto, setModalAuditoriaAberto] = useState(false); 
  const [buscaEstoque, setBuscaEstoque] = useState('');

  const fileInputRef = useRef(null);
  const importZeniteInputRef = useRef(null);

  useEffect(() => {
    if (!larguraJumbo && listaJumbos.length > 0) setLarguraJumbo(listaJumbos[0]);
  }, [listaJumbos, larguraJumbo]);

  const filaAtiva = fila.filter(item => item.modo === modoAtual);

  const triggerImportarZenite = () => { if (importZeniteInputRef.current) importZeniteInputRef.current.click(); };

  const parseLinhasEstoqueZenite = (lines) => {
    let novoEstoque = [...estoqueFabrica];
    let importadosCount = 0;
    const regexLinhaEstoque = /([A-Za-z0-9.-]+)\s+(.+?)\s+(\d+(?:[.,]\d+)?)\s+(mt2|kg|un|m|mm|rl|cx|pc)\b/i;

    lines.forEach(line => {
      const parts = line.split('\t');
      if (parts.length >= 3) {
         const cod = parts[0].trim();
         const desc = parts[1].trim();
         const qtd = parseFloat(parts[2].replace(',', '.'));
         const un = parts[3] ? parts[3].trim().toLowerCase() : 'un';
         if (cod && desc && !isNaN(qtd)) { 
            const index = novoEstoque.findIndex(i => i.cod === cod);
            if(index >= 0) novoEstoque[index] = { cod, desc, qtd, un };
            else novoEstoque.push({ cod, desc, qtd, un }); 
            importadosCount++; 
         }
      } else {
         const match = line.match(regexLinhaEstoque);
         if (match) {
            const cod = match[1].trim();
            const desc = match[2].trim();
            const qtd = parseFloat(match[3].replace(',', '.'));
            const un = match[4].trim().toLowerCase();
            const index = novoEstoque.findIndex(i => i.cod === cod);
            if(index >= 0) novoEstoque[index] = { cod, desc, qtd, un };
            else novoEstoque.push({ cod, desc, qtd, un }); 
            importadosCount++;
         }
      }
    });

    if (importadosCount > 0) {
      setEstoqueFabrica(novoEstoque);
      setAlerta({ mensagem: `✅ Sucesso! ${importadosCount} materiais do Zênite foram lidos e atualizados no estoque Geral.` });
    } else {
      setAlerta({ mensagem: "⚠️ Arquivo lido, mas não consegui identificar as colunas no padrão do Zênite." });
    }
  };

  const processarImportacaoZenite = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const isPDF = file.name.toLowerCase().endsWith('.pdf');

    if (isPDF) {
      try {
        setAlerta({ mensagem: "⏳ Lendo arquivo PDF e reconstruindo tabela (Estoque Geral)... aguarde." });
        const arrayBuffer = await file.arrayBuffer();
        
        const loadingTask = pdfjsLib.getDocument({ 
          data: arrayBuffer,
          cMapUrl: 'https://unpkg.com/pdfjs-dist@3.11.174/cmaps/',
          cMapPacked: true,
        });
        const pdf = await loadingTask.promise;
        let extractedLines = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          let lastY = null; let textLine = '';
          
          textContent.items.forEach(item => {
            const y = Math.round(item.transform[5]);
            if (lastY !== null && Math.abs(lastY - y) > 3) {
              extractedLines.push(textLine.trim());
              textLine = '';
            }
            textLine += item.str + ' ';
            lastY = y;
          });
          if (textLine) extractedLines.push(textLine.trim());
        }
        parseLinhasEstoqueZenite(extractedLines);
      } catch (error) {
        setAlerta({ mensagem: `❌ Erro ao ler PDF: ${error.message}` });
      }
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        const lines = e.target.result.split('\n');
        parseLinhasEstoqueZenite(lines);
      };
      reader.readAsText(file, 'UTF-8');
    }
    event.target.value = null; 
  };

  const montarBackupData = () => ({ materiais: listaMateriais, jumbos: listaJumbos, fila: fila, historico: historicoGeral, auditorias: auditorias, bancoDeDadosZenite: bancoDeDadosZenite, dataExportacao: new Date().toISOString() });

  const exportarFilaParaTXT = () => {
    if (filaAtiva.length === 0) { setAlerta({ mensagem: "A fila está vazia para exportar." }); return; }

    let conteudo = `SISTEMA REVOO - EXPORTAÇÃO DA FILA DE ${modoAtual.toUpperCase()}\n`;
    conteudo += `DATA DE EMISSÃO: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}\n`;
    conteudo += `----------------------------------------------------------------------\n\n`;

    filaAtiva.forEach((item, index) => {
        conteudo += `[${index + 1}] O.S/Pedido: ${item.numeroOS} | Data: ${item.data} | Status: ${item.statusOperacao}\n`;
        conteudo += `    Operador: ${item.operador} | Material: ${item.material}\n`;
        if (item.tipoRegistro === 'corte_tubete') {
            conteudo += `    Tipo: Tubete (${item.tamanhoCorte}mm) | Barras: ${item.barrasNecessarias} | Perda: ${item.perdaPorBarra}mm\n`;
        } else if (item.modo === 'compras') {
            const conf = item.conjugacaoEscolhida;
            conteudo += `    Pedido: ${item.qtdBobinasReq} bobs de ${item.larguraOS}mm | Comprar Jumbos: ${Math.ceil(item.qtdBobinasReq / (conf ? conf.bobsPrincipal : item.bobinasPorCorte))} un\n`;
        } else {
            const conf = item.conjugacaoEscolhida;
            conteudo += `    Largura: ${item.larguraOS}mm | Jumbo Usado: ${item.larguraJumbo}mm x ${item.metInicialJumbo}m\n`;
            conteudo += `    Rendimento Bobs/Corte: ${conf ? conf.bobsPrincipal : item.bobinasPorCorte} un | Perda: ${conf ? conf.perda : item.sobraRefileLargura}mm\n`;
        }
        conteudo += `\n`;
    });

    const payload = btoa(encodeURIComponent(JSON.stringify(montarBackupData())));
    conteudo += `\n---INICIO_REVOO_PAYLOAD---\n${payload}\n---FIM_REVOO_PAYLOAD---\n`;

    const blob = new Blob([conteudo], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Fila_Revoo_${modoAtual}_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    setMenuGestaoAberto(false);
  };

  const exportarBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(montarBackupData()));
    const link = document.createElement('a');
    link.href = dataStr;
    link.download = `Revoo_Backup_Local_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    setMenuGestaoAberto(false);
    setAlerta({ mensagem: "✅ Backup JSON salvo com sucesso!" });
  };

  const triggerImportarBackup = () => { if (fileInputRef.current) fileInputRef.current.click(); setMenuGestaoAberto(false); };

  const restaurarDadosDoPayload = (dados) => {
    if (dados.materiais) setListaMateriais(dados.materiais);
    if (dados.jumbos) setListaJumbos(dados.jumbos);
    if (dados.fila) setFila(dados.fila);
    if (dados.historico) setHistoricoGeral(dados.historico);
    if (dados.auditorias) setAuditorias(dados.auditorias);
    if (dados.bancoDeDadosZenite) setBancoDeDadosZenite(dados.bancoDeDadosZenite);
    setAlerta({ mensagem: "🔄 Dados e fila restaurados com sucesso a partir do arquivo!" });
  };

  const processarImportacaoBackup = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        if (file.name.toLowerCase().endsWith('.json')) {
            const dados = JSON.parse(text);
            restaurarDadosDoPayload(dados);
            return;
        }
        const payloadMatch = text.match(/---INICIO_REVOO_PAYLOAD---\s*([A-Za-z0-9+/=]+)\s*---FIM_REVOO_PAYLOAD---/);
        const metadataPdfMatch = text.match(/REVOO_PAYLOAD:([A-Za-z0-9+/=]+)/);
        const payloadEncontrado = payloadMatch ? payloadMatch[1] : (metadataPdfMatch ? metadataPdfMatch[1] : null);

        if (payloadEncontrado) {
            const dadosDecodificados = JSON.parse(decodeURIComponent(atob(payloadEncontrado)));
            restaurarDadosDoPayload(dadosDecodificados);
        } else {
            setAlerta({ mensagem: "❌ O arquivo não possui os dados ocultos de restauração. Certifique-se de que exportou este arquivo pelo próprio sistema Revoo." });
        }
      } catch (error) {
        setAlerta({ mensagem: "❌ Arquivo corrompido ou formato inválido." });
      }
    };
    reader.readAsText(file, 'UTF-8');
    event.target.value = null; 
  };

  const handleUploadZenitePDF = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setStatusImportacao('Lendo e extraindo dados do Zênite...');
    const leitor = new FileReader();
    
    leitor.onload = async function() {
      try {
        const dadosArray = new Uint8Array(this.result);
        const loadingTask = pdfjsLib.getDocument({ 
          data: dadosArray,
          cMapUrl: 'https://unpkg.com/pdfjs-dist@3.11.174/cmaps/',
          cMapPacked: true,
        });

        const pdf = await loadingTask.promise;
        let textoExtraido = '';
        for (let numPagina = 1; numPagina <= pdf.numPages; numPagina++) {
          const pagina = await pdf.getPage(numPagina);
          const conteudoTexto = await pagina.getTextContent();
          const strings = conteudoTexto.items.map(item => item.str);
          textoExtraido += strings.join(' ') + '\n';
        }

        processarTextoExtraidoZenite(textoExtraido);

      } catch (error) {
        setStatusImportacao(`❌ Falha Técnica: ${error.message}`);
        setAlerta({ mensagem: `Ocorreu um erro ao processar o PDF:\n\n${error.message}` });
      }
    };
    leitor.readAsArrayBuffer(file);
  };

  const processarTextoExtraidoZenite = (texto) => {
    let novoBanco = [...bancoDeDadosZenite];
    let encontrados = 0;

    listaMateriais.forEach(mat => {
      const nomeLimpo = mat.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&"); 
      const regexMaterial = new RegExp(`${nomeLimpo}[\\s\\S]{0,150}?(\\d+[\\.,]?\\d*)[\\s\\S]{0,100}?(\\d+[\\.,]?\\d*)`, 'gi');
      const match = regexMaterial.exec(texto);
      
      if (match) {
        const valor1 = parseFloat(match[1].replace(/\./g, '').replace(',', '.'));
        const valor2 = parseFloat(match[2].replace(/\./g, '').replace(',', '.'));
        
        let fisicoEncontrado = Math.max(valor1, valor2) || 0;
        let empenhoEncontrado = Math.min(valor1, valor2) || 0;

        const idx = novoBanco.findIndex(b => b.material === mat);
        if (idx >= 0) {
          novoBanco[idx].fisicoZenite = fisicoEncontrado;
          novoBanco[idx].empenhoZenite = empenhoEncontrado;
        } else {
          novoBanco.push({ material: mat, fisicoZenite: fisicoEncontrado, empenhoZenite: empenhoEncontrado, pontoDePedir: fisicoEncontrado * 0.3 });
        }
        encontrados++;
      }
    });

    setBancoDeDadosZenite(novoBanco);
    setStatusImportacao(`✅ Importação concluída! ${encontrados} materiais sincronizados com o Zênite.`);
    setTimeout(() => setStatusImportacao(''), 5000);
  };

  const handleMudancaAuditoria = (material, valor) => setAuditorias({ ...auditorias, [material]: valor });

  const puxarDoEstoque = (itemEstoque) => {
    if (!listaMateriais.includes(itemEstoque.desc)) setListaMateriais([...listaMateriais, itemEstoque.desc]);
    setMaterial(itemEstoque.desc);
    const matchLargura = itemEstoque.desc.match(/(\d+)\s*mm/i);
    if (matchLargura && matchLargura[1]) {
      const larguraEncontrada = Number(matchLargura[1]);
      if (!isNaN(larguraEncontrada) && larguraEncontrada > 0) {
        if (!listaJumbos.includes(larguraEncontrada)) setListaJumbos([...listaJumbos, larguraEncontrada].sort((a, b) => a - b));
        setLarguraJumbo(larguraEncontrada);
      }
    }
    setModalEstoqueAberto(false);
    setAlerta({ mensagem: `✅ Material "${itemEstoque.desc}" carregado no setup com sucesso!` });
  };

  const handleMaterialChange = (e) => {
    const v = e.target.value;
    if (v === 'adicionar_novo') { setPromptValor(''); setPromptAberto({ tipo: 'material', mensagem: 'Digite o nome do novo material:' }); } 
    else { setMaterial(v); }
  };

  const excluirMaterialSelecionado = () => {
    if (!material || material === 'adicionar_novo') return;
    setAlerta({ mensagem: `Apagar o atalho "${material}"?`, isConfirm: true, onConfirm: () => {
        const novaLista = listaMateriais.filter(mat => mat !== material);
        setListaMateriais(novaLista); setMaterial(novaLista.length > 0 ? novaLista[0] : '');
    }});
  };

  const handleJumboChange = (e) => {
    const v = e.target.value;
    if (v === 'adicionar_novo') { setPromptValor(''); setPromptAberto({ tipo: 'jumbo', mensagem: 'Largura do novo Jumbo (mm):' }); } 
    else { setLarguraJumbo(Number(v)); }
  };

  const excluirJumboSelecionado = () => {
    if (!larguraJumbo || larguraJumbo === 'adicionar_novo') return;
    setAlerta({ mensagem: `Apagar atalho do jumbo de ${larguraJumbo}mm?`, isConfirm: true, onConfirm: () => {
        const novaLista = listaJumbos.filter(jumbo => jumbo !== Number(larguraJumbo));
        setListaJumbos(novaLista); setLarguraJumbo(novaLista.length > 0 ? novaLista[0] : '');
    }});
  };

  const calcularMetricasDoCorte = (largOS, metTotalOS, largJumbo, metInicialJumbo, arrayJumbosDisponiveis, modoApp, qtdBobinasReq) => {
    const bobinasPorCorte = Math.floor(largJumbo / largOS);
    if (bobinasPorCorte < 1) return { erro: "Largura solicitada maior que o Jumbo." };

    let producaoTotalUtil = 0; let metragemPendenteOS = 0;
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

    let statusPerda = ""; let corStatus = ""; let infoEstoque = ""; let jumbosIdeaisRecomendados = []; let sugestoesProximoJumbo = []; let combinacoesRecomendadas = []; 

    for (let bReq = bobinasPorCorte; bReq >= 1; bReq--) {
      let sobraAcumulada = largJumbo - (bReq * largOS);
      if (sobraAcumulada === 0) { combinacoesRecomendadas.push({ bobsPrincipal: bReq, secundarios: [], perda: 0 }); continue; }
      let combosSec = [];
      const acharCombos = (sobraAtual, comboAtual, maxW) => {
        if (sobraAtual <= 20) combosSec.push({ secundarios: [...comboAtual], perda: sobraAtual });
        if (comboAtual.length >= 3) return;
        let startW = Math.min(maxW, sobraAtual, 306); 
        for (let w = startW; w >= 70; w--) {
          let maxB = Math.floor(sobraAtual / w);
          for (let b = maxB; b >= 1; b--) {
            comboAtual.push({ larg: w, qtd: b }); acharCombos(sobraAtual - (b * w), comboAtual, w - 1); comboAtual.pop();
          }
        }
      };
      acharCombos(sobraAcumulada, [], sobraAcumulada);
      combosSec.sort((a, b) => a.perda - b.perda || a.secundarios.length - b.secundarios.length || b.secundarios[0]?.larg - a.secundarios[0]?.larg);
      combosSec.slice(0, 20).forEach(sec => combinacoesRecomendadas.push({ bobsPrincipal: bReq, secundarios: sec.secundarios, perda: sec.perda }));
    }

    combinacoesRecomendadas.sort((a, b) => a.perda - b.perda || b.bobsPrincipal - a.bobsPrincipal);
    const unicas = []; const setUnicas = new Set();
    for (let c of combinacoesRecomendadas) {
      const str = `${c.bobsPrincipal}x${largOS} + ` + c.secundarios.map(s => `${s.qtd}x${s.larg}`).join('+');
      if (!setUnicas.has(str)) { setUnicas.add(str); unicas.push(c); }
    }
    combinacoesRecomendadas = unicas.slice(0, 100);

    if (modoApp === 'compras') {
      statusPerda = sobraRefileLargura <= 20 ? `✅ Ideal` : `⚠️ Ajuste Recomendado`; corStatus = sobraRefileLargura <= 20 ? "#28a745" : "#ff9800"; infoEstoque = `Sobram ${sobraRefileLargura}mm no 1500mm`;
    } else {
      if (sobraRefileLargura <= 15) { statusPerda = `✅ Ideal`; corStatus = "#28a745"; infoEstoque = `Perca mínima (${sobraRefileLargura}mm)`; } 
      else if (sobraRefileLargura >= 70) { statusPerda = `⚠️ Standby`; corStatus = "#ffc107"; infoEstoque = `Guardar bobina de ${sobraRefileLargura}mm`; } 
      else {
        statusPerda = `❌ Inviável`; corStatus = "#dc3545"; infoEstoque = `Descarte de ${sobraRefileLargura}mm`;
        arrayJumbosDisponiveis.forEach(tamanho => {
          if (tamanho === largJumbo) return; 
          const bobs = Math.floor(tamanho / largOS);
          if (bobs > 0) {
            const sobra = tamanho - (bobs * largOS);
            let classificacao = sobra === 0 ? '⭐ Zero Perda' : (sobra <= 15 ? '✅ Ideal' : (sobra >= 70 ? '⚠️ Standby' : '❌ Inviável'));
            jumbosIdeaisRecomendados.push({ tamanho, sobra, classificacao, bobs, areaUtilSug: (bobs * parseFloat(areaUnitaria)).toFixed(2), areaPerdaSug: (((tamanho / 1000) * metInicialJumbo) - (bobs * parseFloat(areaUnitaria))).toFixed(2) });
          }
        });
        jumbosIdeaisRecomendados.sort((a, b) => a.sobra - b.sobra);
      }
      if (metragemPendenteOS > 0) {
        arrayJumbosDisponiveis.forEach(tamanho => {
          const bobsSugestao = Math.floor(tamanho / largOS);
          if (bobsSugestao > 0) {
            const sobra = tamanho - (bobsSugestao * largOS);
            const gerado = bobsSugestao * metInicialJumbo;
            const jNecessarios = Math.ceil(metragemPendenteOS / gerado);
            let tipo = sobra === 0 ? '⭐ Zero Perda' : (sobra <= 15 ? '✅ Ideal' : (sobra >= 70 ? '⚠️ Standby' : '❌ Inviável'));
            sugestoesProximoJumbo.push({ tamanhoJumbo: tamanho, jumbosNecessarios: jNecessarios, entregaTotal: jNecessarios * gerado, sobra, tipo, bobsPorJumbo: bobsSugestao, areaUtilSug: (bobsSugestao * parseFloat(areaUnitaria)).toFixed(2), areaPerdaSug: (((tamanho / 1000) * metInicialJumbo) - (bobsSugestao * parseFloat(areaUnitaria))).toFixed(2) });
          }
        });
      }
    }
    return { bobinasPorCorte, producaoTotalUtil, metragemPendenteOS, sobraRefileLargura, areaTotalJumbo, areaUnitaria, areaUtilTotal, areaPerdaRefile, statusPerda, corStatus, infoEstoque, jumbosIdeaisRecomendados, sugestoesProximoJumbo, combinacoesRecomendadas, larguraJumbo: largJumbo, qtdBobinasReq: qtdBobinasReq };
  };

  const gerarIdUnico = () => Math.random().toString(36).substring(2, 15) + Date.now().toString(36);

  const handleCalcularConjugacao = (e) => {
    e.preventDefault();
    if (isModoTubete && modoAtual === 'producao') {
      const tamanhoCorte = parseFloat(tamanhoCorteTubete); const metOS = parseFloat(metragemOSTubete); const pistas = parseInt(pistasTubete, 10); const metPorRolo = parseFloat(metrosPorRoloTubete); const compBarra = parseFloat(comprimentoBarraTubete);
      if (!tamanhoCorte || !metOS || !pistas || !metPorRolo || !compBarra) { setAlerta({ mensagem: "⚠️ Preencha todos os campos do tubete." }); return; }
      const rolosPorPista = Math.ceil(metOS / metPorRolo); const totalTubetesCortados = rolosPorPista * pistas; const tubetesPorBarra = Math.floor(compBarra / tamanhoCorte);
      if (tubetesPorBarra < 1) { setAlerta({ mensagem: "❌ O corte solicitado é maior que a barra inteira." }); return; }
      const novoCorteTubete = { id: gerarIdUnico(), modo: modoAtual, tipoRegistro: 'corte_tubete', data: dataAtual, hora: horaAtual, numeroOS: isEstoque ? 'ESTOQUE' : numeroOS, operador, material, tamanhoCorte, metOS, pistas, metPorRolo, compBarra, totalTubetesCortados, tubetesPorBarra, barrasNecessarias: Math.ceil(totalTubetesCortados / tubetesPorBarra), perdaPorBarra: compBarra - (tubetesPorBarra * tamanhoCorte), statusOperacao: 'Aguardando', motivoPausa: '', dataEntrega: null };
      setFila([...fila, novoCorteTubete]); setHoraAtual(new Date().toTimeString().slice(0, 5)); setIsEstoque(false); setNumeroOS(''); setTamanhoCorteTubete(''); setMetragemOSTubete('');
      return;
    }

    const largOS = parseFloat(larguraOS); const metInicialJumbo = parseFloat(metragemInicialJumbo);
    if (isNaN(largOS) || largOS <= 0) return;
    
    const metTotalOS = modoAtual === 'producao' ? parseFloat(metragemTotalOS) : 0; 
    const qtdBobinasReq = parseInt(quantidadeBobinas, 10) || 0;
    const largJumbo = modoAtual === 'compras' ? 1500 : parseFloat(larguraJumbo); 
    const jumbosParaCalculo = modoAtual === 'compras' ? [1500] : listaJumbos;
    
    // Gera as métricas baseadas apenas na Largura Principal (para gerar as sugestões padrão)
    const metricas = calcularMetricasDoCorte(largOS, metTotalOS, largJumbo, metInicialJumbo, jumbosParaCalculo, modoAtual, qtdBobinasReq);
    if (metricas.erro) { setAlerta({ mensagem: `Erro: ${metricas.erro}` }); return; }

    // Verifica se o operador informou quantidades manuais ou larguras adicionais (Cortes 2 e 3)
    let l2 = parseFloat(larguraOS2) || 0;
    let q2 = parseInt(qtdEixo2, 10) || 0;
    let l3 = parseFloat(larguraOS3) || 0;
    let q3 = parseInt(qtdEixo3, 10) || 0;
    let q1 = parseInt(qtdEixo1, 10);

    let conjugacaoManual = null;

    if (!isNaN(q1) || (l2 > 0 && q2 > 0) || (l3 > 0 && q3 > 0)) {
        if (isNaN(q1)) {
            // Se o operador não digitou a Qtd 1, o sistema calcula o que couber com base no espaço que restou
            q1 = Math.floor((largJumbo - (l2 * q2) - (l3 * q3)) / largOS);
            if (q1 < 0) q1 = 0;
        }

        let totalSomaSetup = (largOS * q1) + (l2 * q2) + (l3 * q3);
        if (totalSomaSetup > largJumbo) {
            setAlerta({ mensagem: `❌ O setup manual somado (${totalSomaSetup}mm) ultrapassa a largura total do Jumbo (${largJumbo}mm). Verifique as quantidades.` });
            return;
        }

        let perdaManual = largJumbo - totalSomaSetup;
        let secundariosManuais = [];
        if (l2 > 0 && q2 > 0) secundariosManuais.push({ larg: l2, qtd: q2 });
        if (l3 > 0 && q3 > 0) secundariosManuais.push({ larg: l3, qtd: q3 });

        conjugacaoManual = {
            bobsPrincipal: q1,
            secundarios: secundariosManuais,
            perda: perdaManual
        };
    }

    const novaConjugacao = { 
        id: gerarIdUnico(), modo: modoAtual, data: dataAtual, hora: horaAtual, tipoRegistro: 'padrao', 
        numeroOS: isEstoque ? 'ESTOQUE' : numeroOS, operador, material, larguraOS: largOS, metTotalOS, metInicialJumbo, 
        ...metricas, 
        sugestaoEscolhida: null, 
        conjugacaoEscolhida: conjugacaoManual, // Se houver montagem manual, ela já assume como a conjugação escolhida automaticamente
        statusOperacao: modoAtual === 'compras' ? 'Aguardando Compra' : 'Aguardando', 
        motivoPausa: '', dataEntrega: null 
    };

    // Ajusta as métricas totais se o setup manual já entrou como escolhido
    if (conjugacaoManual && modoAtual === 'producao') {
        const novaProdTotalUtil = conjugacaoManual.bobsPrincipal * metInicialJumbo;
        let novaPendencia = metTotalOS - novaProdTotalUtil;
        if (novaPendencia < 0) novaPendencia = 0;

        let novasSugestoes = [];
        if (novaPendencia > 0) {
            listaJumbos.forEach(tamanho => {
                const bobsSugestao = Math.floor(tamanho / largOS);
                if (bobsSugestao > 0) {
                    const sobra = tamanho - (bobsSugestao * largOS);
                    const gerado = bobsSugestao * metInicialJumbo;
                    const jNecessarios = Math.ceil(novaPendencia / gerado);
                    let tipo = sobra === 0 ? '⭐ Zero Perda' : (sobra <= 15 ? '✅ Ideal' : (sobra >= 70 ? '⚠️ Standby' : '❌ Inviável'));
                    novasSugestoes.push({ tamanhoJumbo: tamanho, jumbosNecessarios: jNecessarios, entregaTotal: jNecessarios * gerado, sobra, tipo, bobsPorJumbo: bobsSugestao, areaUtilSug: (bobsSugestao * parseFloat(metricas.areaUnitaria)).toFixed(2), areaPerdaSug: (((tamanho / 1000) * metInicialJumbo) - (bobsSugestao * parseFloat(metricas.areaUnitaria))).toFixed(2) });
                }
            });
        }
        novaConjugacao.producaoTotalUtil = novaProdTotalUtil;
        novaConjugacao.metragemPendenteOS = novaPendencia;
        novaConjugacao.sugestoesProximoJumbo = novasSugestoes;
    }

    setFila([...fila, novaConjugacao]); 
    setHoraAtual(new Date().toTimeString().slice(0, 5)); 
    setIsEstoque(false); 
    setNumeroOS('');
    
    // Limpa o form manual
    setLarguraOS(''); setQtdEixo1('');
    setLarguraOS2(''); setQtdEixo2('');
    setLarguraOS3(''); setQtdEixo3('');
    setMetragemTotalOS(''); setQuantidadeBobinas('');
  };

  const aplicarCorrecaoSetup = (idItem, novaLarguraJumbo) => {
    setFila(fila.map(item => item.id === idItem ? { ...item, ...calcularMetricasDoCorte(item.larguraOS, item.metTotalOS, novaLarguraJumbo, item.metInicialJumbo, item.modo === 'compras' ? [1500] : listaJumbos, item.modo, item.qtdBobinasReq), sugestaoEscolhida: null, conjugacaoEscolhida: null } : item));
    setModalSugestoes(null);
  };
  
  const aplicarConjugacao = (idItem, opcao) => { 
    setFila(fila.map(item => {
        if (item.id === idItem) {
            let novosAtributos = { conjugacaoEscolhida: opcao };

            if (item.modo === 'producao') {
                const novaProdTotalUtil = opcao.bobsPrincipal * item.metInicialJumbo;
                let novaPendencia = item.metTotalOS - novaProdTotalUtil;
                if (novaPendencia < 0) novaPendencia = 0;

                let novasSugestoes = [];
                if (novaPendencia > 0) {
                    listaJumbos.forEach(tamanho => {
                        const bobsSugestao = Math.floor(tamanho / item.larguraOS);
                        if (bobsSugestao > 0) {
                            const sobra = tamanho - (bobsSugestao * item.larguraOS);
                            const gerado = bobsSugestao * item.metInicialJumbo;
                            const jNecessarios = Math.ceil(novaPendencia / gerado);
                            let tipo = sobra === 0 ? '⭐ Zero Perda' : (sobra <= 15 ? '✅ Ideal' : (sobra >= 70 ? '⚠️ Standby' : '❌ Inviável'));
                            novasSugestoes.push({ tamanhoJumbo: tamanho, jumbosNecessarios: jNecessarios, entregaTotal: jNecessarios * gerado, sobra, tipo, bobsPorJumbo: bobsSugestao, areaUtilSug: (bobsSugestao * parseFloat(item.areaUnitaria)).toFixed(2), areaPerdaSug: (((tamanho / 1000) * item.metInicialJumbo) - (bobsSugestao * parseFloat(item.areaUnitaria))).toFixed(2) });
                        }
                    });
                }
                novosAtributos.producaoTotalUtil = novaProdTotalUtil;
                novosAtributos.metragemPendenteOS = novaPendencia;
                novosAtributos.sugestoesProximoJumbo = novasSugestoes;
                novosAtributos.sugestaoEscolhida = null; 
            }
            return { ...item, ...novosAtributos };
        }
        return item;
    }));
    setModalSugestoes(null); 
  };

  const selecionarSugestao = (idItem, idx) => { setFila(fila.map(item => item.id === idItem ? { ...item, sugestaoEscolhida: idx } : item)); setModalSugestoes(null); };
  
  const moverCorte = (index, direcao) => {
    const novaFila = [...fila]; const fFiltrada = fila.filter(i => i.modo === modoAtual); if (!fFiltrada[index]) return;
    const idxGlobal = novaFila.findIndex(i => i.id === fFiltrada[index].id);
    if (direcao === 'up' && index > 0) { const idxAnt = novaFila.findIndex(i => i.id === fFiltrada[index - 1].id); [novaFila[idxAnt], novaFila[idxGlobal]] = [novaFila[idxGlobal], novaFila[idxAnt]]; } 
    else if (direcao === 'down' && index < fFiltrada.length - 1) { const idxProx = novaFila.findIndex(i => i.id === fFiltrada[index + 1].id); [novaFila[idxProx], novaFila[idxGlobal]] = [novaFila[idxGlobal], novaFila[idxProx]]; }
    setFila(novaFila);
  };

  const alterarStatusCorte = (id, novoStatus, motivo = '', dtEntrega = null) => { setFila(fila.map(item => item.id === id ? { ...item, statusOperacao: novoStatus, motivoPausa: motivo, dataEntrega: dtEntrega || item.dataEntrega } : item)); };

  const iniciarAcaoComValidacao = (item) => {
    if (item.modo === 'producao' && item.tipoRegistro !== 'corte_tubete') {
      if (item.statusPerda === '❌ Inviável' && !item.conjugacaoEscolhida) { setAlerta({ mensagem: '⚠️ CORTE BLOQUEADO: O setup gera um descarte fora da meta.' }); return; }
      if (item.metragemPendenteOS > 0 && item.sugestaoEscolhida === null) { setAlerta({ mensagem: `⚠️ OBRIGATÓRIO: Selecione uma opção de "Jumbos Extras" para fechar a totalidade da OS.` }); return; }
    }
    alterarStatusCorte(item.id, item.modo === 'compras' ? 'Pedido Feito' : 'Em Andamento');
  };

  const removerCorte = (id) => setAlerta({ mensagem: "Excluir da fila?", isConfirm: true, onConfirm: () => setFila(fila.filter(item => item.id !== id)) });
  const limparHistorico = () => setAlerta({ mensagem: `Isso apagará a fila atual de ${modoAtual}. Prosseguir?`, isConfirm: true, onConfirm: () => setFila(fila.filter(item => item.modo !== modoAtual)) });

  // --- RENDERIZADORES DE UI ---
  const renderAlerta = () => {
    if (!alerta) return null;
    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 99999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ backgroundColor: '#1e1e1e', padding: '25px', borderRadius: '8px', border: `1px solid ${alerta.isConfirm ? '#ffc107' : '#0056b3'}`, maxWidth: '400px', width: '90%', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                <p style={{ color: '#fff', fontSize: '15px', lineHeight: '1.5', marginBottom: '25px' }}>{alerta.mensagem}</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
                    {alerta.isConfirm && <button onClick={() => setAlerta(null)} style={{ padding: '10px 20px', background: '#444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>}
                    <button onClick={() => { if (alerta.onConfirm) alerta.onConfirm(); setAlerta(null); }} style={{ padding: '10px 20px', background: '#0056b3', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>OK</button>
                </div>
            </div>
        </div>
    );
  };

  const renderPrompt = () => {
    if (!promptAberto) return null;
    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 99999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ backgroundColor: '#1e1e1e', padding: '25px', borderRadius: '8px', border: '1px solid #28a745', maxWidth: '400px', width: '90%', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                <p style={{ color: '#fff', fontSize: '15px', marginBottom: '15px', fontWeight: 'bold' }}>{promptAberto.mensagem}</p>
                <input type={promptAberto.tipo === 'jumbo' ? 'number' : 'text'} autoFocus value={promptValor} onChange={(e) => setPromptValor(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2d2d2d', color: '#fff', marginBottom: '20px', boxSizing: 'border-box' }} />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                    <button onClick={() => { setPromptAberto(null); if (promptAberto.tipo === 'material') setMaterial(listaMateriais[0] || ''); else setLarguraJumbo(listaJumbos[0] || ''); }} style={{ padding: '10px 20px', background: '#444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                    <button onClick={() => {
                        const val = promptValor.trim();
                        if (val) {
                            if (promptAberto.tipo === 'material') { if (!listaMateriais.includes(val)) setListaMateriais([...listaMateriais, val]); setMaterial(val); } 
                            else { const num = Number(val); if (!isNaN(num) && num > 0) { if (!listaJumbos.includes(num)) setListaJumbos([...listaJumbos, num].sort((a, b) => a - b)); setLarguraJumbo(num); } else setLarguraJumbo(listaJumbos[0] || ''); }
                        } else { if (promptAberto.tipo === 'material') setMaterial(listaMateriais[0] || ''); else setLarguraJumbo(listaJumbos[0] || ''); }
                        setPromptAberto(null);
                    }} style={{ padding: '10px 20px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Adicionar</button>
                </div>
            </div>
        </div>
    );
  };

  const renderPromptRecebimento = () => {
    if (!itemParaReceber) return null;
    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 99999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ backgroundColor: '#1e1e1e', padding: '25px', borderRadius: '8px', border: '1px solid #0056b3', maxWidth: '400px', width: '90%', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                <p style={{ color: '#fff', fontSize: '15px', marginBottom: '15px', fontWeight: 'bold' }}>Data de Entrega do Material:</p>
                <input type="date" value={dataEntregaInput} onChange={(e) => setDataEntregaInput(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2d2d2d', color: '#fff', marginBottom: '20px', boxSizing: 'border-box' }} />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                    <button onClick={() => setItemParaReceber(null)} style={{ padding: '10px 20px', background: '#444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                    <button onClick={() => { alterarStatusCorte(itemParaReceber, 'Concluído', '', dataEntregaInput); setItemParaReceber(null); }} style={{ padding: '10px 20px', background: '#0056b3', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Confirmar</button>
                </div>
            </div>
        </div>
    );
  };

  const renderModalFiltroData = () => {
    if (!modalFiltroData) return null;
    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 10500, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ backgroundColor: '#1e1e1e', padding: '25px', borderRadius: '8px', border: '1px solid #4da6ff', maxWidth: '400px', width: '90%', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                <h3 style={{ color: '#4da6ff', margin: '0 0 15px 0' }}>📅 Exportar Período Específico</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}><label style={{ fontSize: '13px', color: '#bbb', marginBottom: '5px' }}>Data Inicial:</label><input type="date" value={dataInicioFiltro} onChange={(e) => setDataInicioFiltro(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2d2d2d', color: '#fff' }} /></div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}><label style={{ fontSize: '13px', color: '#bbb', marginBottom: '5px' }}>Data Final:</label><input type="date" value={dataFimFiltro} onChange={(e) => setDataFimFiltro(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2d2d2d', color: '#fff' }} /></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button onClick={() => setModalFiltroData(false)} style={{ padding: '10px 15px', background: '#444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cancelar</button>
                    <button onClick={() => { exportarPeriodoPersonalizado(); setModalFiltroData(false); }} style={{ padding: '10px 15px', background: '#4da6ff', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>🖨️ Gerar PDF</button>
                </div>
            </div>
        </div>
    );
  };

  const renderModalEstoque = () => {
    if (!modalEstoqueAberto) return null;
    const estoqueFiltrado = estoqueFabrica.filter(item => item.desc.toLowerCase().includes(buscaEstoque.toLowerCase()) || item.cod.includes(buscaEstoque));
    return (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 10500, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ backgroundColor: '#1e1e1e', padding: '20px', borderRadius: '8px', border: '1px solid #9c27b0', width: '90%', maxWidth: '800px', height: '80vh', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h3 style={{ margin: 0, color: '#9c27b0', display: 'flex', alignItems: 'center', gap: '10px' }}>📦 Estoque Físico Geral</h3>
                  <button onClick={() => setModalEstoqueAberto(false)} style={{ background: 'transparent', color: '#dc3545', border: '1px solid #dc3545', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>X Fechar</button>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                    <input type="text" placeholder="🔍 Pesquisar material..." value={buscaEstoque} onChange={(e) => setBuscaEstoque(e.target.value)} style={{ padding: '12px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2d2d2d', color: '#fff', flex: 1, fontSize: '15px' }} />
                    <button onClick={triggerImportarZenite} style={{ padding: '12px 20px', backgroundColor: '#4a148c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>📥 Importar Zênite (.TXT/.PDF)</button>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', borderRadius: '6px', border: '1px solid #333' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                    <thead style={{ backgroundColor: '#9c27b0', color: '#fff', position: 'sticky', top: 0 }}>
                      <tr><th style={{ padding: '10px' }}>Cód.</th><th style={{ padding: '10px' }}>Descrição do Material</th><th style={{ padding: '10px', textAlign: 'right' }}>Em Estoque</th><th style={{ padding: '10px', textAlign: 'center' }}>Ação</th></tr>
                    </thead>
                    <tbody>
                      {estoqueFiltrado.length > 0 ? estoqueFiltrado.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #333', backgroundColor: idx % 2 === 0 ? '#222' : '#2a2a2a', color: '#ccc' }}>
                          <td style={{ padding: '10px' }}>{item.cod}</td><td style={{ padding: '10px', fontWeight: 'bold', color: '#fff' }}>{item.desc}</td><td style={{ padding: '10px', textAlign: 'right', color: item.qtd > 0 ? '#28a745' : '#dc3545' }}>{item.qtd.toLocaleString('pt-BR')} {item.un}</td>
                          <td style={{ padding: '10px', textAlign: 'center' }}><button onClick={() => puxarDoEstoque(item)} style={{ background: '#9c27b0', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>📥 Usar</button></td>
                        </tr>
                      )) : <tr><td colSpan="4" style={{ padding: '20px', textAlign: 'center' }}>Nenhum material encontrado no banco geral.</td></tr>}
                    </tbody>
                  </table>
                </div>
            </div>
        </div>
    );
  };

  const renderModalEstoqueAuditoria = () => {
    if (!modalAuditoriaAberto) return null;

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 10500, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ backgroundColor: '#1e1e1e', padding: '25px', borderRadius: '8px', border: '1px solid #0056b3', width: '95%', maxWidth: '1400px', height: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
            <div>
              <h2 style={{ margin: 0, color: '#4da6ff', display: 'flex', alignItems: 'center', gap: '10px' }}>📦 Auditoria Zênite e Balanço Diário</h2>
              <span style={{color: '#aaa', fontSize: '13px'}}>Faça o upload dos relatórios do Zênite para cruzar automaticamente com as O.S e pedidos do Revoo.</span>
              
              <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#2d2d2d', borderRadius: '8px', border: '1px dashed #4da6ff', display: 'flex', alignItems: 'center', gap: '15px' }}>
                <label style={{ cursor: 'pointer', backgroundColor: '#0056b3', color: '#fff', padding: '10px 20px', borderRadius: '4px', fontWeight: 'bold' }}>
                  📄 Importar Relatório PDF (Zênite)
                  <input type="file" accept=".pdf" onChange={handleUploadZenitePDF} style={{ display: 'none' }} />
                </label>
                <span style={{ color: statusImportacao.includes('✅') ? '#28a745' : (statusImportacao.includes('❌') ? '#dc3545' : '#ffc107'), fontWeight: 'bold' }}>
                  {statusImportacao || "Aguardando importação EST01, EST02 ou ESTMOV01..."}
                </span>
              </div>
            </div>
            
            <button onClick={() => setModalAuditoriaAberto(false)} style={{ background: '#333', color: '#fff', border: '1px solid #555', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>X Fechar Painel</button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', borderRadius: '6px', border: '1px solid #333' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead style={{ backgroundColor: '#0056b3', color: '#fff', position: 'sticky', top: 0 }}>
                <tr>
                  <th style={{ padding: '12px' }}>Material</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Físico Zênite (m)</th>
                  <th style={{ padding: '12px', textAlign: 'center', color: '#ffc107' }}>(-) Empenho (Revoo+Zênite)</th>
                  <th style={{ padding: '12px', textAlign: 'center', color: '#28a745' }}>(+) A Caminho (Revoo)</th>
                  <th style={{ padding: '12px', textAlign: 'center', borderLeft: '2px solid #555' }}>Saldo Real Calculado</th>
                  <th style={{ padding: '12px', textAlign: 'center', backgroundColor: '#333' }}>Auditoria Física Diária</th>
                  <th style={{ padding: '12px', textAlign: 'center' }}>Acurácia do Inventário</th>
                </tr>
              </thead>
              <tbody>
                {bancoDeDadosZenite.map((itemDb, idx) => {
                  let empenhoLinearRevoo = 0;
                  fila.filter(f => f.modo === 'producao' && f.material === itemDb.material && f.statusOperacao !== 'Concluído').forEach(os => {
                    empenhoLinearRevoo += (os.bobinasPorCorte * os.metInicialJumbo);
                    if(os.sugestaoEscolhida !== null && os.sugestoesProximoJumbo && os.sugestoesProximoJumbo[os.sugestaoEscolhida]) {
                      empenhoLinearRevoo += (os.sugestoesProximoJumbo[os.sugestaoEscolhida].jumbosNecessarios * os.metInicialJumbo);
                    }
                  });

                  const empenhoTotal = empenhoLinearRevoo + (itemDb.empenhoZenite || 0);

                  let aCaminhoLinear = 0;
                  fila.filter(f => f.modo === 'compras' && f.material === itemDb.material && f.statusOperacao !== 'Concluído').forEach(pedido => {
                    const bobsP = pedido.conjugacaoEscolhida ? pedido.conjugacaoEscolhida.bobsPrincipal : pedido.bobinasPorCorte;
                    const jumbosReq = Math.ceil(pedido.qtdBobinasReq / bobsP);
                    aCaminhoLinear += (jumbosReq * pedido.metInicialJumbo);
                  });

                  const saldoReal = itemDb.fisicoZenite - empenhoTotal + aCaminhoLinear;
                  const alertaPedir = saldoReal <= itemDb.pontoDePedir;

                  const valorAuditoria = auditorias[itemDb.material];
                  let statusAuditoria = <span style={{color: '#888'}}>Aguardando</span>;
                  
                  if (valorAuditoria !== undefined && valorAuditoria !== '') {
                    const diff = Number(valorAuditoria) - itemDb.fisicoZenite;
                    if (diff === 0) statusAuditoria = <span style={{color: '#28a745', fontWeight: 'bold'}}>✅ Bateu 100%</span>;
                    else if (diff > 0) statusAuditoria = <span style={{color: '#4da6ff', fontWeight: 'bold'}}>Sobrando +{diff}m</span>;
                    else statusAuditoria = <span style={{color: '#ff6b6b', fontWeight: 'bold'}}>Quebra de {diff}m</span>;
                  }

                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid #333', backgroundColor: idx % 2 === 0 ? '#222' : '#2a2a2a', color: '#ccc' }}>
                      <td style={{ padding: '12px', fontWeight: 'bold', color: '#fff' }}>{itemDb.material}</td>
                      <td style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold' }}>{itemDb.fisicoZenite.toLocaleString('pt-BR')}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: empenhoTotal > 0 ? '#ffc107' : '#555' }}>
                        {empenhoTotal > 0 ? `-${empenhoTotal.toLocaleString('pt-BR')}` : '-'}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: aCaminhoLinear > 0 ? '#28a745' : '#555' }}>
                        {aCaminhoLinear > 0 ? `+${aCaminhoLinear.toLocaleString('pt-BR')}` : '-'}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', borderLeft: '2px solid #555' }}>
                        <span style={{ fontSize: '16px', fontWeight: 'bold', color: alertaPedir ? '#ff6b6b' : '#fff' }}>
                          {saldoReal.toLocaleString('pt-BR')}
                        </span>
                        {alertaPedir && <div style={{fontSize: '11px', color: '#ffc107', marginTop: '4px'}}>⚠️ Ponto de Pedir Atingido ({itemDb.pontoDePedir}m)</div>}
                      </td>
                      <td style={{ padding: '8px', textAlign: 'center', backgroundColor: '#2d2d2d' }}>
                        <input 
                          type="number" placeholder="Ex: 15000" value={auditorias[itemDb.material] || ''} 
                          onChange={(e) => handleMudancaAuditoria(itemDb.material, e.target.value)} 
                          style={{ padding: '8px', width: '100px', textAlign: 'center', borderRadius: '4px', border: '1px solid #0056b3', backgroundColor: '#1e1e1e', color: '#fff', fontWeight: 'bold' }} 
                        />
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>{statusAuditoria}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderizarMenuGestao = () => (
    <div style={{ position: 'absolute', top: '50px', left: '0px', backgroundColor: '#1e1e1e', border: '1px solid #0056b3', borderRadius: '8px', zIndex: 9999, minWidth: '240px', boxShadow: '0 8px 24px rgba(0,0,0,0.8)' }}>
        <p style={{ color: '#4da6ff', fontSize: '11px', margin: '15px 15px 10px 15px', fontWeight: 'bold' }}>EXPORTAR DADOS ({modoAtual.toUpperCase()})</p>
        <button onClick={() => exportarPeriodo('dia')} style={{ display: 'block', width: '100%', padding: '12px 15px', textAlign: 'left', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid #444' }}>📅 Hoje (PDF Restáuravel)</button>
        <button onClick={() => exportarPeriodo('semana')} style={{ display: 'block', width: '100%', padding: '12px 15px', textAlign: 'left', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid #444' }}>📅 Últimos 7 Dias (PDF Restáuravel)</button>
        <button onClick={() => { setMenuGestaoAberto(false); setModalFiltroData(true); }} style={{ display: 'block', width: '100%', padding: '12px 15px', textAlign: 'left', background: 'transparent', border: 'none', color: '#4da6ff', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid #444', fontWeight: 'bold' }}>🗓️ Escolher Período (PDF)...</button>
        <button onClick={exportarFilaParaTXT} style={{ display: 'block', width: '100%', padding: '12px 15px', textAlign: 'left', background: 'transparent', border: 'none', color: '#28a745', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid #444' }}>📄 Fila Atual (.TXT Restáuravel)</button>
        <button onClick={() => { setMenuGestaoAberto(false); exportarCSV(); }} style={{ display: 'block', width: '100%', padding: '12px 15px', textAlign: 'left', background: 'transparent', border: 'none', color: '#ff9800', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid #444' }}>📊 Salvar em CSV (Excel)</button>

        <p style={{ color: '#ffc107', fontSize: '11px', margin: '15px 15px 10px 15px', fontWeight: 'bold' }}>GESTÃO & SEGURANÇA</p>
        <button onClick={exportarBackup} style={{ display: 'block', width: '100%', padding: '12px 15px', textAlign: 'left', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid #444' }}>💾 Backup Total Local (.JSON)</button>
        <button onClick={triggerImportarBackup} style={{ display: 'block', width: '100%', padding: '12px 15px', textAlign: 'left', background: 'transparent', border: 'none', color: '#ffc107', cursor: 'pointer', fontSize: '13px' }}>📂 Importar Dados (.JSON, .TXT, .PDF)</button>
    </div>
  );

  const renderizarModalSugestoes = () => {
    if (!modalSugestoes) return null;
    const item = fila.find(i => i.id === modalSugestoes.id);
    if (!item) return null;

    const tipo = modalSugestoes.tipo;
    let titulo = ''; let subtitulo = null; let corPrincipal = '#0056b3'; let renderConteudo = null;

    if (tipo === 'conjugacao') {
        titulo = item.modo === 'compras' ? '🔍 Otimização (Compras)' : `🔍 Otimização de Refile (Produção)`; 
        corPrincipal = '#28a745';
        
        const rendimentoAtual = item.conjugacaoEscolhida ? item.conjugacaoEscolhida.bobsPrincipal : item.bobinasPorCorte;
        
        subtitulo = (
            <>
                {item.modo === 'compras' ? 'Pedido base:' : 'Rendimento atual por Jumbo (Setup Principal):'} <strong style={{color: '#fff'}}>{item.modo === 'compras' ? item.qtdBobinasReq : rendimentoAtual} bobs de {item.larguraOS}mm</strong>.<br/>
                Selecione uma combinação para otimizar e zerar sua perda:
            </>
        );
        
        renderConteudo = item.combinacoesRecomendadas && item.combinacoesRecomendadas.length > 0 ? item.combinacoesRecomendadas.map((opcao, i) => {
            const perdaBoa = opcao.perda <= 15; 
            
            let jumbosNecessarios = 1;
            let infoExtra = null;

            if (item.modo === 'compras') {
                jumbosNecessarios = Math.ceil(item.qtdBobinasReq / opcao.bobsPrincipal);
                const totalPrinc = jumbosNecessarios * opcao.bobsPrincipal;
                const areaPrincipalModalM2 = ((item.larguraOS / 1000) * item.metInicialJumbo * totalPrinc).toFixed(2);

                infoExtra = (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #444', fontSize: '13px', color: '#bbb' }}>
                        <div style={{ marginBottom: '4px' }}>📦 Exigirá a compra de: <strong style={{color: '#fff'}}>{jumbosNecessarios} Jumbo(s)</strong></div>
                        <div>📊 Entregas Físicas Geradas no Total:</div>
                        <div style={{ color: '#28a745', fontWeight: 'bold' }}>{totalPrinc}x {item.larguraOS}mm ({areaPrincipalModalM2}m² - Principal)</div>
                        {opcao.secundarios.map((sec, idx) => {
                            const totalSec = sec.qtd * jumbosNecessarios;
                            const areaSecModalM2 = ((sec.larg / 1000) * item.metInicialJumbo * totalSec).toFixed(2);
                            return <div key={idx} style={{ color: '#4da6ff', fontWeight: 'bold' }}>+ {totalSec}x {sec.larg}mm ({areaSecModalM2}m² - Secundárias)</div>
                        })}
                    </div>
                );
            } else {
                const prodPorJumbo = opcao.bobsPrincipal * item.metInicialJumbo;
                jumbosNecessarios = Math.ceil(item.metTotalOS / prodPorJumbo);
                const prodTotalPrinc = jumbosNecessarios * prodPorJumbo;
                const areaPrincProdModal = ((item.larguraOS / 1000) * item.metInicialJumbo * (jumbosNecessarios * opcao.bobsPrincipal)).toFixed(2);

                infoExtra = (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #444', fontSize: '13px', color: '#bbb' }}>
                        <div style={{ marginBottom: '4px' }}>⚙️ Para concluir a O.S ({item.metTotalOS}m), precisará processar: <strong style={{color: '#fff'}}>{jumbosNecessarios} Jumbo(s)</strong></div>
                        <div>📊 Impacto Físico Total (Saindo da Máquina):</div>
                        <div style={{ color: '#28a745', fontWeight: 'bold' }}>{jumbosNecessarios * opcao.bobsPrincipal} bobs de {item.larguraOS}mm ({prodTotalPrinc}m / {areaPrincProdModal}m²)</div>
                        {opcao.secundarios.map((sec, idx) => {
                            const bobsSecProd = sec.qtd * jumbosNecessarios;
                            const areaSecProdModal = ((sec.larg / 1000) * item.metInicialJumbo * bobsSecProd).toFixed(2);
                            return <div key={idx} style={{ color: '#4da6ff', fontWeight: 'bold' }}>+ {bobsSecProd} bobs de {sec.larg}mm ({areaSecProdModal}m² extras pro estoque)</div>
                        })}
                    </div>
                );
            }

            return (
              <button key={i} onClick={() => aplicarConjugacao(item.id, opcao)} style={{ textAlign: 'left', padding: '15px', backgroundColor: '#2d2d2d', border: `1px solid ${perdaBoa ? '#28a745' : '#ffc107'}`, borderRadius: '6px', cursor: 'pointer', transition: '0.2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '16px', color: '#fff', fontWeight: 'bold' }}>{opcao.bobsPrincipal}x {item.larguraOS}mm</span>
                    {opcao.secundarios.map((sec, idx) => <span key={idx} style={{fontSize: '14px', color: '#4da6ff', fontWeight: 'bold'}}>+ {sec.qtd}x {sec.larg}mm</span>)}
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 'bold', color: perdaBoa ? '#28a745' : '#ffc107', backgroundColor: '#1e1e1e', padding: '4px 8px', borderRadius: '4px' }}>Perda: {opcao.perda}mm</span>
                </div>
                {infoExtra}
              </button>
            );
        }) : <div style={{ color: '#ff6b6b', textAlign: 'center', padding: '20px' }}>Nenhuma conjugação viável encontrada.</div>;

    } else if (tipo === 'bloqueio') {
        titulo = '🚫 Sugestões para Correção'; corPrincipal = '#dc3545';
        subtitulo = <>O setup atual gera um descarte inválido. <br/>Substitua o jumbo atual no Setup Base:</>;
        renderConteudo = item.jumbosIdeaisRecomendados && item.jumbosIdeaisRecomendados.length > 0 ? item.jumbosIdeaisRecomendados.map((sug, i) => {
            const isIdeal = sug.sobra <= 15; const isStandby = sug.sobra >= 70; const borderColor = isIdeal ? '#28a745' : (isStandby ? '#ffc107' : '#444');
            return (
              <button key={i} onClick={() => aplicarCorrecaoSetup(item.id, sug.tamanho)} style={{ backgroundColor: '#2d2d2d', border: `1px solid ${borderColor}`, color: '#fff', padding: '15px', cursor: 'pointer', borderRadius: '6px', textAlign: 'left', transition: '0.2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><strong style={{ fontSize: '16px' }}>Aplicar Jumbo {sug.tamanho}mm</strong><span style={{ backgroundColor: '#1e1e1e', padding: '4px 8px', borderRadius: '4px', fontSize: '13px', color: borderColor }}>Sobra: {sug.sobra}mm</span></div>
                <div style={{ fontSize: '13px', color: '#bbb', marginTop: '6px' }}>Rendimento: <strong style={{ color: '#4da6ff' }}>{sug.bobs}x {item.larguraOS}mm</strong></div>
              </button>
            );
         }) : <div style={{ color: '#ff6b6b', textAlign: 'center', padding: '20px' }}>Nenhuma opção viável no estoque.</div>;

    } else if (tipo === 'extras') {
        titulo = '➕ Jumbos Extras (Fechar O.S)'; corPrincipal = '#4da6ff';
        subtitulo = (
            <>
                A O.S precisa de mais <strong style={{color: '#ff6b6b'}}>{item.metragemPendenteOS}m</strong> para ser concluída.<br/>
                Selecione qual Jumbo extra o operador deve puxar fisicamente do estoque:
            </>
        );
        renderConteudo = item.sugestoesProximoJumbo && item.sugestoesProximoJumbo.length > 0 ? item.sugestoesProximoJumbo.map((sugestao, idx) => {
            const isIdeal = sugestao.sobra <= 15; const isStandby = sugestao.sobra >= 70; const borderColor = isIdeal ? '#28a745' : (isStandby ? '#ffc107' : '#444'); const isSelecionado = item.sugestaoEscolhida === idx;
            return (
              <button key={idx} onClick={() => selecionarSugestao(item.id, idx)} style={{ backgroundColor: isSelecionado ? '#1a2b3c' : '#2d2d2d', border: `1px solid ${isSelecionado ? '#4da6ff' : borderColor}`, color: '#fff', padding: '15px', cursor: 'pointer', borderRadius: '6px', textAlign: 'left', transition: '0.2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><strong style={{ fontSize: '15px' }}>{isSelecionado && "✅ "} Puxar {sugestao.jumbosNecessarios}x Jumbo(s) de {sugestao.tamanhoJumbo}mm</strong><span style={{ backgroundColor: '#1e1e1e', padding: '4px 8px', borderRadius: '4px', fontSize: '13px', color: isSelecionado ? '#4da6ff' : borderColor }}>Sobra: {sugestao.sobra}mm</span></div>
                <div style={{ fontSize: '13px', color: '#bbb', marginTop: '6px' }}>Entrega gerada: <strong style={{ color: '#4da6ff' }}>{sugestao.jumbosNecessarios * sugestao.bobsPorJumbo} bobs</strong> (+{sugestao.entregaTotal}m)</div>
              </button>
            );
         }) : <div style={{ color: '#ff6b6b', textAlign: 'center', padding: '20px' }}>Sem opções viáveis no estoque para fechar a OS.</div>;
    }

    return (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 10500, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ backgroundColor: '#1e1e1e', padding: '25px', borderRadius: '8px', width: '90%', maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', border: `1px solid ${corPrincipal}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #444', paddingBottom: '15px', marginBottom: '15px' }}>
            <h3 style={{ margin: 0, color: corPrincipal }}>{titulo}</h3><button onClick={() => setModalSugestoes(null)} style={{ background: 'transparent', color: '#dc3545', border: '1px solid #dc3545', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>X</button>
          </div>
          <p style={{ color: '#bbb', fontSize: '13px', marginBottom: '15px' }}>{subtitulo}</p>
          <div style={{ overflowY: 'auto', flex: 1, paddingRight: '5px', display: 'flex', flexDirection: 'column', gap: '10px' }}>{renderConteudo}</div>
        </div>
      </div>
    );
  };

  const gerarPDF = (dadosParaExportar, tituloArquivo, dataSubtitulo) => {
    const doc = new jsPDF('landscape'); doc.setFontSize(16); doc.text(`Relatório de ${modoAtual === 'compras' ? 'Compras de Material' : 'Produção - Máquina Revoo'}`, 14, 15); doc.setFontSize(10); doc.text(dataSubtitulo || `Emissão: ${new Date().toLocaleDateString('pt-BR')}`, 14, 22);

    const dadosTabela = dadosParaExportar.map(item => {
      let statusTextoPDF = item.statusOperacao;
      if (item.statusOperacao === 'Pausado') statusTextoPDF = `Pausado: ${item.motivoPausa}`;
      if (item.statusOperacao === 'Concluído' && item.modo === 'compras' && item.dataEntrega) statusTextoPDF = `✅ Entregue em: ${item.dataEntrega.split('-').reverse().join('/')}`;

      if (item.tipoRegistro === 'corte_tubete') {
          return [item.data?.split('-').reverse().join('/') || '', item.hora || '', item.numeroOS || '', item.operador || '', item.material || '', `${item.tamanhoCorte}mm (Corte)`, `${item.barrasNecessarias}x (${item.compBarra}mm)`, `${item.tubetesPorBarra} / barra`, `Total: ${item.totalTubetesCortados} un`, `Perda: ${item.perdaPorBarra}mm/br`, statusTextoPDF || ''];
      }

      if (item.modo === 'compras') {
        const conf = item.conjugacaoEscolhida; const bobsPorJumbo = conf ? conf.bobsPrincipal : item.bobinasPorCorte; const jumbosReq = Math.ceil(item.qtdBobinasReq / bobsPorJumbo);
        let conjStr = `${bobsPorJumbo}x${item.larguraOS}`; if (conf && conf.secundarios) conf.secundarios.forEach(s => conjStr += `\n+ ${s.qtd}x${s.larg}`);
        let prodStr = `${jumbosReq * bobsPorJumbo} bobs (${item.larguraOS})`; if (conf && conf.secundarios) conf.secundarios.forEach(s => prodStr += `\n+ ${jumbosReq * s.qtd} bobs (${s.larg})`);
        return [item.data?.split('-').reverse().join('/') || '', item.hora || '', item.numeroOS || '', item.operador || '', item.material || '', `${item.qtdBobinasReq} bobs`, `${jumbosReq} un de 1500mm`, conjStr, prodStr, `Perda: ${conf ? conf.perda : item.sobraRefileLargura}mm`, statusTextoPDF || ''];
      } else {
        let areaTotalProc = parseFloat(item.areaTotalJumbo) || 0; let areaUtil = parseFloat(item.areaUtilTotal) || 0; let prodLinear = item.producaoTotalUtil || 0;
        let conf = item.conjugacaoEscolhida; let detBobs = `${conf ? conf.bobsPrincipal : item.bobinasPorCorte}x${item.larguraOS} (${item.metInicialJumbo}m)`;
        if (conf) { let utilComb = conf.bobsPrincipal * parseFloat(item.areaUnitaria); conf.secundarios.forEach(sec => { detBobs += `\n+ ${sec.qtd}x${sec.larg} (${item.metInicialJumbo}m)`; utilComb += (sec.qtd * (sec.larg / 1000) * item.metInicialJumbo); }); areaUtil = utilComb; }
        let descJumbos = `${item.larguraJumbo}mm (1x)`;
        if (item.sugestaoEscolhida !== null && item.sugestoesProximoJumbo && item.sugestoesProximoJumbo[item.sugestaoEscolhida]) {
          const sug = item.sugestoesProximoJumbo[item.sugestaoEscolhida];
          areaTotalProc += (sug.tamanhoJumbo / 1000) * item.metInicialJumbo * sug.jumbosNecessarios; areaUtil += (sug.bobsPorJumbo * parseFloat(item.areaUnitaria)) * sug.jumbosNecessarios; descJumbos += `\n+ ${sug.tamanhoJumbo}mm (${sug.jumbosNecessarios}x)`; prodLinear += sug.entregaTotal; detBobs += `\n\nExtra: + ${sug.jumbosNecessarios}x${Math.floor(sug.tamanhoJumbo / item.larguraOS)}x${item.larguraOS}`;
        }
        return [item.data?.split('-').reverse().join('/') || '', item.hora || '', item.numeroOS || '', item.operador || '', item.material || '', `${item.larguraOS}mm`, descJumbos, detBobs, `${prodLinear}m`, `Útil: ${areaUtil.toFixed(2)}m²\nTot: ${areaTotalProc.toFixed(2)}m²`, statusTextoPDF || ''];
      }
    });

    const cabecalho = modoAtual === 'compras' ? [['Data', 'Hora', 'Pedido', 'Comprador', 'Material', 'Qtd', 'Jumbos Nece.', 'Conjugação', 'Produção Total', 'Aproveitamento', 'Status']] : [['Data', 'Hora', 'O.S.', 'Operador', 'Material', 'Larg.', 'Jumbos Usados', 'Bobs/Corte', 'Prod. Linear', 'Área m²', 'Status']];
    autoTable(doc, { head: cabecalho, body: dadosTabela, startY: 30, theme: 'grid', styles: { fontSize: 8, cellPadding: 2, valign: 'middle' }, headStyles: { fillColor: modoAtual === 'compras' ? [40, 167, 69] : [0, 86, 179] }});
    
    const payload = btoa(encodeURIComponent(JSON.stringify(montarBackupData())));
    doc.setProperties({ title: tituloArquivo, keywords: `REVOO_PAYLOAD:${payload}` });

    doc.save(`${tituloArquivo}.pdf`);
  };

  const exportarFilaParaPDF = () => gerarPDF(filaAtiva, `Fila_${modoAtual}_${new Date().toISOString().split('T')[0]}`, `Fila de ${modoAtual.toUpperCase()} - Emissão: ${new Date().toLocaleDateString('pt-BR')}`);

  const exportarPeriodo = (periodo) => {
    const hoje = new Date(); let filtrados = historicoGeral.filter(i => i.modo === modoAtual); let subtitulo = '';
    if (periodo === 'dia') { filtrados = filtrados.filter(i => i.data === hoje.toISOString().split('T')[0]); subtitulo = `Produção Filtrada: Hoje (${hoje.toLocaleDateString('pt-BR')})`; } 
    else if (periodo === 'semana') { const sete = new Date(); sete.setDate(hoje.getDate() - 7); filtrados = filtrados.filter(i => new Date(i.data) >= sete); subtitulo = `Produção Filtrada: Últimos 7 Dias`; } 
    else if (periodo === 'mes') { const trinta = new Date(); trinta.setDate(hoje.getDate() - 30); filtrados = filtrados.filter(i => new Date(i.data) >= trinta); subtitulo = `Produção Filtrada: Últimos 30 Dias`; }
    if (filtrados.length === 0) { setAlerta({ mensagem: `Nenhum registro de ${modoAtual} encontrado neste período.` }); setMenuGestaoAberto(false); return; }
    gerarPDF(filtrados, `Historico_${modoAtual}_${periodo}`, subtitulo); setMenuGestaoAberto(false);
  };

  const exportarPeriodoPersonalizado = () => {
    if (!dataInicioFiltro || !dataFimFiltro) return;
    const dataIni = new Date(dataInicioFiltro); const dataFim = new Date(dataFimFiltro); dataIni.setHours(0,0,0,0); dataFim.setHours(23,59,59,999);
    if (dataIni > dataFim) { setAlerta({ mensagem: "A data inicial não pode ser maior que a final." }); return; }
    const filtrados = historicoGeral.filter(i => { if (i.modo !== modoAtual) return false; const dt = new Date(i.data); dt.setHours(12,0,0,0); return dt >= dataIni && dt <= dataFim; });
    if (filtrados.length === 0) { setAlerta({ mensagem: `Nenhum registro encontrado.` }); return; }
    gerarPDF(filtrados, `Historico_${modoAtual}_Custom`, `Período: ${dataInicioFiltro.split('-').reverse().join('/')} a ${dataFimFiltro.split('-').reverse().join('/')}`);
  };

  const exportarCSV = () => {
    if (filaAtiva.length === 0) { setAlerta({ mensagem: "Fila vazia." }); return; }
    let csv = "Data;Hora;OS;Operador;Material;Largura;Metragem;Status\n";
    filaAtiva.forEach(i => {
      csv += `${i.data};${i.hora};${i.numeroOS};${i.operador};${i.material};${i.larguraOS};${i.metTotalOS};${i.statusOperacao}\n`;
    });
    const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Revoo_Cortes_${dataAtual}.csv`;
    link.click();
  };

  return (
    <div className="container" style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '1500px', margin: '0 auto' }}>
      
      <input type="file" accept=".json,.txt,.pdf" ref={fileInputRef} style={{ display: 'none' }} onChange={processarImportacaoBackup} />
      <input type="file" accept=".txt,.tsv,.csv,.pdf" ref={importZeniteInputRef} style={{ display: 'none' }} onChange={processarImportacaoZenite} />

      {renderAlerta()} {renderPrompt()} {renderModalFiltroData()} {renderPromptRecebimento()} {renderModalEstoque()} {renderModalEstoqueAuditoria()}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ position: 'relative' }}>
            <button onClick={() => setMenuGestaoAberto(!menuGestaoAberto)} style={{ background: '#2a2a2a', border: '1px solid #555', color: '#fff', borderRadius: '4px', fontSize: '24px', cursor: 'pointer', padding: '0 12px', height: '40px' }} title="Menu de Gestão">&#8942;</button>
            {menuGestaoAberto && renderizarMenuGestao()}
          </div>
          <h1 style={{ color: '#f1f1f1', margin: 0 }}>Sistema Revoo - Controle</h1>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button onClick={() => setModalEstoqueAberto(true)} style={{ padding: '10px 20px', backgroundColor: '#9c27b0', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: '0.2s' }}>📦 Estoque Geral</button>
          <button onClick={() => setModalAuditoriaAberto(true)} style={{ padding: '10px 20px', backgroundColor: '#0056b3', color: '#fff', border: '1px solid #4da6ff', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>🔄 Auditoria Zênite</button>
          <div style={{ display: 'flex', gap: '5px', backgroundColor: '#2a2a2a', padding: '6px', borderRadius: '8px', border: '1px solid #444', marginLeft: '10px' }}>
            <button onClick={() => {setModoAtual('producao'); setMenuGestaoAberto(false);}} style={{ padding: '10px 20px', backgroundColor: modoAtual === 'producao' ? '#0056b3' : 'transparent', color: modoAtual === 'producao' ? '#fff' : '#aaa', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>🏭 Produção Interna</button>
            <button onClick={() => {setModoAtual('compras'); setMenuGestaoAberto(false);}} style={{ padding: '10px 20px', backgroundColor: modoAtual === 'compras' ? '#28a745' : 'transparent', color: modoAtual === 'compras' ? '#fff' : '#aaa', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>🛒 Compras / Fornecedor</button>
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        
        <section className="form-section" style={{ flex: '1', minWidth: '320px', backgroundColor: '#1e1e1e', padding: '20px', borderRadius: '8px', border: `1px solid ${modoAtual === 'compras' ? '#28a745' : (isModoTubete && modoAtual === 'producao' ? '#9c27b0' : '#333')}` }}>
          <h2 style={{ marginTop: 0, color: modoAtual === 'compras' ? '#28a745' : (isModoTubete && modoAtual === 'producao' ? '#9c27b0' : '#f1f1f1') }}>
            {modoAtual === 'compras' ? '🛒 Planejar Compra' : (isModoTubete ? '🧮 Máquina de Tubetes' : '🏭 Planejar Setup')}
          </h2>
          <form onSubmit={handleCalcularConjugacao} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}><label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Data:</label><input type="date" value={dataAtual} onChange={(e) => setDataAtual(e.target.value)} required style={{ padding: '8px' }} /></div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}><label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Hora:</label><input type="time" value={horaAtual} onChange={(e) => setHoraAtual(e.target.value)} required style={{ padding: '8px' }} /></div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>{modoAtual === 'compras' ? 'Nº Pedido:' : 'Nº da O.S.:'}</label>
                  <label style={{ fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', color: '#4da6ff', fontWeight: 'bold' }}><input type="checkbox" checked={isEstoque} onChange={(e) => setIsEstoque(e.target.checked)} /> P/ Estoque</label>
                </div>
                <input type="text" placeholder={isEstoque ? "ESTOQUE" : "Ex: 15420"} value={isEstoque ? "ESTOQUE" : numeroOS} onChange={(e) => setNumeroOS(e.target.value)} disabled={isEstoque} required={!isEstoque} style={{ padding: '8px' }} />
              </div>
              <div style={{ flex: 2, display: 'flex', flexDirection: 'column' }}><label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>{modoAtual === 'compras' ? 'Comprador:' : 'Operador:'}</label><input type="text" placeholder="Nome do responsável" value={operador} onChange={(e) => setOperador(e.target.value)} required style={{ padding: '8px' }} /></div>
            </div>

            <hr style={{ width: '100%', borderColor: '#444', margin: '10px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Material Solicitado:</label>
              <button type="button" onClick={() => setModalEstoqueAberto(true)} style={{ color: '#9c27b0', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', textDecoration: 'underline' }}>📦 Buscar no Estoque</button>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <select value={material} onChange={handleMaterialChange} style={{ padding: '8px', flex: 1 }}>
                {listaMateriais.map((mat, index) => <option key={index} value={mat}>{mat}</option>)}
                <option value="adicionar_novo" style={{ fontWeight: 'bold', color: '#4da6ff' }}>+ Digitar Material Manualmente</option>
              </select>
              <button type="button" onClick={excluirMaterialSelecionado} style={{ padding: '8px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}>🗑️</button>
            </div>

            {isModoTubete && modoAtual === 'producao' ? (
                <div style={{ padding: '15px', backgroundColor: '#2d2d2d', borderRadius: '6px', border: '1px solid #9c27b0', marginTop: '10px' }}>
                    <h4 style={{ color: '#9c27b0', marginTop: 0, marginBottom: '15px' }}>✂️ Parâmetros do Tubete</h4>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1', display: 'block', marginBottom: '5px' }}>Tamanho do Corte (mm):</label>
                    <input type="number" value={tamanhoCorteTubete} onChange={(e) => setTamanhoCorteTubete(e.target.value)} required style={{ padding: '8px', width: '100%', marginBottom: '15px', boxSizing: 'border-box' }} />
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1', display: 'block', marginBottom: '5px' }}>Comprimento da Barra Inteira (mm):</label>
                    <input type="number" value={comprimentoBarraTubete} onChange={(e) => setComprimentoBarraTubete(e.target.value)} required style={{ padding: '8px', width: '100%', marginBottom: '15px', boxSizing: 'border-box' }} />
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                        <div style={{ flex: 1 }}><label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1', display: 'block', marginBottom: '5px' }}>Metragem O.S (m):</label><input type="number" step="0.01" value={metragemOSTubete} onChange={(e) => setMetragemOSTubete(e.target.value)} required style={{ padding: '8px', width: '100%', boxSizing: 'border-box' }} /></div>
                        <div style={{ flex: 1 }}><label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1', display: 'block', marginBottom: '5px' }}>Pistas:</label><input type="number" value={pistasTubete} onChange={(e) => setPistasTubete(e.target.value)} required style={{ padding: '8px', width: '100%', boxSizing: 'border-box' }} /></div>
                    </div>
                    <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1', display: 'block', marginBottom: '5px' }}>Metros Usados por Rolo (m):</label>
                    <input type="number" value={metrosPorRoloTubete} onChange={(e) => setMetrosPorRoloTubete(e.target.value)} required style={{ padding: '8px', width: '100%', boxSizing: 'border-box' }} />
                </div>
            ) : (
                <>
                  <div style={{ padding: '15px', backgroundColor: '#2d2d2d', borderRadius: '6px', border: `1px solid ${modoAtual === 'compras' ? '#28a745' : '#4da6ff'}`, marginTop: '10px', marginBottom: '10px' }}>
                      <h4 style={{ margin: '0 0 12px 0', color: modoAtual === 'compras' ? '#28a745' : '#4da6ff' }}>✂️ Setup do Eixo (Automático ou Manual)</h4>
                      
                      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                          <div style={{ flex: 1 }}>
                              <label style={{ fontSize: '11px', color: '#bbb' }}>Largura 1 (Principal):</label>
                              <input type="number" value={larguraOS} onChange={(e) => setLarguraOS(e.target.value)} required style={{ padding: '8px', width: '100%', boxSizing: 'border-box', marginTop: '4px' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                              <label style={{ fontSize: '11px', color: '#bbb' }}>Qtd no Eixo 1:</label>
                              <input type="number" placeholder="Automático" value={qtdEixo1} onChange={(e) => setQtdEixo1(e.target.value)} style={{ padding: '8px', width: '100%', boxSizing: 'border-box', marginTop: '4px' }} />
                          </div>
                      </div>

                      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                          <div style={{ flex: 1 }}>
                              <label style={{ fontSize: '11px', color: '#bbb' }}>Largura 2 (Opcional):</label>
                              <input type="number" value={larguraOS2} onChange={(e) => setLarguraOS2(e.target.value)} style={{ padding: '8px', width: '100%', boxSizing: 'border-box', marginTop: '4px' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                              <label style={{ fontSize: '11px', color: '#bbb' }}>Qtd no Eixo 2:</label>
                              <input type="number" value={qtdEixo2} onChange={(e) => setQtdEixo2(e.target.value)} style={{ padding: '8px', width: '100%', boxSizing: 'border-box', marginTop: '4px' }} />
                          </div>
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                          <div style={{ flex: 1 }}>
                              <label style={{ fontSize: '11px', color: '#bbb' }}>Largura 3 (Opcional):</label>
                              <input type="number" value={larguraOS3} onChange={(e) => setLarguraOS3(e.target.value)} style={{ padding: '8px', width: '100%', boxSizing: 'border-box', marginTop: '4px' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                              <label style={{ fontSize: '11px', color: '#bbb' }}>Qtd no Eixo 3:</label>
                              <input type="number" value={qtdEixo3} onChange={(e) => setQtdEixo3(e.target.value)} style={{ padding: '8px', width: '100%', boxSizing: 'border-box', marginTop: '4px' }} />
                          </div>
                      </div>
                  </div>
                  
                  {modoAtual === 'compras' && (
                    <>
                      <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Quantidade total do pedido (bobinas):</label>
                      <input type="number" value={quantidadeBobinas} onChange={(e) => setQuantidadeBobinas(e.target.value)} required style={{ padding: '8px' }} />
                    </>
                  )}
                  
                  {modoAtual === 'producao' && (
                    <>
                      <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1' }}>Metragem Linear Total da O.S (m):</label>
                      <input type="number" step="0.01" value={metragemTotalOS} onChange={(e) => setMetragemTotalOS(e.target.value)} required style={{ padding: '8px' }} />
                    </>
                  )}

                  <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#f1f1f1', marginTop: '10px' }}>Largura do Jumbo (mm):</label>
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
                </>
            )}

            <button type="submit" style={{ marginTop: '15px', padding: '12px', backgroundColor: modoAtual === 'compras' ? '#28a745' : (isModoTubete && modoAtual === 'producao' ? '#9c27b0' : '#0056b3'), color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>
              {modoAtual === 'compras' ? 'Validar Compra e Enviar p/ Fila' : (isModoTubete && modoAtual === 'producao' ? 'Calcular Tubetes e Enviar p/ Fila' : 'Validar Refile e Enviar p/ Fila')}
            </button>
          </form>
        </section>

        <section className="queue-section" style={{ flex: '3', minWidth: '850px', backgroundColor: '#1e1e1e', padding: '20px', borderRadius: '8px', border: `1px solid ${modoAtual === 'compras' ? '#28a745' : '#333'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ margin: 0, color: modoAtual === 'compras' ? '#28a745' : '#f1f1f1' }}>{modoAtual === 'compras' ? '🛒 Fila de Compras de Materiais' : '🏭 Fila de Produção da Revoo'}</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={limparHistorico} disabled={filaAtiva.length === 0} style={{ padding: '8px 12px', backgroundColor: filaAtiva.length === 0 ? '#444' : '#dc3545', color: filaAtiva.length === 0 ? '#777' : 'white', border: 'none', borderRadius: '4px', cursor: filaAtiva.length === 0 ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>Limpar Fila Atual</button>
            </div>
          </div>

          {filaAtiva.length === 0 ? (
            <div style={{ padding: '30px', textAlign: 'center', backgroundColor: '#2a2a2a', borderRadius: '8px', color: '#888', border: '1px dashed #555' }}>A fila de {modoAtual.toUpperCase()} está vazia. Comece a planejar no painel lateral.</div>
          ) : (
            <div style={{ overflowX: 'auto', borderRadius: '8px', border: `1px solid ${modoAtual === 'compras' ? '#28a745' : '#0056b3'}` }}>
              
              {modoAtual === 'compras' && (
                <table border="0" cellPadding="12" style={{ borderCollapse: 'collapse', width: '100%', textAlign: 'left', fontSize: '12px' }}>
                  <thead style={{ backgroundColor: '#184d26', color: 'white' }}>
                    <tr><th style={{ textAlign: 'center' }}>Ordem</th><th>Apontamento</th><th>Material & Refile</th><th>Composição do Jumbo</th><th>Resultados do Pedido</th><th>Controle de Pedido</th></tr>
                  </thead>
                  <tbody>
                    {filaAtiva.map((item, index) => {
                      const isConcluido = item.statusOperacao === 'Concluído'; const isPausado = item.statusOperacao === 'Pausado' || item.statusOperacao.includes('Falta'); const isAndamento = item.statusOperacao === 'Em Andamento' || item.statusOperacao === 'Pedido Feito';
                      let rendimentoPrimario = item.bobinasPorCorte; let secundarios = []; let perdaRefile = item.sobraRefileLargura;
                      if (item.conjugacaoEscolhida) { rendimentoPrimario = item.conjugacaoEscolhida.bobsPrincipal; secundarios = item.conjugacaoEscolhida.secundarios; perdaRefile = item.conjugacaoEscolhida.perda; }
                      let jumbosNecessariosParaEntrega = Math.ceil(item.qtdBobinasReq / rendimentoPrimario); let producaoPrincipal = jumbosNecessariosParaEntrega * rendimentoPrimario;
                      let areaPrincipalM2 = ((item.larguraOS / 1000) * item.metInicialJumbo * producaoPrincipal).toFixed(2);
                      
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
                          <td style={{ whiteSpace: 'nowrap', borderRight: '1px solid #28a745' }}>Nº: <strong style={{ color: '#fff' }}>{item.numeroOS}</strong><br/>Resp: {item.operador}<br/><span style={{ fontSize: '10px', color: '#bbb' }}>{item.data?.split('-').reverse().join('/')}</span></td>
                          
                          {/* COMPRAS: AQUI APARECEM AS LARGURAS MANUAIS */}
                          <td style={{ borderRight: '1px solid #28a745' }}>
                            <strong style={{ color: '#fff', fontSize: '14px' }}>{item.material}</strong><br/><br/>
                            Larguras do Setup:<br/>
                            <strong style={{color: '#fff'}}>{rendimentoPrimario}x {item.larguraOS}mm</strong>
                            {secundarios.map((sec, idx) => (
                                <div key={idx} style={{color: '#4da6ff', fontWeight: 'bold', marginTop: '2px'}}>+ {sec.qtd}x {sec.larg}mm</div>
                            ))}
                            <br/>
                            Qtd Pedida (Princ.): <strong style={{ color: '#28a745', fontSize: '14px' }}>{item.qtdBobinasReq} bobs</strong>
                          </td>

                          <td style={{ minWidth: '180px', borderRight: '1px solid #28a745' }}>
                            Jumbo Fornecedor: <strong style={{ color: '#28a745' }}>{item.larguraJumbo}mm</strong> x {item.metInicialJumbo}m<br/>
                            <div style={{ marginTop: '8px', padding: '8px', borderRadius: '4px', border: item.conjugacaoEscolhida ? '1px solid #28a745' : '1px solid #444', backgroundColor: '#252525' }}>
                              <strong style={{color: item.conjugacaoEscolhida ? '#28a745' : '#fff', fontSize: '12px'}}>
                                {item.conjugacaoEscolhida ? '✅ Setup Definido:' : 'Composição por Rolo:'}
                              </strong><br/>
                              <span style={{color: '#fff'}}>{rendimentoPrimario}x {item.larguraOS}mm</span>
                              {secundarios.map((sec, idx) => <span key={idx} style={{color: '#4da6ff', display: 'block'}}>+ {sec.qtd}x {sec.larg}mm</span>)}
                              <span style={{color: perdaRefile > 20 ? '#ff6b6b' : '#28a745', fontSize: '11px', fontWeight: 'bold', display: 'block', marginTop: '4px'}}>Perda: {perdaRefile}mm</span>
                            </div>
                            <button onClick={() => setModalSugestoes({ id: item.id, tipo: 'conjugacao' })} style={{ marginTop: '10px', width: '100%', padding: '6px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #28a745', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>{item.conjugacaoEscolhida ? '✏️ Alterar Conjugação' : '🔍 Ver Opções de Conjugação'}</button>
                          </td>
                          <td style={{ minWidth: '180px', borderRight: '1px solid #28a745', backgroundColor: '#1a221c' }}>
                            <div style={{ marginBottom: '8px' }}>
                              <span style={{fontSize: '12px', color: '#bbb'}}>Comprar do Fornecedor:</span><br/>
                              <strong style={{ color: '#fff', fontSize: '16px' }}>📦 {jumbosNecessariosParaEntrega} Jumbo(s)</strong>
                            </div>
                            <div style={{ padding: '8px', borderRadius: '4px', backgroundColor: '#111', border: '1px solid #28a745' }}>
                              <span style={{fontSize: '11px', color: '#bbb', display: 'block', marginBottom: '4px'}}>Total Físico de Entregas:</span>
                              <strong style={{color: '#28a745', fontSize: '14px'}}>{producaoPrincipal}x {item.larguraOS}mm ({areaPrincipalM2}m²)</strong>
                              {secundarios.length > 0 && secundarios.map((sec, idx) => {
                                  let qtdSecTotal = jumbosNecessariosParaEntrega * sec.qtd;
                                  let areaSecM2 = ((sec.larg / 1000) * item.metInicialJumbo * qtdSecTotal).toFixed(2);
                                  return <strong key={idx} style={{color: '#4da6ff', display: 'block', marginTop: '2px'}}>+ {qtdSecTotal}x {sec.larg}mm ({areaSecM2}m²)</strong>
                              })}
                            </div>
                          </td>
                          <td style={{ width: '180px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              {item.statusOperacao === 'Aguardando Compra' && ( <><span style={{ color: '#ffc107', fontWeight: 'bold' }}>⏳ Pedido Pendente</span><button onClick={() => iniciarAcaoComValidacao(item)} style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>🛒 Realizar Pedido</button></> )}
                              {item.statusOperacao === 'Pedido Feito' && ( <><span style={{ color: '#4da6ff', fontWeight: 'bold' }}>📦 Aguardando Entrega</span><button onClick={() => { setItemParaReceber(item.id); setDataEntregaInput(dataAtual); }} style={{ backgroundColor: '#0056b3', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>✔️ Marcar Recebido</button><select onChange={(e) => { if(e.target.value) alterarStatusCorte(item.id, 'Pausado', e.target.value); }} value="" style={{ padding: '6px', border: '1px solid #dc3545', borderRadius: '4px', color: '#ff6b6b', backgroundColor: '#2d2d2d', fontWeight: 'bold', cursor: 'pointer' }}><option value="" disabled>🛑 Relatar Problema...</option><option value="FALTA ESTOQUE FORNECEDOR">Falta de Estoque Forn.</option><option value="ATRASO NA ENTREGA">Atraso na Entrega</option></select></> )}
                              {item.statusOperacao === 'Concluído' && ( <><span style={{ color: '#28a745', fontWeight: 'bold', fontSize: '14px' }}>✅ Finalizado</span>{item.dataEntrega && <span style={{ color: '#aaa', fontSize: '11px', display: 'block', textAlign: 'center' }}>Entregue: {item.dataEntrega.split('-').reverse().join('/')}</span>}<button onClick={() => alterarStatusCorte(item.id, 'Pedido Feito')} style={{ backgroundColor: '#444', color: '#fff', border: '1px solid #666', padding: '4px', cursor: 'pointer', borderRadius: '4px', fontSize: '10px' }}>↩️ Reabrir</button></> )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {modoAtual === 'producao' && (
                <table border="0" cellPadding="12" style={{ borderCollapse: 'collapse', width: '100%', textAlign: 'left', fontSize: '12px' }}>
                  <thead style={{ backgroundColor: '#0056b3', color: 'white' }}>
                    <tr><th style={{ textAlign: 'center' }}>Ordem</th><th>Apontamento</th><th>Material & Refile</th><th>Detalhes & Processamento</th><th>Resultados & Estoque</th><th>Controle de Máquina</th><th>Jumbos Extras (Para concluir O.S)</th></tr>
                  </thead>
                  <tbody>
                    {filaAtiva.map((item, index) => {
                      const isConcluido = item.statusOperacao === 'Concluído'; const isPausado = item.statusOperacao === 'Pausado'; const isAndamento = item.statusOperacao === 'Em Andamento';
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

                          {item.tipoRegistro === 'corte_tubete' ? (
                              <>
                                  <td style={{ whiteSpace: 'nowrap', borderRight: '1px solid #0056b3' }}>O.S: <strong style={{ color: '#fff' }}>{item.numeroOS}</strong><br/>Op: {item.operador}<br/><span style={{ fontSize: '10px', color: '#bbb' }}>{item.data?.split('-').reverse().join('/')} às {item.hora}</span></td>
                                  <td style={{ borderRight: '1px solid #0056b3' }}><strong style={{ color: '#fff', fontSize: '14px' }}>{item.material}</strong><br/><br/>Tamanho do Corte:<br/><strong style={{color: '#fff'}}>{item.tamanhoCorte}mm</strong><br/><br/>Total da O.S.:<br/><strong style={{color: '#fff'}}>{item.metOS}m</strong></td>
                                  <td style={{ minWidth: '180px', borderRight: '1px solid #0056b3' }}>
                                    Barra do Estoque: <strong style={{ color: '#fff' }}>{item.compBarra}mm</strong><br/>
                                    <div style={{ marginTop: '8px', padding: '10px', borderRadius: '6px', border: '1px dashed #9c27b0', backgroundColor: '#222' }}>
                                      <strong style={{color: '#fff', fontSize: '12px'}}>Cálculo do Tubete:</strong><br/>
                                      <span style={{color: '#fff'}}>Pistas: {item.pistas} | Rolo: {item.metPorRolo}m</span><br/>
                                      <span style={{color: '#4da6ff', fontWeight: 'bold'}}>Total Cortados: {item.totalTubetesCortados} tubetes</span><br/><br/>
                                      <span style={{fontSize: '11px', color: '#aaa'}}>Rendimento por Barra:</span><br/>
                                      <strong style={{color: '#28a745'}}>{item.tubetesPorBarra} tubetes / barra</strong><br/>
                                      <span style={{fontSize: '11px', color: '#aaa'}}>Perda (Refile):</span><br/>
                                      <strong style={{color: item.perdaPorBarra > 20 ? '#ff6b6b' : '#28a745'}}>{item.perdaPorBarra}mm por barra</strong>
                                    </div>
                                  </td>
                                  <td style={{ minWidth: '220px', borderRight: '1px solid #0056b3', backgroundColor: '#141b22' }}>
                                    <div style={{ padding: '15px', backgroundColor: '#2a1111', border: '1px solid #9c27b0', borderRadius: '8px' }}>
                                      <strong style={{ color: '#9c27b0', fontSize: '14px', display: 'block', marginBottom: '8px' }}>📥 Puxar Fisicamente:</strong>
                                      <span style={{ color: '#fff', fontSize: '16px', fontWeight: 'bold' }}>📦 {item.barrasNecessarias} Barras Inteiras</span>
                                    </div>
                                  </td>
                                  <td style={{ width: '160px', borderRight: '1px solid #0056b3' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                      {item.statusOperacao === 'Aguardando' && ( <button onClick={() => iniciarAcaoComValidacao(item)} style={{ backgroundColor: '#9c27b0', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>▶ Iniciar Corte</button> )}
                                      {item.statusOperacao === 'Em Andamento' && ( <><button onClick={() => alterarStatusCorte(item.id, 'Concluído')} style={{ backgroundColor: '#0056b3', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>✔️ Finalizar Corte</button><button onClick={() => alterarStatusCorte(item.id, 'Pausado', 'Setup Interrompido')} style={{ backgroundColor: '#ff9800', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>⏸️ Pausar</button></> )}
                                      {item.statusOperacao === 'Pausado' && ( <><span style={{ color: '#ff9800', fontWeight: 'bold' }}>⚠️ Pausado</span><button onClick={() => alterarStatusCorte(item.id, 'Em Andamento')} style={{ backgroundColor: '#9c27b0', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>▶ Retomar Corte</button></> )}
                                      {item.statusOperacao === 'Concluído' && ( <><span style={{ color: '#28a745', fontWeight: 'bold', fontSize: '14px' }}>✅ Finalizado</span><button onClick={() => alterarStatusCorte(item.id, 'Aguardando')} style={{ backgroundColor: '#444', color: '#fff', border: '1px solid #666', padding: '4px', cursor: 'pointer', borderRadius: '4px', fontSize: '10px' }}>↩️ Reabrir Produção</button></> )}
                                    </div>
                                  </td>
                                  <td style={{ minWidth: '220px' }}><span style={{ color: '#888', fontStyle: 'italic' }}>Sem cálculo extra p/ Tubetes</span></td>
                              </>
                          ) : (
                              (() => {
                                let rendimentoPrimario = item.bobinasPorCorte; 
                                let secundarios = []; 
                                let perdaRefile = item.sobraRefileLargura; 
                                let areaUtilFinalUI = parseFloat(item.areaUtilTotal).toFixed(2); 
                                let areaPerdaUI = parseFloat(item.areaPerdaRefile).toFixed(2);
                                
                                let prodLinearEntrega = item.producaoTotalUtil; 
                                let pendenciaOS = item.metragemPendenteOS;

                                if (item.conjugacaoEscolhida) {
                                    rendimentoPrimario = item.conjugacaoEscolhida.bobsPrincipal; 
                                    secundarios = item.conjugacaoEscolhida.secundarios; 
                                    perdaRefile = item.conjugacaoEscolhida.perda;
                                    
                                    prodLinearEntrega = rendimentoPrimario * item.metInicialJumbo;
                                    pendenciaOS = item.metTotalOS - prodLinearEntrega;
                                    if (pendenciaOS < 0) pendenciaOS = 0;

                                    let areaUtilCombinada = rendimentoPrimario * parseFloat(item.areaUnitaria);
                                    secundarios.forEach(sec => { areaUtilCombinada += (sec.qtd * (sec.larg / 1000) * item.metInicialJumbo); });
                                    areaUtilFinalUI = areaUtilCombinada.toFixed(2); 
                                    areaPerdaUI = (parseFloat(item.areaTotalJumbo) - areaUtilCombinada).toFixed(2);
                                }

                                let areaPrincipalBaseM2 = ((item.larguraOS / 1000) * item.metInicialJumbo * rendimentoPrimario).toFixed(2);

                                return (
                                  <>
                                    <td style={{ whiteSpace: 'nowrap', borderRight: '1px solid #0056b3' }}>O.S: <strong style={{ color: '#fff' }}>{item.numeroOS}</strong><br/>Op: {item.operador}<br/><span style={{ fontSize: '10px', color: '#bbb' }}>{item.data?.split('-').reverse().join('/')} às {item.hora}</span></td>
                                    
                                    {/* PRODUÇÃO: AQUI APARECEM AS LARGURAS MANUAIS EM DESTAQUE */}
                                    <td style={{ borderRight: '1px solid #0056b3' }}>
                                        <strong style={{ color: '#fff', fontSize: '14px' }}>{item.material}</strong><br/><br/>
                                        Larguras do Setup:<br/>
                                        <strong style={{color: '#fff'}}>{rendimentoPrimario}x {item.larguraOS}mm</strong>
                                        {secundarios.map((sec, idx) => (
                                            <div key={idx} style={{color: '#4da6ff', fontWeight: 'bold', marginTop: '2px'}}>+ {sec.qtd}x {sec.larg}mm</div>
                                        ))}
                                        <br/>
                                        Metragem Total:<br/>
                                        <strong style={{color: '#fff'}}>{item.metTotalOS}m</strong>
                                    </td>

                                    <td style={{ minWidth: '180px', borderRight: '1px solid #0056b3' }}>
                                      Jumbo Base: <strong style={{ color: '#fff' }}>{item.larguraJumbo}mm x {item.metInicialJumbo}m</strong><br/>
                                      <div style={{ marginTop: '8px', padding: '10px', borderRadius: '6px', border: item.conjugacaoEscolhida ? '1px solid #28a745' : '1px dashed #555', backgroundColor: '#222' }}>
                                        <strong style={{color: item.conjugacaoEscolhida ? '#28a745' : '#fff', fontSize: '12px'}}>
                                            {item.conjugacaoEscolhida ? '✅ Setup Definido:' : 'Setup Base (Padrão):'}
                                        </strong><br/>
                                        <span style={{color: '#fff'}}>{rendimentoPrimario}x {item.larguraOS}mm ({areaPrincipalBaseM2}m²)</span>
                                        {secundarios.map((sec, idx) => {
                                            let areaSecBaseM2 = ((sec.larg / 1000) * item.metInicialJumbo * sec.qtd).toFixed(2);
                                            return <span key={idx} style={{color: '#4da6ff', display: 'block'}}>+ {sec.qtd}x {sec.larg}mm ({areaSecBaseM2}m²)</span>
                                        })}
                                        <br/><span style={{fontSize: '11px', color: '#aaa'}}>Área Fís. Jumbo:</span><br/><strong style={{color: '#fff'}}>{item.areaTotalJumbo}m²</strong><br/>
                                        <span style={{fontSize: '11px', color: '#aaa'}}>Área Útil O.S.:</span> <strong style={{color: '#4da6ff'}}>{areaUtilFinalUI}m²</strong><br/><br/>
                                        <span style={{fontSize: '11px', color: '#aaa'}}>Perda (Refile):</span><br/><strong style={{color: perdaRefile > 20 ? '#ff6b6b' : '#28a745'}}>{areaPerdaUI}m² ({perdaRefile}mm)</strong>
                                      </div>
                                      <button onClick={() => setModalSugestoes({ id: item.id, tipo: 'conjugacao' })} style={{ marginTop: '10px', width: '100%', padding: '6px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #4da6ff', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>{item.conjugacaoEscolhida ? '✏️ Alterar Conjugação' : '🔍 Otimizar Refile (Combinar)'}</button>
                                    </td>
                                    <td style={{ minWidth: '220px', borderRight: '1px solid #0056b3', backgroundColor: '#141b22' }}>
                                      <div style={{ marginBottom: '8px' }}>
                                          <span style={{fontSize: '12px', color: '#bbb'}}>Produção do Setup Base:</span><br/>
                                          <strong style={{ color: '#4da6ff', fontSize: '15px' }}>✅ {prodLinearEntrega}m Entregues</strong><br/>
                                          <span style={{ fontSize: '11px', color: '#bbb' }}>({areaUtilFinalUI}m² Úteis Processados)</span>
                                      </div>
                                      <div style={{ padding: '8px', borderRadius: '4px', backgroundColor: '#111', border: `1px solid ${item.conjugacaoEscolhida ? '#28a745' : item.corStatus}` }}>
                                          <span style={{fontSize: '11px', color: '#bbb', display: 'block', marginBottom: '4px'}}>Status do Refile Base:</span>
                                          <strong style={{ color: item.conjugacaoEscolhida ? '#28a745' : item.corStatus }}>{item.conjugacaoEscolhida ? '✅ 100% Otimizado/Manual' : item.statusPerda}</strong>
                                          <span style={{ fontSize: '11px', color: '#bbb', display: 'block', marginTop: '2px' }}>{item.conjugacaoEscolhida ? `Ajustado p/ perda de ${perdaRefile}mm` : item.infoEstoque}</span>
                                      </div>
                                      {pendenciaOS > 0 && <strong style={{ color: '#ff6b6b', fontSize: '12px', display: 'block', marginTop: '10px', marginBottom: '15px' }}>⚠️ Faltam {pendenciaOS}m p/ fechar a O.S.</strong>}
                                      
                                      {item.statusPerda === '❌ Inviável' && !item.conjugacaoEscolhida && item.jumbosIdeaisRecomendados && item.jumbosIdeaisRecomendados.length > 0 && (
                                        <div style={{ marginTop: '10px', padding: '15px', backgroundColor: '#2a1111', border: '1px solid #dc3545', borderRadius: '8px' }}>
                                            <div style={{ color: '#dc3545', fontWeight: 'bold', fontSize: '14px', marginBottom: '8px', lineHeight: '1.4' }}>🚫 CORTE BLOQUEADO</div>
                                            <button onClick={() => setModalSugestoes({ id: item.id, tipo: 'bloqueio' })} style={{ width: '100%', padding: '8px', backgroundColor: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>🔍 Ver Correções de Setup</button>
                                        </div>
                                      )}
                                    </td>
                                    <td style={{ width: '160px', borderRight: '1px solid #0056b3' }}>
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        {item.statusOperacao === 'Aguardando' && ( <button onClick={() => iniciarAcaoComValidacao(item)} style={{ backgroundColor: item.statusPerda === '❌ Inviável' && !item.conjugacaoEscolhida ? '#444' : '#28a745', color: item.statusPerda === '❌ Inviável' && !item.conjugacaoEscolhida ? '#888' : 'white', border: 'none', padding: '8px', cursor: item.statusPerda === '❌ Inviável' && !item.conjugacaoEscolhida ? 'not-allowed' : 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>▶ Iniciar Setup</button> )}
                                        {item.statusOperacao === 'Em Andamento' && ( <><button onClick={() => alterarStatusCorte(item.id, 'Concluído')} style={{ backgroundColor: '#0056b3', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>✔️ Finalizar Setup</button><button onClick={() => alterarStatusCorte(item.id, 'Pausado', 'Setup Interrompido')} style={{ backgroundColor: '#ff9800', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>⏸️ Pausar</button></> )}
                                        {item.statusOperacao === 'Pausado' && ( <><span style={{ color: '#ff9800', fontWeight: 'bold' }}>⚠️ Pausado</span><button onClick={() => alterarStatusCorte(item.id, 'Em Andamento')} style={{ backgroundColor: '#28a745', color: 'white', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>▶ Retomar Setup</button></> )}
                                        {item.statusOperacao === 'Concluído' && ( <><span style={{ color: '#28a745', fontWeight: 'bold', fontSize: '14px' }}>✅ Finalizado</span><button onClick={() => alterarStatusCorte(item.id, 'Aguardando')} style={{ backgroundColor: '#444', color: '#fff', border: '1px solid #666', padding: '4px', cursor: 'pointer', borderRadius: '4px', fontSize: '10px' }}>↩️ Reabrir Produção</button></> )}
                                      </div>
                                    </td>
                                    <td style={{ minWidth: '220px' }}>
                                      {pendenciaOS > 0 && item.sugestoesProximoJumbo && item.sugestoesProximoJumbo.length > 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                          {item.sugestaoEscolhida !== null ? (
                                              <div style={{ padding: '10px', backgroundColor: '#1a2b3c', border: '1px solid #4da6ff', borderRadius: '6px' }}>
                                                  <strong style={{ color: '#fff', fontSize: '12px', display: 'block', marginBottom: '4px' }}>✅ O.S 100% Fechada:</strong>
                                                  <div style={{ fontSize: '11px', color: '#bbb' }}>Puxar <strong style={{color: '#fff'}}>📦 {item.sugestoesProximoJumbo[item.sugestaoEscolhida].jumbosNecessarios}x Jumbo(s) de {item.sugestoesProximoJumbo[item.sugestaoEscolhida].tamanhoJumbo}mm</strong><br/>(Entrega física: +{item.sugestoesProximoJumbo[item.sugestaoEscolhida].entregaTotal}m)</div>
                                                  <button onClick={() => setModalSugestoes({ id: item.id, tipo: 'extras' })} style={{ marginTop: '8px', width: '100%', padding: '6px', backgroundColor: '#2d2d2d', color: '#fff', border: '1px solid #4da6ff', borderRadius: '4px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }}>✏️ Trocar Jumbo Extra</button>
                                              </div>
                                          ) : (
                                              <button onClick={() => setModalSugestoes({ id: item.id, tipo: 'extras' })} style={{ width: '100%', padding: '10px', backgroundColor: '#2d2d2d', color: '#ffc107', border: '1px solid #ffc107', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}>🔍 Puxar Extra p/ Fechar O.S.</button>
                                          )}
                                        </div>
                                      ) : (
                                        <span style={{ color: '#888', fontStyle: 'italic' }}>{pendenciaOS <= 0 ? '✅ O.S. Completa no Setup Base' : 'Sem sugestões viáveis'}</span>
                                      )}
                                    </td>
                                  </>
                                );
                              })()
                          )}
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

      {renderizarModalSugestoes()}

    </div>
  );
}

export default App;