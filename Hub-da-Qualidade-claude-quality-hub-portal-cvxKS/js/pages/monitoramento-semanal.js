// =====================================================
// ACOMPANHAMENTOS
// =====================================================
(function () {
  window.Pages = window.Pages || {};

  function getDefaultDefs() {
    return [{
      id: 'ac-sistematica-vendas',
      nome: 'Sistematica de Vendas',
      segmento: 'caminhoes',
      setor: 'vendas',
      tipoLayout: 'sistematica-vendas',
      parserTipo: 'sistematica-vendas',
      periodicidadeLabel: 'Semanal + acumulado',
      ordem: 1,
      ativo: true,
      aliasesFilial: { '2A074720': 'Londrina' },
      casasPorConta: {}
    }];
  }

  function normalizeDefinicao(item) {
    item = item || {};
    return {
      id: item.id || Utils.uid(),
      nome: item.nome || 'Acompanhamento',
      segmento: item.segmento || 'caminhoes',
      setor: item.setor || 'vendas',
      tipoLayout: item.tipoLayout || item.layoutTipo || 'sistematica-vendas',
      parserTipo: item.parserTipo || 'sistematica-vendas',
      periodicidadeLabel: item.periodicidadeLabel || 'Semanal + acumulado',
      ordem: Number(item.ordem || 1),
      ativo: item.ativo !== false,
      aliasesFilial: item.aliasesFilial || {},
      casasPorConta: item.casasPorConta || {}
    };
  }

  function getCfgAcompanhamentos() {
    var cfg = Store.getConfig();
    var ms = cfg.acompanhamentos || cfg.monitoramentoSemanal || {};
    if (!Array.isArray(ms.definicoes) || !ms.definicoes.length) ms.definicoes = getDefaultDefs();
    ms.definicoes = ms.definicoes.map(normalizeDefinicao);
    if (!ms.selectedId) ms.selectedId = ms.definicoes[0].id;
    return ms;
  }

  function saveCfgAcompanhamentos(ms) {
    var cfg = Store.getConfig();
    cfg.acompanhamentos = {
      selectedId: ms.selectedId,
      definicoes: ms.definicoes.map(normalizeDefinicao)
    };
    cfg.monitoramentoSemanal = ms;
    Store.setConfig(cfg);
  }

  function getAcompanhamentosImportacoes() {
    var atual = Store.getArray('acompanhamentosImportacoes');
    if (atual.length) return atual;
    return Store.getArray('monitoramentoSemanalImportacoes');
  }

  function setAcompanhamentosImportacoes(lista) {
    Store.setArray('acompanhamentosImportacoes', lista);
    Store.setArray('monitoramentoSemanalImportacoes', lista);
  }

  function getAcompanhamentosRegistros() {
    var atual = Store.getArray('acompanhamentosRegistros');
    if (atual.length) return atual;
    return Store.getArray('monitoramentoSemanalRegistros');
  }

  function setAcompanhamentosRegistros(lista) {
    Store.setArray('acompanhamentosRegistros', lista);
    Store.setArray('monitoramentoSemanalRegistros', lista);
  }

  function normalizarTexto(valor) {
    var txt = String(valor == null ? '' : valor).toLowerCase();
    if (txt.normalize) txt = txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return txt.replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function percentFromText(valor) {
    var txt = String(valor == null ? '' : valor).trim();
    if (!txt) return null;
    txt = txt.replace(/%/g, '').replace(/\s/g, '').replace(',', '.');
    var num = parseFloat(txt);
    return isNaN(num) ? null : num;
  }

  function numberFromText(valor) {
    var txt = String(valor == null ? '' : valor).trim();
    if (!txt) return null;
    txt = txt.replace(/\s/g, '').replace(',', '.').replace(/x/gi, '');
    var num = parseFloat(txt);
    return isNaN(num) ? null : num;
  }

  function parseDateBr(valor) {
    var txt = String(valor == null ? '' : valor).trim();
    var m = txt.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (!m) return '';
    return m[3] + '-' + m[2] + '-' + m[1];
  }

  function displayDate(iso) {
    if (!iso) return 'â€”';
    return Utils.formatDate(iso + 'T12:00:00');
  }

  function trimDecimal(texto) {
    return String(texto || '').replace(/,0+$/, '').replace(/(\,\d*[1-9])0+$/, '$1');
  }

  function fmtPct(valor) {
    if (valor == null || isNaN(valor)) return 'â€”';
    return trimDecimal(Utils.fmt(Number(valor), 1)) + ' %';
  }

  function fmtNumero(valor) {
    if (valor == null || isNaN(valor)) return 'â€”';
    return trimDecimal(Utils.fmt(Number(valor), 2));
  }

  function safeHtml(texto) {
    return Utils.esc(texto == null ? '' : texto);
  }

  function periodoKey(record) {
    var periodo = record.periodo || {};
    return [
      periodo.inicio || record.semanaInicio || '',
      periodo.fim || record.semanaFim || '',
      periodo.acumuladoAte || record.acumuladoAte || '',
      record.acompanhamentoId || record.acompId || ''
    ].join('|');
  }

  function faixaClassePorIndice(idx) {
    return 'faixa-' + Math.min((idx || 0) + 1, 5);
  }

  function corFaixaClasse(classe) {
    return Utils.corFaixa(classe || 'faixa-nao-conf');
  }

  function parseFaixaMinimo(label) {
    var txt = String(label || '').trim();
    var min = percentFromText(txt);
    return txt.indexOf('<') === 0 ? null : min;
  }

  function buildRegua(rows) {
    var cols = ['I', 'J', 'K', 'L', 'M'];
    return cols.map(function (col, idx) {
      var label = (((rows[4] || {})[col]) || '').trim();
      var pontos = numberFromText(((rows[5] || {})[col]) || '');
      return {
        idx: idx,
        label: label || ('Faixa ' + (idx + 1)),
        minimo: parseFaixaMinimo(label),
        pontos: pontos == null ? 0 : pontos,
        classe: faixaClassePorIndice(idx)
      };
    }).filter(function (item) {
      return item.label || item.pontos !== null;
    });
  }

  function calcFaixaMonitoramento(regua, valor) {
    if (valor == null || isNaN(valor) || !regua.length) {
      return { label: 'Sem faixa', pontos: 0, classe: 'faixa-nao-conf', idx: 4 };
    }
    var i;
    for (i = 0; i < regua.length; i++) {
      if (regua[i].minimo != null && valor >= regua[i].minimo) {
        return {
          label: regua[i].label,
          pontos: regua[i].pontos,
          classe: regua[i].classe,
          idx: regua[i].idx
        };
      }
    }
    var fallback = regua[regua.length - 1];
    return {
      label: fallback.label,
      pontos: fallback.pontos,
      classe: fallback.classe,
      idx: fallback.idx
    };
  }

  function aplicarFaixaAoBloco(bloco, indice, regua) {
    var faixa = calcFaixaMonitoramento(regua, indice);
    return {
      indice: indice,
      faixaLabel: faixa.label,
      faixaClasse: faixa.classe,
      pontos: faixa.pontos,
      totalPossibilidade: bloco.totalPossibilidade,
      totalRealizado: bloco.totalRealizado,
      linhas: bloco.linhas
    };
  }

  function deriveCasa(empresa, conta, definicao) {
    var casasPorConta = (definicao && definicao.casasPorConta) || {};
    if (casasPorConta[conta]) return casasPorConta[conta];
    var txt = normalizarTexto(empresa);
    if (txt.indexOf('inga') >= 0) return 'Inga';
    if (txt.indexOf('vegrande') >= 0) return 'Vegrande';
    if (txt.indexOf('assis diesel') >= 0) return 'Assis Diesel';
    return (empresa || '').split('|')[0].replace(/\b(ltda|sa|s\/a)\b/gi, '').trim() || 'Sem casa';
  }

  function resolveFilialMonitoramento(conta, nomePlanilha, definicao) {
    var filiais = Store.getArray('filiais');
    var contaTxt = String(conta || '').trim();
    var aliasFilial = (definicao && definicao.aliasesFilial) || {};
    var nomeBusca = aliasFilial[contaTxt] || nomePlanilha || '';
    var filial = filiais.find(function (f) { return String(f.conta || '').trim() === contaTxt; });
    if (filial) return filial;
    var normalizado = normalizarTexto(nomeBusca);
    filial = filiais.find(function (f) { return normalizarTexto(f.nome || '') === normalizado; });
    if (filial) return filial;
    filial = filiais.find(function (f) { return normalizarTexto(f.nome || '').indexOf(normalizado) >= 0 || normalizado.indexOf(normalizarTexto(f.nome || '')) >= 0; });
    return filial || null;
  }

  function inflateZipEntry(data, method) {
    if (method === 0) return Promise.resolve(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
    if (method !== 8 || typeof DecompressionStream === 'undefined') {
      return Promise.reject(new Error('Formato XLSX nao suportado neste navegador.'));
    }
    var stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(stream).arrayBuffer();
  }

  function readZipText(buffer, entryName) {
    var bytes = new Uint8Array(buffer);
    var view = new DataView(buffer);
    var decoder = new TextDecoder('utf-8');
    var eocd = -1, i;
    for (i = bytes.length - 22; i >= 0; i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return Promise.reject(new Error('Arquivo XLSX invalido.'));
    var total = view.getUint16(eocd + 10, true);
    var offset = view.getUint32(eocd + 16, true);

    for (i = 0; i < total; i++) {
      if (view.getUint32(offset, true) !== 0x02014b50) break;
      var method = view.getUint16(offset + 10, true);
      var compSize = view.getUint32(offset + 20, true);
      var nameLen = view.getUint16(offset + 28, true);
      var extraLen = view.getUint16(offset + 30, true);
      var commentLen = view.getUint16(offset + 32, true);
      var localOffset = view.getUint32(offset + 42, true);
      var name = decoder.decode(bytes.slice(offset + 46, offset + 46 + nameLen));

      if (name === entryName) {
        var localNameLen = view.getUint16(localOffset + 26, true);
        var localExtraLen = view.getUint16(localOffset + 28, true);
        var start = localOffset + 30 + localNameLen + localExtraLen;
        return inflateZipEntry(bytes.slice(start, start + compSize), method).then(function (outBuffer) {
          return decoder.decode(new Uint8Array(outBuffer));
        });
      }
      offset += 46 + nameLen + extraLen + commentLen;
    }
    return Promise.reject(new Error('Entrada nao encontrada no XLSX: ' + entryName));
  }

  function parseSharedStrings(xmlText) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlText || '<sst/>', 'application/xml');
    var out = [];
    Array.prototype.forEach.call(doc.getElementsByTagName('si'), function (si) {
      var text = '';
      Array.prototype.forEach.call(si.getElementsByTagName('t'), function (t) { text += t.textContent || ''; });
      out.push(text);
    });
    return out;
  }

  function parseWorksheetMap(xmlText, shared) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(xmlText, 'application/xml');
    var rows = {};
    Array.prototype.forEach.call(doc.getElementsByTagName('row'), function (rowNode) {
      var rowNum = parseInt(rowNode.getAttribute('r') || '0', 10);
      var cells = {};
      Array.prototype.forEach.call(rowNode.getElementsByTagName('c'), function (cell) {
        var ref = cell.getAttribute('r') || '';
        var col = ref.replace(/\d/g, '');
        var type = cell.getAttribute('t');
        var vNode = cell.getElementsByTagName('v')[0];
        var value = vNode ? (vNode.textContent || '') : '';
        if (type === 's') value = shared[parseInt(value, 10)] || '';
        else if (type === 'inlineStr') value = cell.textContent || '';
        cells[col] = value;
      });
      rows[rowNum] = cells;
    });
    return rows;
  }

  function parseHeaderLinha(texto) {
    var raw = String(texto || '').trim();
    var match = raw.match(/^([0-9A-Z]+)\s*-\s*(.*?)\s*\|\s*(.*)$/);
    if (!match) return null;
    return {
      conta: match[1].trim(),
      nomePlanilha: match[2].trim(),
      empresa: match[3].trim()
    };
  }

  function parseResumoIndices(texto) {
    var raw = String(texto || '').trim();
    var nums = raw.match(/([\d.,]+)%/g) || [];
    return {
      semanal: nums[0] ? percentFromText(nums[0]) : null,
      acumulado: nums[1] ? percentFromText(nums[1]) : null
    };
  }

  function parseSecao(rows, startRow, regua) {
    var linhas = [];
    var r = startRow + 2;
    while (rows[r] && String((rows[r].A || '')).trim()) {
      if (String(rows[r].A || '').trim().toUpperCase() === 'TOTAL') break;
      linhas.push({
        nome: String(rows[r].A || '').trim(),
        possibilidade: numberFromText(rows[r].B),
        realizado: numberFromText(rows[r].C),
        peso: String(rows[r].D || '').trim(),
        possibilidadePeso: numberFromText(rows[r].E),
        realizadoPeso: numberFromText(rows[r].F)
      });
      r++;
    }
    var totalRow = rows[r] || {};
    var indiceRow = rows[r + 1] || {};
    var indice = percentFromText(indiceRow.E || indiceRow.H || indiceRow.A);
    var faixa = calcFaixaMonitoramento(regua, indice);
    return {
      linhas: linhas,
      totalPossibilidade: numberFromText(totalRow.E),
      totalRealizado: numberFromText(totalRow.F),
      indice: indice,
      faixaLabel: faixa.label,
      faixaClasse: faixa.classe,
      pontos: faixa.pontos,
      nextRow: r + 2
    };
  }

  function parseWorkbook(buffer, definicao) {
    return Promise.all([
      readZipText(buffer, 'xl/sharedStrings.xml').catch(function () { return ''; }),
      readZipText(buffer, 'xl/worksheets/sheet1.xml'),
      readZipText(buffer, 'xl/worksheets/sheet2.xml').catch(function () { return ''; })
    ]).then(function (parts) {
      var shared = parseSharedStrings(parts[0]);
      var sheet1 = parseWorksheetMap(parts[1], shared);
      var sheet2 = parts[2] ? parseWorksheetMap(parts[2], shared) : {};
      var regua = buildRegua(sheet1);
      var titulo = ((sheet1[1] || {}).A || '').trim();
      var atualiza = ((sheet1[1] || {}).H || '').trim();
      var semanaTexto = ((sheet1[3] || {}).B || '').trim();
      var acumuladoTexto = ((sheet1[4] || {}).B || '').trim();
      var semanaDatas = (semanaTexto.match(/(\d{2}\/\d{2}\/\d{4}).*?(\d{2}\/\d{2}\/\d{4})/) || []);
      var semanaInicio = semanaDatas[1] ? parseDateBr(semanaDatas[1]) : '';
      var semanaFim = semanaDatas[2] ? parseDateBr(semanaDatas[2]) : '';
      var atualizadoEm = parseDateBr(atualiza);
      var acumuladoAte = parseDateBr(acumuladoTexto);
      var rankingPorConta = {};
      var rowNums2 = Object.keys(sheet2).map(function (n) { return Number(n); }).sort(function (a, b) { return a - b; });
      rowNums2.forEach(function (rowNum) {
        if (rowNum < 3) return;
        var linha = sheet2[rowNum] || {};
        var info = parseHeaderLinha(linha.A);
        if (!info) return;
        rankingPorConta[info.conta] = {
          posicao: rowNum - 2,
          indice: percentFromText(linha.B)
        };
      });

      var registros = [];
      var rowNums = Object.keys(sheet1).map(function (n) { return Number(n); }).sort(function (a, b) { return a - b; });
      var i;
      for (i = 0; i < rowNums.length; i++) {
        var rowNum = rowNums[i];
        var header = parseHeaderLinha((sheet1[rowNum] || {}).A);
        if (!header) continue;
        var resumo = parseResumoIndices((sheet1[rowNum] || {}).H);
        var filial = resolveFilialMonitoramento(header.conta, header.nomePlanilha, definicao);
        var semanalBase = parseSecao(sheet1, rowNum + 1, regua);
        var acumuladoBase = parseSecao(sheet1, semanalBase.nextRow + 1, regua);
        var semanalIndice = resumo.semanal != null ? resumo.semanal : semanalBase.indice;
        var acumuladoIndice = resumo.acumulado != null ? resumo.acumulado : acumuladoBase.indice;
        var semanal = aplicarFaixaAoBloco(semanalBase, semanalIndice, regua);
        var acumulado = aplicarFaixaAoBloco(acumuladoBase, acumuladoIndice, regua);
        var rank = rankingPorConta[header.conta] || {};
        registros.push({
          id: Utils.uid(),
          acompanhamentoId: definicao.id,
          acompanhamentoNome: definicao.nome,
          acompId: definicao.id,
          acompNome: definicao.nome,
          segmento: definicao.segmento,
          setor: definicao.setor,
          tipoLayout: definicao.tipoLayout || 'sistematica-vendas',
          parserTipo: definicao.parserTipo || 'sistematica-vendas',
          periodicidadeLabel: definicao.periodicidadeLabel || 'Semanal + acumulado',
          semanaInicio: semanaInicio,
          semanaFim: semanaFim,
          acumuladoAte: acumuladoAte,
          atualizadoEm: atualizadoEm,
          periodo: {
            inicio: semanaInicio,
            fim: semanaFim,
            acumuladoAte: acumuladoAte,
            atualizadoEm: atualizadoEm,
            label: displayDate(semanaInicio) + ' a ' + displayDate(semanaFim) + ' · Acum. ' + displayDate(acumuladoAte)
          },
          periodoTitulo: titulo,
          arquivoNome: '',
          importadoEm: Utils.isoNow(),
          filialId: filial ? filial.id : '',
          conta: header.conta,
          filialNome: filial ? filial.nome : header.nomePlanilha,
          filialNomeOrigem: header.nomePlanilha,
          empresa: header.empresa,
          casa: deriveCasa(header.empresa, header.conta, definicao),
          ranking: {
            posicao: rank.posicao || null,
            indice: rank.indice != null ? rank.indice : resumo.acumulado
          },
          rankingAcumulado: rank.posicao || null,
          rankingIndice: rank.indice != null ? rank.indice : acumuladoIndice,
          semanal: semanal,
          acumulado: acumulado,
          detalhes: {
            semanal: semanal,
            acumulado: acumulado
          },
          regua: regua
        });
      }

      if (registros.length && !registros.some(function (item) { return item.rankingAcumulado != null; })) {
        registros.slice().sort(function (a, b) {
          return (b.acumulado.indice || 0) - (a.acumulado.indice || 0);
        }).forEach(function (item, idx) {
          item.rankingAcumulado = idx + 1;
          item.rankingIndice = item.acumulado.indice;
          item.ranking = {
            posicao: idx + 1,
            indice: item.acumulado.indice
          };
        });
      }

      return {
        titulo: titulo,
        semanaInicio: semanaInicio,
        semanaFim: semanaFim,
        acumuladoAte: acumuladoAte,
        atualizadoEm: atualizadoEm,
        regua: regua,
        registros: registros
      };
    });
  }

  function buildImportMeta(fileName, definicao, dados) {
    return {
      id: Utils.uid(),
      acompanhamentoId: definicao.id,
      acompanhamentoNome: definicao.nome,
      acompId: definicao.id,
      acompNome: definicao.nome,
      tipoLayout: definicao.tipoLayout || 'sistematica-vendas',
      parserTipo: definicao.parserTipo || 'sistematica-vendas',
      periodicidadeLabel: definicao.periodicidadeLabel || 'Semanal + acumulado',
      arquivoNome: fileName,
      semanaInicio: dados.semanaInicio,
      semanaFim: dados.semanaFim,
      acumuladoAte: dados.acumuladoAte,
      atualizadoEmArquivo: dados.atualizadoEm,
      periodo: {
        inicio: dados.semanaInicio,
        fim: dados.semanaFim,
        acumuladoAte: dados.acumuladoAte,
        atualizadoEm: dados.atualizadoEm,
        label: displayDate(dados.semanaInicio) + ' a ' + displayDate(dados.semanaFim) + ' · Acum. ' + displayDate(dados.acumuladoAte)
      },
      importadoEm: Utils.isoNow(),
      totalFiliais: dados.registros.length,
      periodoKey: [dados.semanaInicio, dados.semanaFim, dados.acumuladoAte, definicao.id].join('|')
    };
  }

  function itemPlanoFromRegistro(record, definicao) {
    var periodo = record.periodo || {};
    return {
      segmento: Utils.labelSegmento(definicao.segmento),
      segmentoKey: definicao.segmento,
      setor: Utils.labelSetor(definicao.setor),
      setorKey: definicao.setor,
      acompanhamentoId: record.acompanhamentoId || record.acompId,
      acompanhamento: record.acompanhamentoNome || record.acompNome || definicao.nome,
      filialId: record.filialId,
      filial: record.filialNome,
      conta: record.conta,
      indicadorId: '',
      indicador: definicao.nome,
      competencia: periodo.label || (displayDate(periodo.inicio || record.semanaInicio) + ' a ' + displayDate(periodo.fim || record.semanaFim)),
      resultado: record.acumulado.indice,
      resultadoFormatado: fmtPct(record.acumulado.indice),
      unidade: '%',
      faixa: record.acumulado.faixaLabel,
      pontos: record.acumulado.pontos,
      evolucao: record.semanal.indice != null && record.acumulado.indice != null ? (record.semanal.indice - record.acumulado.indice) : '',
      variacaoPontos: record.semanal.pontos - record.acumulado.pontos,
      origem: 'monitoramento-semanal',
      casa: record.casa,
      ranking: record.rankingAcumulado,
      semanal: record.semanal,
      acumulado: record.acumulado,
      tipoLayout: record.tipoLayout || definicao.tipoLayout || '',
      periodicidadeLabel: record.periodicidadeLabel || definicao.periodicidadeLabel || '',
      semanaInicio: periodo.inicio || record.semanaInicio,
      semanaFim: periodo.fim || record.semanaFim,
      acumuladoAte: periodo.acumuladoAte || record.acumuladoAte
    };
  }

  function contextoPlanoMonitoramento(definicao, registros, agrupamento, motivo) {
    var itens = registros.map(function (record) {
      return itemPlanoFromRegistro(record, definicao);
    });
    var mediaAcum = 0;
    var mediaPts = 0;
    if (itens.length) {
      mediaAcum = itens.reduce(function (s, i) { return s + (Number(i.acumulado && i.acumulado.indice || 0)); }, 0) / itens.length;
      mediaPts = itens.reduce(function (s, i) { return s + (Number(i.acumulado && i.acumulado.pontos || 0)); }, 0) / itens.length;
    }
    var first = itens[0] || {};
    return {
      acompanhamentoId: definicao.id,
      acompanhamentoNome: definicao.nome,
      indicadorId: '',
      indicadorNome: definicao.nome,
      resultadoAtual: itens.length === 1 ? (first.acumulado ? first.acumulado.indice : '') : mediaAcum,
      metaAtual: '',
      unidade: '%',
      faixaAtual: itens.length === 1 ? (first.acumulado ? first.acumulado.faixaLabel : '') : '',
      pontosAtual: itens.length === 1 ? (first.acumulado ? first.acumulado.pontos : 0) : mediaPts,
      proximaFaixa: '',
      proximoResultado: '',
      pontosAlvo: itens.length === 1 ? (first.acumulado ? first.acumulado.pontos : 0) : mediaPts,
      filialId: itens.length === 1 ? first.filialId : '',
      filialNome: itens.length === 1 ? first.filial : '',
      agrupamento: agrupamento,
      origem: 'monitoramento-semanal',
      motivo: motivo || '',
      periodoSemanal: itens.length ? (first.competencia || (displayDate(itens[0].semanaInicio) + ' a ' + displayDate(itens[0].semanaFim))) : '',
      acumuladoAte: itens.length ? displayDate(first.acumuladoAte) : '',
      itens: itens
    };
  }

  function savePlanosCriados(planos) {
    if (!planos || !planos.length) return;
    var all = Store.getArray('planos');
    planos.forEach(function (plano) { all.push(plano); });
    Store.setArray('planos', all);
  }

  function openPlanoMonitoramento(definicao, registros, onDone) {
    if (!registros.length) {
      UI.Toast.warning('Selecione pelo menos uma filial no recorte.');
      return;
    }
    var multiplos = registros.length > 1;
    UI.Modal.open({
      title: multiplos ? 'Plano do recorte' : 'Plano da filial',
      size: 'modal-lg',
      body: '<div style="display:flex;flex-direction:column;gap:12px;">'
        + '<div class="card card-sm" style="padding:12px;background:var(--surface-alt);border-color:var(--border);">'
        + '<div style="font-size:0.78rem;color:var(--text-muted);font-weight:800;text-transform:uppercase;letter-spacing:0.06em;">Recorte atual</div>'
        + '<div style="margin-top:6px;font-size:0.95rem;font-weight:700;">' + safeHtml(definicao.nome) + '</div>'
        + '<div class="text-sm text-muted" style="margin-top:4px;">' + registros.length + ' filial(is) selecionada(s)</div>'
        + '</div>'
        + (multiplos ? '<div class="form-group"><label class="form-label">Modo de criacao</label>'
        + '<select class="form-control" id="ms-plan-mode"><option value="consolidado">Um plano consolidado</option><option value="filial">Dividir por filial</option></select></div>' : '')
        + '<div class="form-group"><label class="form-label">O que fazer? *</label><input class="form-control" id="ms-plan-oque" placeholder="Ex: Corrigir inconsistencias da sistematica"></div>'
        + '<div class="form-group"><label class="form-label">Por que?</label><textarea class="form-control" id="ms-plan-porque" rows="2" placeholder="Contexto do problema ou oportunidade">Acompanhamento operacional da fabrica para ' + safeHtml(definicao.nome) + '.</textarea></div>'
        + '<div class="form-group"><label class="form-label">Como?</label><textarea class="form-control" id="ms-plan-como" rows="2" placeholder="Abordagem de trabalho"></textarea></div>'
        + '<div style="display:grid;grid-template-columns:1fr 180px;gap:10px;">'
        + '<div class="form-group" style="margin:0;"><label class="form-label">Responsavel</label><input class="form-control" id="ms-plan-quem" placeholder="Nome ou cargo"></div>'
        + '<div class="form-group" style="margin:0;"><label class="form-label">Prazo</label><input type="date" class="form-control" id="ms-plan-prazo" value="' + Utils.today() + '"></div>'
        + '</div>'
        + '</div>',
      footer: '<button class="btn btn-secondary" id="ms-plan-cancel">Fechar</button><button class="btn btn-primary" id="ms-plan-save">Salvar Plano</button>'
    });

    setTimeout(function () {
      var btnCancel = document.getElementById('ms-plan-cancel');
      var btnSave = document.getElementById('ms-plan-save');
      if (btnCancel) btnCancel.onclick = function () { UI.Modal.close(); };
      if (btnSave) btnSave.onclick = function () {
        var oque = (document.getElementById('ms-plan-oque').value || '').trim();
        if (!oque) {
          UI.Toast.error('Preencha o campo "O que fazer?".');
          return;
        }
        var porque = document.getElementById('ms-plan-porque').value || '';
        var como = document.getElementById('ms-plan-como').value || '';
        var responsavel = document.getElementById('ms-plan-quem').value || '';
        var prazo = document.getElementById('ms-plan-prazo').value || '';
        var modo = multiplos ? (document.getElementById('ms-plan-mode').value || 'consolidado') : 'filial';
        var criados = [];
        if (modo === 'consolidado') {
          criados.push({
            id: Utils.uid(),
            filialId: '',
            segmento: definicao.segmento,
            setor: definicao.setor,
            indicadorId: '',
            oque: oque,
            porque: porque,
            como: como,
            quem: responsavel,
            responsavel: responsavel,
            prazo: prazo,
            status: 'aberto',
            atividades: [],
            comentarios: [],
            criadoEm: Utils.isoNow(),
            atualizadoEm: Utils.isoNow(),
            contextoPlano: contextoPlanoMonitoramento(definicao, registros, 'consolidado', porque)
          });
        } else {
          registros.forEach(function (record) {
            criados.push({
              id: Utils.uid(),
              filialId: record.filialId,
              segmento: definicao.segmento,
              setor: definicao.setor,
              indicadorId: '',
              oque: oque,
              porque: porque,
              como: como,
              quem: responsavel,
              responsavel: responsavel,
              prazo: prazo,
              status: 'aberto',
              atividades: [],
              comentarios: [],
              criadoEm: Utils.isoNow(),
              atualizadoEm: Utils.isoNow(),
              contextoPlano: contextoPlanoMonitoramento(definicao, [record], 'filial', porque)
            });
          });
        }
        savePlanosCriados(criados);
        UI.Modal.close();
        Utils.abrirPlanoCriado(criados, { onClose: function () { if (typeof onDone === 'function') onDone(); } });
      };
    }, 0);
  }

  function mediaValores(registros, tipo) {
    if (!registros.length) return null;
    return registros.reduce(function (sum, item) {
      return sum + (Number(((item[tipo] || {}).indice) || 0));
    }, 0) / registros.length;
  }

  function renderReguaHtml(regua) {
    return '<div class="ms-ruler">' + regua.map(function (faixa) {
      var cor = corFaixaClasse(faixa.classe);
      return '<span class="ms-ruler-chip" style="background:' + cor.bg + ';border-color:' + cor.border + ';color:' + cor.text + ';">'
        + safeHtml(faixa.label) + ' Â· ' + safeHtml(fmtNumero(faixa.pontos)) + ' pts</span>';
    }).join('') + '</div>';
  }

  function detalheFilialModal(record, definicao, onRefresh) {
    function secaoTabela(titulo, bloco) {
      return '<div class="ms-detail-card">'
        + '<div class="ms-detail-card-head"><div><strong>' + safeHtml(titulo) + '</strong><span>' + safeHtml(bloco.faixaLabel) + ' Â· ' + safeHtml(fmtNumero(bloco.pontos)) + ' pts</span></div>'
        + '<div class="ms-detail-big">' + safeHtml(fmtPct(bloco.indice)) + '</div></div>'
        + '<div class="ms-detail-totals">'
        + '<div><span>Possibilidade</span><strong>' + safeHtml(fmtNumero(bloco.totalPossibilidade)) + '</strong></div>'
        + '<div><span>Realizado</span><strong>' + safeHtml(fmtNumero(bloco.totalRealizado)) + '</strong></div>'
        + '</div>'
        + '<div class="table-wrap"><table><thead><tr><th>Linha</th><th>Poss.</th><th>Real.</th><th>Peso</th><th>Poss. x Peso</th><th>Real. x Peso</th></tr></thead><tbody>'
        + bloco.linhas.map(function (linha) {
          return '<tr><td><strong>' + safeHtml(linha.nome) + '</strong></td><td>' + safeHtml(fmtNumero(linha.possibilidade)) + '</td><td>' + safeHtml(fmtNumero(linha.realizado)) + '</td><td>' + safeHtml(linha.peso || 'â€”') + '</td><td>' + safeHtml(fmtNumero(linha.possibilidadePeso)) + '</td><td>' + safeHtml(fmtNumero(linha.realizadoPeso)) + '</td></tr>';
        }).join('')
        + '</tbody></table></div></div>';
    }

    UI.Modal.open({
      title: definicao.nome + ' - ' + record.filialNome,
      size: 'modal-xl',
      body: '<div class="ms-detail-shell">'
        + '<section class="ms-detail-hero">'
        + '<div class="ms-detail-hero-block"><span>Filial</span><strong>' + safeHtml(record.filialNome) + '</strong><small>' + safeHtml(record.conta) + ' Â· ' + safeHtml(record.casa) + '</small></div>'
        + '<div class="ms-detail-hero-block"><span>Semanal</span><strong>' + safeHtml(fmtPct(record.semanal.indice)) + '</strong><small>' + safeHtml(record.semanal.faixaLabel) + ' Â· ' + safeHtml(fmtNumero(record.semanal.pontos)) + ' pts</small></div>'
        + '<div class="ms-detail-hero-block"><span>Acumulado</span><strong>' + safeHtml(fmtPct(record.acumulado.indice)) + '</strong><small>' + safeHtml(record.acumulado.faixaLabel) + ' Â· ' + safeHtml(fmtNumero(record.acumulado.pontos)) + ' pts</small></div>'
        + '<div class="ms-detail-hero-block"><span>Ranking</span><strong>' + safeHtml(record.rankingAcumulado != null ? '#' + record.rankingAcumulado : 'â€”') + '</strong><small>Atualizado em ' + safeHtml(displayDate(record.atualizadoEm)) + '</small></div>'
        + '</section>'
        + renderReguaHtml(record.regua || [])
        + '<section class="ms-detail-grid">'
        + secaoTabela('Semanal', record.semanal)
        + secaoTabela('Acumulado', record.acumulado)
        + '</section></div>',
      footer: '<button class="btn btn-secondary" id="ms-det-filial">Abrir Filial</button><button class="btn btn-primary" id="ms-det-plan">+ Plano</button><button class="btn btn-ghost" id="ms-det-close">Fechar</button>'
    });
    setTimeout(function () {
      var btnClose = document.getElementById('ms-det-close');
      var btnPlan = document.getElementById('ms-det-plan');
      var btnFilial = document.getElementById('ms-det-filial');
      if (btnClose) btnClose.onclick = function () { UI.Modal.close(); };
      if (btnFilial) btnFilial.onclick = function () {
        UI.Modal.close();
        Router.goto('filiais', record.filialId);
      };
      if (btnPlan) btnPlan.onclick = function () {
        UI.Modal.close();
        openPlanoMonitoramento(definicao, [record], onRefresh);
      };
    }, 0);
  }

  window.Pages['monitoramento-semanal'] = {
    render: function (container) {
      var msCfg = getCfgAcompanhamentos();
      var state = {
        selectedId: msCfg.selectedId,
        periodo: '',
        filialId: '',
        view: 'painel',
        modo: 'semanal',
        focoId: '',
        formPeriodo: '',
        formFilialId: ''
      };
      var E = Utils.esc;

      function getDefinicoes() {
        return getCfgAcompanhamentos().definicoes.slice().sort(function (a, b) {
          return Number(a.ordem || 0) - Number(b.ordem || 0);
        }).filter(function (item) {
          return item.ativo !== false;
        });
      }

      function getDefAtual() {
        var defs = getDefinicoes();
        var atual = defs.find(function (item) { return item.id === state.selectedId; });
        if (!atual && defs[0]) {
          state.selectedId = defs[0].id;
          atual = defs[0];
        }
        return atual || null;
      }

      function getTodosRegistros() {
        return getAcompanhamentosRegistros();
      }

      function getRegistrosDef() {
        var def = getDefAtual();
        if (!def) return [];
        return getTodosRegistros().filter(function (item) {
          return (item.acompanhamentoId || item.acompId) === def.id;
        });
      }

      function getImportacoesDef() {
        var def = getDefAtual();
        if (!def) return [];
        return getAcompanhamentosImportacoes()
          .filter(function (item) { return (item.acompanhamentoId || item.acompId) === def.id; })
          .sort(function (a, b) { return (b.importadoEm || '') > (a.importadoEm || '') ? 1 : -1; });
      }

      function getPeriodos() {
        var vistos = {};
        var periodos = [];
        getRegistrosDef().forEach(function (item) {
          var key = periodoKey(item);
          var periodo = item.periodo || {};
          if (vistos[key]) return;
          vistos[key] = true;
          periodos.push({
            value: key,
            label: periodo.label || (displayDate(periodo.inicio || item.semanaInicio) + ' a ' + displayDate(periodo.fim || item.semanaFim) + ' Â· Acum. ' + displayDate(periodo.acumuladoAte || item.acumuladoAte))
          });
        });
        return periodos.sort(function (a, b) { return a.value < b.value ? 1 : -1; });
      }

      function getRegistrosPeriodo() {
        var rows = getRegistrosDef();
        if (!state.periodo) {
          var periodos = getPeriodos();
          state.periodo = periodos[0] ? periodos[0].value : '';
          state.formPeriodo = state.periodo;
        }
        if (state.periodo) rows = rows.filter(function (item) { return periodoKey(item) === state.periodo; });
        if (state.filialId) rows = rows.filter(function (item) { return item.filialId === state.filialId; });
        rows = rows.slice().sort(function (a, b) {
          return (a.rankingAcumulado || 999) - (b.rankingAcumulado || 999);
        });
        return rows;
      }

      function optionsPeriodosHtml() {
        return getPeriodos().map(function (periodo) {
          return '<option value="' + E(periodo.value) + '"' + (periodo.value === (state.formPeriodo || state.periodo) ? ' selected' : '') + '>' + E(periodo.label) + '</option>';
        }).join('');
      }

      function optionsFilialHtml(rows) {
        return '<option value="">Todas</option>' + rows.map(function (row) {
          return '<option value="' + E(row.filialId) + '"' + (row.filialId === state.formFilialId ? ' selected' : '') + '>' + E(row.filialNome) + '</option>';
        }).join('');
      }

      function getRegistroFoco(rows) {
        var foco = rows.find(function (item) { return item.id === state.focoId; });
        if (!foco && rows[0]) {
          state.focoId = rows[0].id;
          foco = rows[0];
        }
        return foco || null;
      }

      function getLinha(bloco, nomes) {
        var linhas = bloco && bloco.linhas ? bloco.linhas : [];
        var linha = null;
        nomes.forEach(function (nome) {
          if (linha) return;
          linha = linhas.find(function (item) { return normalizarTexto(item.nome) === normalizarTexto(nome); });
        });
        return linha || null;
      }

      function renderLinhaResumoCard(label, linha) {
        var pct = linha && linha.possibilidade ? Math.max(0, Math.min(100, ((Number(linha.realizado || 0) / Number(linha.possibilidade || 0)) * 100))) : 0;
        return '<div class="ms-stat-card">'
          + '<span>' + E(label) + '</span>'
          + '<strong>' + E(linha ? (fmtNumero(linha.realizado) + '/' + fmtNumero(linha.possibilidade)) : '—') + '</strong>'
          + '<div class="ms-stat-track"><i style="width:' + pct + '%"></i></div>'
          + '</div>';
      }

      function renderBadges(bloco, row) {
        var cor = corFaixaClasse(bloco.faixaClasse);
        return '<div class="ms-score-badges-row">'
          + '<span class="ms-score-badge"><i class="ms-score-dot" style="background:' + cor.border + ';"></i>' + E(bloco.faixaLabel || 'Sem faixa') + '</span>'
          + '<span class="ms-score-badge"><i class="ms-score-dot" style="background:var(--primary);"></i>' + E(fmtNumero(bloco.pontos)) + ' pts</span>'
          + '<span class="ms-score-badge"><i class="ms-score-dot" style="background:var(--success);"></i>Ranking ' + E(row.rankingAcumulado != null ? ('#' + row.rankingAcumulado) : '—') + '</span>'
          + '</div>';
      }

      function renderComparativo(bloco) {
        var linhas = (bloco && bloco.linhas ? bloco.linhas : []).slice(0, 6);
        return '<div class="ms-compare-card"><div class="ms-panel-card-title">PxP vs RxP</div>'
          + linhas.map(function (linha) {
            var max = Math.max(Number(linha.possibilidadePeso || 0), Number(linha.realizadoPeso || 0), 1);
            var pp = Math.max(0, Math.min(100, (Number(linha.possibilidadePeso || 0) / max) * 100));
            var rp = Math.max(0, Math.min(100, (Number(linha.realizadoPeso || 0) / max) * 100));
            return '<div class="ms-compare-row"><span>' + E(linha.nome) + '</span><div class="ms-compare-bars"><i class="pp" style="width:' + pp + '%"></i><i class="rp" style="width:' + rp + '%"></i></div></div>';
          }).join('')
          + '<div class="ms-compare-legend"><span><i class="pp"></i> PxP</span><span><i class="rp"></i> RxP</span></div></div>';
      }

      function renderTabelaDetalhe(bloco) {
        return '<div class="ms-panel-card ms-panel-table"><div class="table-wrap"><table><thead><tr><th>Categoria</th><th>Possibilidade</th><th>Realizado</th><th>Peso</th><th>PxP</th><th>RxP</th></tr></thead><tbody>'
          + (bloco.linhas || []).map(function (linha) {
            return '<tr><td><strong>' + E(linha.nome) + '</strong></td><td>' + E(fmtNumero(linha.possibilidade)) + '</td><td>' + E(fmtNumero(linha.realizado)) + '</td><td>' + E(linha.peso || '—') + '</td><td>' + E(fmtNumero(linha.possibilidadePeso)) + '</td><td>' + E(fmtNumero(linha.realizadoPeso)) + '</td></tr>';
          }).join('')
          + '<tr class="ms-total-row"><td><strong>Total</strong></td><td><strong>' + E(fmtNumero(bloco.totalPossibilidade)) + '</strong></td><td><strong>' + E(fmtNumero(bloco.totalRealizado)) + '</strong></td><td></td><td><strong>' + E(fmtNumero((bloco.linhas || []).reduce(function (s, linha) { return s + Number(linha.possibilidadePeso || 0); }, 0))) + '</strong></td><td><strong>' + E(fmtNumero((bloco.linhas || []).reduce(function (s, linha) { return s + Number(linha.realizadoPeso || 0); }, 0))) + '</strong></td></tr>'
          + '</tbody></table></div></div>';
      }

      function renderFiliaisRail(rows, foco) {
        return '<aside class="ms-sidebar ms-anim">'
          + '<div class="ms-sidebar-title">Cidades</div>'
          + rows.slice().sort(function (a, b) {
            return (a.rankingAcumulado || 999) - (b.rankingAcumulado || 999);
          }).map(function (row) {
            return '<button class="ms-city-card ms-anim' + (foco && foco.id === row.id ? ' active' : '') + '" data-id="' + E(row.id) + '">'
              + '<div class="ms-city-top"><div><div class="ms-city-name">' + E(row.filialNome) + '</div><div class="ms-city-meta">' + E(row.casa || '—') + '</div></div><div class="ms-city-score">' + E(fmtPct(row.acumulado.indice)) + '</div></div>'
              + '<div class="ms-city-progress"><div class="ms-city-progress-fill" style="width:' + Math.max(0, Math.min(100, Number(row.acumulado.indice || 0))) + '%;"></div></div>'
              + '</button>';
          }).join('')
          + '</aside>';
      }

      function renderPainel(row, importAtual) {
        if (!row) {
          return '<div class="card">' + UI.emptyState({ icon: '📈', title: 'Selecione uma filial', desc: 'Escolha uma filial no recorte para ver o acompanhamento.' }) + '</div>';
        }
        var bloco = state.modo === 'acumulado' ? row.acumulado : row.semanal;
        var periodo = row.periodo || {};
        var visitas = getLinha(bloco, ['Visitas']);
        var perdidas = getLinha(bloco, ['Venda Perdida', 'Venda Perdida*']);
        var propostas = getLinha(bloco, ['Propostas', '(Evolucoes)', '(Evoluções)']);
        var progresso = Math.max(0, Math.min(100, Number(bloco.indice || 0)));
        return '<section class="ms-main-panel">'
          + '<div class="ms-panel-top">'
          + '<div class="ms-mode-switch"><button class="ms-mode-btn' + (state.modo === 'semanal' ? ' active' : '') + '" id="btn-ms-modo-semanal">[ Semanal (' + E(displayDate(periodo.inicio || row.semanaInicio)) + ' a ' + E(displayDate(periodo.fim || row.semanaFim)) + ') ]</button><button class="ms-mode-btn' + (state.modo === 'acumulado' ? ' active' : '') + '" id="btn-ms-modo-acumulado">[ Acumulado ]</button></div>'
          + '<div class="ms-panel-actions"><button class="btn btn-ghost btn-sm btn-ms-det" data-id="' + E(row.id) + '">Detalhe</button><button class="btn btn-secondary btn-sm btn-ms-plan" data-id="' + E(row.id) + '">+ Plano</button></div>'
          + '</div>'
          + renderBadges(bloco, row)
          + '<div class="ms-panel-grid">'
          + '<div class="ms-panel-main-card"><div class="ms-gauge" style="--pct:' + progresso + '%"><div class="ms-gauge-inner"><strong>' + E(trimDecimal(Utils.fmt(progresso, 1))) + '%</strong></div></div><div class="ms-panel-main-copy"><span>Indice de desempenho</span><strong>' + E(state.modo === 'acumulado' ? 'Acumulado' : 'Semanal') + '</strong><small>' + E(row.filialNome) + ' · ' + E(row.casa || '—') + ' · ' + E(bloco.faixaLabel) + ' · ' + E(fmtNumero(bloco.pontos)) + ' pts</small></div></div>'
          + renderLinhaResumoCard('Visitas', visitas)
          + renderLinhaResumoCard('Vendas Perdidas', perdidas)
          + renderLinhaResumoCard('Propostas', propostas)
          + '</div>'
          + '<div class="ms-panel-bottom">'
          + renderTabelaDetalhe(bloco)
          + renderComparativo(bloco)
          + '</div>'
          + '<div class="ms-panel-footer"><div class="ms-panel-note">Resumo ' + E(state.modo === 'acumulado' ? 'Acumulado' : 'Semanal') + ': indice ' + E(fmtPct(bloco.indice)) + '</div><div class="ms-panel-note alt">Atualizado em ' + E(importAtual ? displayDate(importAtual.importadoEm.slice(0, 10)) : '—') + '</div></div>'
          + '</section>';
      }

      function renderRanking(rows) {
        if (!rows.length) {
          return '<div class="card">' + UI.emptyState({ icon: 'ðŸ“Š', title: 'Sem ranking neste recorte', desc: 'Importe a planilha ou ajuste os filtros para ver o ranking.' }) + '</div>';
        }
        var rankingRows = rows.slice().sort(function (a, b) {
          return (a.rankingAcumulado || 999) - (b.rankingAcumulado || 999);
        });
        return '<div class="table-wrap ms-ranking-wrap ms-anim"><table class="ms-ranking-table"><thead><tr><th>Pos.</th><th>Filial</th><th>Cidade</th><th>Casa</th><th>Acumulado</th><th>Pontos</th><th>Faixa</th><th>Semanal</th><th></th></tr></thead><tbody>'
          + rankingRows.map(function (row) {
            var corAcu = corFaixaClasse(row.acumulado.faixaClasse);
            return '<tr>'
              + '<td><span class="ms-rank-pos">' + E(row.rankingAcumulado != null ? ('#' + row.rankingAcumulado) : '—') + '</span></td>'
              + '<td><div class="ms-filial-cell"><strong>' + E(row.filialNome) + '</strong><span>' + E(row.conta) + '</span></div></td>'
              + '<td>' + E(row.filialNome) + '</td>'
              + '<td>' + E(row.casa || '—') + '</td>'
              + '<td><span class="ms-value-chip" style="background:' + corAcu.bg + ';border-color:' + corAcu.border + ';color:' + corAcu.text + ';">' + E(fmtPct(row.acumulado.indice)) + '</span></td>'
              + '<td><strong>' + E(fmtNumero(row.acumulado.pontos)) + '</strong> pts</td>'
              + '<td><span class="faixa-pill ' + E(row.acumulado.faixaClasse) + '">' + E(row.acumulado.faixaLabel) + '</span></td>'
              + '<td>' + E(fmtPct(row.semanal.indice)) + '</td>'
              + '<td><div class="ms-row-actions"><button class="btn btn-ghost btn-sm btn-ms-det" data-id="' + E(row.id) + '">Detalhe</button><button class="btn btn-secondary btn-sm btn-ms-plan" data-id="' + E(row.id) + '">+ Plano</button></div></td>'
              + '</tr>';
          }).join('')
          + '</tbody></table></div>';
      }

      function bindTabela(rows) {
        container.querySelectorAll('.ms-city-card').forEach(function (btn) {
          btn.onclick = function () {
            state.focoId = btn.dataset.id;
            var foco = rows.find(function (item) { return item.id === btn.dataset.id; });
            state.filialId = foco ? foco.filialId : state.filialId;
            state.formFilialId = state.filialId;
            draw();
          };
        });
        container.querySelectorAll('.btn-ms-det').forEach(function (btn) {
          btn.onclick = function () {
            var row = rows.find(function (item) { return item.id === btn.dataset.id; });
            var def = getDefAtual();
            if (row && def) detalheFilialModal(row, def, draw);
          };
        });
        container.querySelectorAll('.btn-ms-plan').forEach(function (btn) {
          btn.onclick = function () {
            var row = rows.find(function (item) { return item.id === btn.dataset.id; });
            var def = getDefAtual();
            if (row && def) openPlanoMonitoramento(def, [row], draw);
          };
        });
      }

      function importarArquivo(file) {
        var def = getDefAtual();
        if (!def || !file) return;
        var reader = new FileReader();
        reader.onload = function () {
          parseWorkbook(reader.result, def).then(function (dados) {
            var imports = getAcompanhamentosImportacoes();
            var registros = getAcompanhamentosRegistros();
            var periodo = dados.periodo || {};
            var pKey = [periodo.inicio || dados.semanaInicio, periodo.fim || dados.semanaFim, periodo.acumuladoAte || dados.acumuladoAte, def.id].join('|');
            imports = imports.filter(function (item) { return item.periodoKey !== pKey; });
            registros = registros.filter(function (item) { return periodoKey(item) !== pKey; });
            var meta = buildImportMeta(file.name, def, dados);
            imports.unshift(meta);
            dados.registros.forEach(function (item) {
              item.arquivoNome = file.name;
              item.importadoEm = meta.importadoEm;
            });
            registros = registros.concat(dados.registros);
            setAcompanhamentosImportacoes(imports);
            setAcompanhamentosRegistros(registros);
            state.periodo = meta.periodoKey;
            UI.Toast.success(dados.registros.length + ' filiais importadas em Acompanhamentos.');
            draw();
          }).catch(function (err) {
            console.error(err);
            UI.Toast.error('Nao foi possivel importar a planilha do acompanhamento.');
          });
        };
        reader.onerror = function () {
          UI.Toast.error('Falha ao ler o arquivo selecionado.');
        };
        reader.readAsArrayBuffer(file);
      }

      function draw() {
        var defs = getDefinicoes();
        var def = getDefAtual();
        var imports = getImportacoesDef();
        var todosRegistros = getRegistrosDef();
        if (!state.formPeriodo) state.formPeriodo = state.periodo;
        if (!state.formFilialId) state.formFilialId = state.filialId;
        var rows = getRegistrosPeriodo();
        var importAtual = imports[0] || null;

        container.innerHTML = '<div class="monitoramento-page" id="ms-page-root"></div>';
        var pageRoot = document.getElementById('ms-page-root');
        pageRoot.innerHTML = '<div class="ms-head card">'
          + '<div><div class="page-context-copy"><span class="page-context-kicker">Gestao</span><h2 class="page-context-title">Acompanhamentos</h2><p class="page-context-text">' + E(def ? def.nome : 'Acompanhamento') + '</p></div></div>'
          + '<div class="ms-head-actions"><select id="ms-def" class="form-control">' + defs.map(function (item) {
            return '<option value="' + E(item.id) + '"' + (item.id === state.selectedId ? ' selected' : '') + '>' + E(item.nome) + '</option>';
          }).join('') + '</select>'
          + '<button class="btn btn-secondary" id="btn-ms-config">ConfiguraÃ§Ãµes</button>'
          + '<button class="btn btn-primary" id="btn-ms-import">Importar planilha</button>'
          + '<input type="file" id="ms-file" accept=".xlsx,.xls" style="display:none" />'
          + '</div></div>';

        if (!def) {
          pageRoot.insertAdjacentHTML('beforeend', '<div class="card">' + UI.emptyState({ icon: 'ðŸ“ˆ', title: 'Nenhum acompanhamento ativo', desc: 'Ative um acompanhamento em Configuracoes.' }) + '</div>');
          return;
        }

        if (!todosRegistros.length) {
          pageRoot.insertAdjacentHTML('beforeend', '<div class="card">'
            + UI.emptyState({ icon: 'ðŸ“¤', title: 'Nenhuma planilha importada', desc: 'Importe a planilha do acompanhamento para comecar.' })
            + '<div class="empty-action" style="margin-top:12px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;"><button class="btn btn-primary" id="btn-ms-import-empty">Importar planilha</button><a href="#/configuracoes" class="btn btn-secondary">Abrir ConfiguraÃ§Ãµes</a></div></div>');
        } else {
          var foco = getRegistroFoco(rows);
          pageRoot.insertAdjacentHTML('beforeend', '<div class="ms-filter-section ms-anim">'
            + '<div class="ms-filter-group"><label class="ms-filter-label">Periodo</label><select class="ms-dropdown" id="ms-period">' + optionsPeriodosHtml() + '</select></div>'
            + '<div class="ms-filter-group"><label class="ms-filter-label">Filial</label><select class="ms-dropdown" id="ms-filial">' + optionsFilialHtml(todosRegistros) + '</select></div>'
            + '<button class="btn ms-btn-apply" id="btn-ms-apply">Apply</button>'
            + '<button class="btn ms-btn-reset" id="btn-ms-reset">Reset</button>'
            + '<div class="ms-toolbar-actions"><div class="ms-view-switch"><button class="btn btn-sm ' + (state.view === 'painel' ? 'btn-primary' : 'btn-ghost') + '" id="btn-ms-view-panel">Painel</button><button class="btn btn-sm ' + (state.view === 'ranking' ? 'btn-primary' : 'btn-ghost') + '" id="btn-ms-view-rank">Ranking</button></div><button class="btn btn-secondary" id="btn-ms-plano-recorte">+ Plano</button></div>'
            + '</div>');

          if (foco && foco.regua && foco.regua.length) {
            pageRoot.insertAdjacentHTML('beforeend', '<div class="card ms-ruler-card"><div class="card-title" style="margin-bottom:10px;">Regua de pontos</div>' + renderReguaHtml(foco.regua) + '</div>');
          }
          pageRoot.insertAdjacentHTML('beforeend', state.view === 'ranking'
            ? renderRanking(rows)
            : '<main class="ms-dashboard-container">' + renderFiliaisRail(rows, foco) + renderPainel(foco, importAtual) + '</main>');
        }

        var btnImport = document.getElementById('btn-ms-import');
        var btnImportEmpty = document.getElementById('btn-ms-import-empty');
        var inputFile = document.getElementById('ms-file');
        if (btnImport) btnImport.onclick = function () { if (inputFile) inputFile.click(); };
        if (btnImportEmpty) btnImportEmpty.onclick = function () { if (inputFile) inputFile.click(); };
        if (inputFile) {
          inputFile.onchange = function () {
            if (this.files && this.files[0]) importarArquivo(this.files[0]);
            this.value = '';
          };
        }
        var selDef = document.getElementById('ms-def');
        if (selDef) selDef.onchange = function () {
          state.selectedId = this.value;
          msCfg = getCfgAcompanhamentos();
          msCfg.selectedId = state.selectedId;
          saveCfgAcompanhamentos(msCfg);
          state.periodo = '';
          state.filialId = '';
          state.formPeriodo = '';
          state.formFilialId = '';
          draw();
        };
        var btnCfg = document.getElementById('btn-ms-config');
        if (btnCfg) btnCfg.onclick = function () { Router.goto('configuracoes'); };
        var btnViewPanel = document.getElementById('btn-ms-view-panel');
        if (btnViewPanel) btnViewPanel.onclick = function () { state.view = 'painel'; draw(); };
        var btnViewRank = document.getElementById('btn-ms-view-rank');
        if (btnViewRank) btnViewRank.onclick = function () { state.view = 'ranking'; draw(); };
        var btnModoSemanal = document.getElementById('btn-ms-modo-semanal');
        if (btnModoSemanal) btnModoSemanal.onclick = function () { state.modo = 'semanal'; draw(); };
        var btnModoAcumulado = document.getElementById('btn-ms-modo-acumulado');
        if (btnModoAcumulado) btnModoAcumulado.onclick = function () { state.modo = 'acumulado'; draw(); };
        var selPeriodo = document.getElementById('ms-period');
        if (selPeriodo) selPeriodo.onchange = function () { state.formPeriodo = this.value; };
        var selFilial = document.getElementById('ms-filial');
        if (selFilial) selFilial.onchange = function () { state.formFilialId = this.value; };
        var btnApply = document.getElementById('btn-ms-apply');
        if (btnApply) btnApply.onclick = function () {
          state.periodo = state.formPeriodo || state.periodo;
          state.filialId = state.formFilialId || '';
          if (state.filialId) {
            var foco = rows.find(function (item) { return item.filialId === state.filialId; });
            state.focoId = foco ? foco.id : '';
          } else {
            state.focoId = '';
          }
          draw();
        };
        var btnReset = document.getElementById('btn-ms-reset');
        if (btnReset) btnReset.onclick = function () {
          var periodos = getPeriodos();
          state.periodo = periodos[0] ? periodos[0].value : '';
          state.formPeriodo = state.periodo;
          state.filialId = '';
          state.formFilialId = '';
          state.focoId = '';
          draw();
        };
        var btnPlanoRecorte = document.getElementById('btn-ms-plano-recorte');
        if (btnPlanoRecorte) btnPlanoRecorte.onclick = function () {
          var defAtual = getDefAtual();
          var registros = getRegistrosPeriodo();
          if (defAtual) openPlanoMonitoramento(defAtual, registros, draw);
        };
        bindTabela(rows);
      }

      draw();
    }
  };
})();

