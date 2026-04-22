// =====================================================
// IMPORTAÇÕES — Etapa 8
// =====================================================
(function () {
  window.Pages = window.Pages || {};

  // ── Definição dos contextos de importação ─────────
  var CONTEXTOS = [
    {
      id: 'lancamentos',
      label: 'Lançamentos',
      icon: '📊',
      desc: 'Resultados de indicadores por concessionário em formato largo',
      colunas: [
        { key: 'filialId', label: 'Concessionário (conta - nome - cidade)', obrigatorio: true  }
      ]
    },
    {
      id: 'alertas',
      label: 'Alertas',
      icon: '🔔',
      desc: 'Alertas de não conformidade por filial',
      colunas: [
        { key: 'filialId',  label: 'Filial (ID ou nome)', obrigatorio: true  },
        { key: 'nivel',     label: 'Nível (critico/atencao/informativo)', obrigatorio: true },
        { key: 'mensagem',  label: 'Mensagem',            obrigatorio: true  },
        { key: 'contexto',  label: 'Contexto',            obrigatorio: false },
        { key: 'tipo',      label: 'Tipo',                obrigatorio: false }
      ]
    },
    {
      id: 'planos',
      label: 'Planos de Ação',
      icon: '📝',
      desc: 'Planos 5W1H por filial e segmento',
      colunas: [
        { key: 'filialId',   label: 'Filial (ID ou nome)',    obrigatorio: true  },
        { key: 'segmento',   label: 'Segmento',               obrigatorio: true  },
        { key: 'setor',      label: 'Setor',                  obrigatorio: false },
        { key: 'oque',       label: 'O quê',                  obrigatorio: true  },
        { key: 'porque',     label: 'Por quê',                obrigatorio: false },
        { key: 'como',       label: 'Como',                   obrigatorio: false },
        { key: 'quem',       label: 'Quem',                   obrigatorio: false },
        { key: 'quando',     label: 'Quando',                 obrigatorio: false },
        { key: 'prazo',      label: 'Prazo (AAAA-MM-DD)',     obrigatorio: false },
        { key: 'status',     label: 'Status',                 obrigatorio: false }
      ]
    },
    {
      id: 'filiais',
      label: 'Filiais',
      icon: '🏢',
      desc: 'Cadastro de filiais',
      colunas: [
        { key: 'id',        label: 'ID',           obrigatorio: false },
        { key: 'nome',      label: 'Nome',         obrigatorio: true  },
        { key: 'conta',     label: 'Conta',        obrigatorio: false },
        { key: 'segmentos', label: 'Segmentos (separados por |)', obrigatorio: false },
        { key: 'setores',   label: 'Setores (separados por |)',   obrigatorio: false }
      ]
    },
    {
      id: 'contatos',
      label: 'Contatos',
      icon: '📇',
      desc: 'Contatos das filiais',
      colunas: [
        { key: 'filialId',  label: 'Filial (ID ou nome)', obrigatorio: true  },
        { key: 'nome',      label: 'Nome',                obrigatorio: true  },
        { key: 'cargo',     label: 'Cargo',               obrigatorio: false },
        { key: 'area',      label: 'Área',                obrigatorio: false },
        { key: 'telefone',  label: 'Telefone',            obrigatorio: false },
        { key: 'email',     label: 'E-mail',              obrigatorio: false }
      ]
    },
    {
      id: 'indicadores',
      label: 'Indicadores',
      icon: '📈',
      desc: 'Cadastro de indicadores de qualidade',
      colunas: [
        { key: 'id',       label: 'ID',               obrigatorio: false },
        { key: 'nome',     label: 'Nome',             obrigatorio: true  },
        { key: 'segmento', label: 'Segmento',         obrigatorio: true  },
        { key: 'setor',    label: 'Setor',            obrigatorio: true  },
        { key: 'tipo',     label: 'Tipo',             obrigatorio: false },
        { key: 'meta',     label: 'Meta',             obrigatorio: false },
        { key: 'unidade',  label: 'Unidade',          obrigatorio: false },
        { key: 'peso',     label: 'Peso',             obrigatorio: false }
      ]
    }
  ];

  // ── Parser CSV ────────────────────────────────────
  function parseCSV(text) {
    text = text.trim();
    if (!text) return [];
    // detecta separador
    var sep = '\t';
    var firstLine = text.split('\n')[0];
    if (firstLine.indexOf(';') > firstLine.indexOf('\t')) sep = ';';
    else if (firstLine.indexOf(',') > -1 && firstLine.indexOf(';') === -1 && firstLine.indexOf('\t') === -1) sep = ',';

    var rows = [];
    text.split('\n').forEach(function (line) {
      if (!line.trim()) return;
      var cells = [];
      var cur = '', inq = false;
      for (var i = 0; i < line.length; i++) {
        var c = line[i];
        if (c === '"') { inq = !inq; }
        else if (c === sep && !inq) { cells.push(cur.trim()); cur = ''; }
        else { cur += c; }
      }
      cells.push(cur.trim());
      rows.push(cells);
    });
    return rows;
  }

  function colIndexFromRef(ref) {
    var letters = String(ref || '').replace(/[^A-Z]/g, '');
    var n = 0;
    for (var i = 0; i < letters.length; i++) n = n * 26 + (letters.charCodeAt(i) - 64);
    return Math.max(0, n - 1);
  }

  function inflateZipEntry(data, method) {
    if (method === 0) return Promise.resolve(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
    if (method !== 8 || typeof DecompressionStream === 'undefined') {
      return Promise.reject(new Error('Formato XLSX não suportado neste navegador.'));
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
    if (eocd < 0) return Promise.reject(new Error('Arquivo XLSX inválido.'));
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
    return Promise.reject(new Error('Entrada não encontrada no XLSX: ' + entryName));
  }

  function parseXLSX(buffer) {
    return Promise.all([
      readZipText(buffer, 'xl/sharedStrings.xml').catch(function () { return ''; }),
      readZipText(buffer, 'xl/worksheets/sheet1.xml')
    ]).then(function (parts) {
      var parser = new DOMParser();
      var shared = [];
      if (parts[0]) {
        var ssDoc = parser.parseFromString(parts[0], 'application/xml');
        Array.prototype.forEach.call(ssDoc.getElementsByTagName('si'), function (si) {
          var text = '';
          Array.prototype.forEach.call(si.getElementsByTagName('t'), function (t) { text += t.textContent || ''; });
          shared.push(text);
        });
      }

      var sheetDoc = parser.parseFromString(parts[1], 'application/xml');
      var rows = [];
      Array.prototype.forEach.call(sheetDoc.getElementsByTagName('row'), function (rowNode) {
        var row = [];
        Array.prototype.forEach.call(rowNode.getElementsByTagName('c'), function (cell) {
          var idx = colIndexFromRef(cell.getAttribute('r'));
          var type = cell.getAttribute('t');
          var vNode = cell.getElementsByTagName('v')[0];
          var val = vNode ? (vNode.textContent || '') : '';
          if (type === 's') val = shared[parseInt(val, 10)] || '';
          else if (type === 'inlineStr') val = cell.textContent || '';
          row[idx] = val;
        });
        for (var j = 0; j < row.length; j++) if (row[j] === undefined) row[j] = '';
        rows.push(row);
      });
      return rows;
    });
  }

  function rowsToTSV(rows) {
    return rows.map(function (row) {
      return row.map(function (v) {
        return String(v == null ? '' : v).replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
      }).join('\t');
    }).join('\n');
  }

  // ── Resolvedores de ID ────────────────────────────
  function resolveFilialId(val) {
    var filiais = Store.getArray('filiais');
    var byId = filiais.find(function (f) { return f.id === val; });
    if (byId) return byId.id;
    var lower = val.toLowerCase();
    var byNome = filiais.find(function (f) { return f.nome.toLowerCase().indexOf(lower) >= 0; });
    return byNome ? byNome.id : val;
  }
  function resolveIndicadorId(val) {
    var inds = Store.getArray('indicadores');
    var byId = inds.find(function (i) { return i.id === val; });
    if (byId) return byId.id;
    var lower = val.toLowerCase();
    var byNome = inds.find(function (i) {
      return i.nome.toLowerCase().indexOf(lower) >= 0 ||
             (i.aliases || []).some(function (a) { return a.toLowerCase().indexOf(lower) >= 0; });
    });
    return byNome ? byNome.id : null;
  }

  function textoBusca(val) {
    var s = String(val == null ? '' : val).toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function compactoBusca(val) {
    return textoBusca(val).replace(/\s/g, '');
  }

  function tokensBusca(val) {
    var ignorar = ['a','ao','as','da','das','de','do','dos','e','em','o','os','meta','indice','taxa','minima','percentual','caminhao','caminhoes','onibus','vans'];
    var texto = textoBusca(val);
    if (!texto) return [];
    return texto.split(/\s+/).filter(function (t) {
      return t && ignorar.indexOf(t) < 0;
    });
  }

  function resolveFilialLancamento(val) {
    var raw = String(val == null ? '' : val).trim();
    if (!raw) return null;
    var filiais = Store.getArray('filiais');
    var compacto = compactoBusca(raw);
    var byId = filiais.find(function (f) { return compactoBusca(f.id) === compacto; });
    if (byId) return byId.id;
    var byConta = filiais.find(function (f) {
      return f.conta && compacto.indexOf(compactoBusca(f.conta)) >= 0;
    });
    if (byConta) return byConta.id;
    var byNome = filiais.find(function (f) {
      var nome = compactoBusca(f.nome);
      return compacto.indexOf(nome) >= 0 || nome.indexOf(compacto) >= 0;
    });
    return byNome ? byNome.id : null;
  }

  function resolveIndicadorLancamento(val) {
    var targetTokens = tokensBusca(val);
    if (targetTokens.length === 0) return null;
    var inds = Store.getArray('indicadores');
    var alvoTexto = textoBusca(val);
    var alvoCompacto = compactoBusca(val);
    var best = null, bestScore = -1;

    inds.forEach(function (ind) {
      if (ind.ativo === false) return;
      var candidato = (ind.codigo || '') + ' ' + (ind.nome || '') + ' ' + ((ind.aliases || []).join(' '));
      var candTokens = tokensBusca(candidato);
      var candCompacto = compactoBusca(candidato);
      var matches = 0;
      targetTokens.forEach(function (t) {
        if (candTokens.indexOf(t) >= 0) matches++;
      });
      var encaixeTexto = alvoCompacto && candCompacto && (alvoCompacto.indexOf(candCompacto) >= 0 || candCompacto.indexOf(alvoCompacto) >= 0);
      if (!encaixeTexto && matches < Math.min(2, targetTokens.length)) return;
      var score = matches * 10 - Math.max(0, candTokens.length - matches);
      if (encaixeTexto) score += 20;
      if (ind.segmento && alvoTexto.indexOf(textoBusca(ind.segmento)) >= 0) score += 3;
      if (ind.setor === 'vendas' && alvoTexto.indexOf('vendas') >= 0) score += 2;
      if (ind.setor === 'pos-vendas' && (alvoTexto.indexOf('pos vendas') >= 0 || alvoTexto.indexOf('pecas servicos') >= 0)) score += 2;
      if (score > bestScore) { best = ind; bestScore = score; }
    });

    return best ? best.id : resolveIndicadorId(String(val || ''));
  }

  function indicadorEhPercentual(ind) {
    return !!(ind && (ind.percentual === true || (ind.percentual !== false && ind.unidade === '%')));
  }

  function maiorReferenciaIndicador(ind) {
    var nums = [];
    if (ind && ind.meta != null && !isNaN(Number(ind.meta))) nums.push(Math.abs(Number(ind.meta)));
    (ind && ind.faixas || []).forEach(function (f) {
      if (f.minimo != null && !isNaN(Number(f.minimo))) nums.push(Math.abs(Number(f.minimo)));
      if (f.maximo != null && !isNaN(Number(f.maximo))) nums.push(Math.abs(Number(f.maximo)));
    });
    return nums.length > 0 ? Math.max.apply(null, nums) : 100;
  }

  function avisoEscalaLancamento(raw, resultado, ind, linha, header) {
    var txt = String(raw == null ? '' : raw).trim();
    if (!ind || resultado == null || isNaN(resultado)) return null;
    if (indicadorEhPercentual(ind)) {
      var ref = maiorReferenciaIndicador(ind);
      var limite = Math.max(150, ref * 3);
      if (resultado > limite) {
        return 'Aviso linha ' + linha + ', coluna "' + header + '": valor "' + txt + '" foi interpretado como ' + resultado + '%. Confira a escala do indicador "' + ind.nome + '".';
      }
    } else if (txt.indexOf('%') >= 0) {
      return 'Aviso linha ' + linha + ', coluna "' + header + '": valor tem %, mas o indicador "' + ind.nome + '" nao esta marcado como percentual.';
    }
    return null;
  }

  function parseResultadoLancamento(val, ind) {
    var txt = String(val == null ? '' : val).trim();
    if (!txt || txt === '-' || txt === '—') return null;
    var hasPercent = txt.indexOf('%') >= 0;
    txt = txt.replace(/\s/g, '').replace('%', '');
    if (txt.indexOf(',') >= 0) txt = txt.replace(/\./g, '').replace(',', '.');
    var num = parseFloat(txt);
    if (isNaN(num)) return NaN;
    if (indicadorEhPercentual(ind) && !hasPercent && num > 0 && num <= 2) num = num * 100;
    return num;
  }

  // ── Importadores por contexto ─────────────────────
  var importadores = {
    lancamentos: function (rows, mapa) {
      var ok = 0, erros = [], avisos = [];
      var lancamentos = Store.getArray('lancamentos');
      var inds = Store.getArray('indicadores');
      var competencia = mapa.competencia || '';
      var indicadorCols = mapa.indicadores || [];

      function salvar(filialId, ind, resultado) {
        var calc = Utils.calcPontuacao(resultado, ind);
        var idx = lancamentos.findIndex(function (l) {
          return l.filialId === filialId && l.indicadorId === ind.id && l.competencia === competencia;
        });
        var lanc = { id: idx >= 0 ? lancamentos[idx].id : Utils.uid(), filialId: filialId, indicadorId: ind.id,
          competencia: competencia, resultado: resultado, pontos: calc.pontos, faixa: calc.faixa,
          meta: ind.meta || 0, atingiuMeta: resultado >= (ind.meta || 0), importadoEm: Utils.isoNow() };
        if (idx >= 0) lancamentos[idx] = lanc; else lancamentos.push(lanc);
      }

      if (!competencia || !/^\d{4}-\d{2}$/.test(competencia)) {
        return { ok: 0, erros: ['Competência inválida ("' + competencia + '")'] };
      }
      if (indicadorCols.length === 0) {
        return { ok: 0, erros: ['Nenhuma coluna de indicador reconhecida.'] };
      }

      rows.forEach(function (row, i) {
        var filialRaw = row[mapa.filialId] || '';
        var filialId = resolveFilialLancamento(filialRaw);
        if (!filialId) { erros.push('Linha ' + (i+2) + ': concessionário não encontrado ("' + filialRaw + '")'); return; }

        indicadorCols.forEach(function (col) {
          var ind = inds.find(function (x) { return x.id === col.indicadorId; });
          var resultado = parseResultadoLancamento(row[col.index], ind);
          if (resultado === null) return;
          if (!ind) { erros.push('Coluna "' + col.header + '": indicador não encontrado'); return; }
          if (isNaN(resultado)) { erros.push('Linha ' + (i+2) + ', coluna "' + col.header + '": resultado inválido'); return; }
          var aviso = avisoEscalaLancamento(row[col.index], resultado, ind, i+2, col.header);
          if (aviso) avisos.push(aviso);
          salvar(filialId, ind, resultado);
          ok++;
        });
      });
      Store.setArray('lancamentos', lancamentos);
      return { ok: ok, erros: erros, avisos: avisos };
    },

    alertas: function (rows, mapa) {
      var ok = 0, erros = [];
      var alertas = Store.getArray('alertas');
      rows.forEach(function (row, i) {
        var filialId = resolveFilialId(row[mapa.filialId] || '');
        var nivel    = (row[mapa.nivel] || 'informativo').trim().toLowerCase();
        var mensagem = (row[mapa.mensagem] || '').trim();
        if (!mensagem) { erros.push('Linha ' + (i+2) + ': mensagem vazia'); return; }
        if (!['critico','atencao','informativo'].includes(nivel)) nivel = 'informativo';
        alertas.push({
          id: Utils.uid(), filialId: filialId, nivel: nivel, mensagem: mensagem,
          contexto: mapa.contexto !== undefined ? (row[mapa.contexto] || 'Importação') : 'Importação',
          tipo: mapa.tipo !== undefined ? (row[mapa.tipo] || 'geral') : 'geral',
          visto: false, criadoEm: Utils.isoNow()
        });
        ok++;
      });
      Store.setArray('alertas', alertas);
      if (typeof App !== 'undefined' && App.refreshAlertaBadge) App.refreshAlertaBadge();
      return { ok: ok, erros: erros };
    },

    planos: function (rows, mapa) {
      var ok = 0, erros = [];
      var planos = Store.getArray('planos');
      var cfg    = Store.getConfig();
      rows.forEach(function (row, i) {
        var filialId = resolveFilialId(row[mapa.filialId] || '');
        var oque     = (row[mapa.oque] || '').trim();
        var segmento = (row[mapa.segmento] || '').trim().toLowerCase().replace('ô','o').replace('â','a').replace('ã','a');
        if (!oque) { erros.push('Linha ' + (i+2) + ': campo "O quê" vazio'); return; }
        var segs = ['caminhoes','onibus','vans'];
        if (!segs.includes(segmento)) { erros.push('Linha ' + (i+2) + ': segmento inválido ("' + segmento + '")'); return; }
        planos.push({
          id: Utils.uid(), filialId: filialId, segmento: segmento,
          setor: mapa.setor !== undefined ? (row[mapa.setor] || 'vendas') : 'vendas',
          competencia: cfg.competenciaAtiva, oque: oque,
          porque: mapa.porque !== undefined ? (row[mapa.porque] || '') : '',
          como:   mapa.como   !== undefined ? (row[mapa.como]   || '') : '',
          quem:   mapa.quem   !== undefined ? (row[mapa.quem]   || '') : '',
          quando: mapa.quando !== undefined ? (row[mapa.quando] || '') : '',
          prazo:  mapa.prazo  !== undefined ? (row[mapa.prazo]  || '') : '',
          status: mapa.status !== undefined ? (row[mapa.status] || 'aberto') : 'aberto',
          criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
        });
        ok++;
      });
      Store.setArray('planos', planos);
      return { ok: ok, erros: erros };
    },

    filiais: function (rows, mapa) {
      var ok = 0, erros = [];
      var filiais = Store.getArray('filiais');
      rows.forEach(function (row, i) {
        var nome = (row[mapa.nome] || '').trim();
        if (!nome) { erros.push('Linha ' + (i+2) + ': nome vazio'); return; }
        var id   = (mapa.id !== undefined && row[mapa.id]) ? row[mapa.id].trim() : Utils.uid();
        var segs = mapa.segmentos !== undefined ? (row[mapa.segmentos] || '').split('|').map(function(s){return s.trim();}).filter(Boolean) : [];
        var sets = mapa.setores   !== undefined ? (row[mapa.setores]   || '').split('|').map(function(s){return s.trim();}).filter(Boolean) : [];
        var idx  = filiais.findIndex(function (f) { return f.id === id || f.nome.toLowerCase() === nome.toLowerCase(); });
        var filial = {
          id: idx >= 0 ? filiais[idx].id : id, nome: nome,
          conta: mapa.conta !== undefined ? (row[mapa.conta] || '') : '',
          segmentos: segs, setores: sets, ativo: true, observacoes: '',
          criadaEm: idx >= 0 ? filiais[idx].criadaEm : Utils.isoNow()
        };
        if (idx >= 0) filiais[idx] = filial; else filiais.push(filial);
        ok++;
      });
      Store.setArray('filiais', filiais);
      return { ok: ok, erros: erros };
    },

    contatos: function (rows, mapa) {
      var ok = 0, erros = [];
      var contatos = Store.getArray('contatos');
      rows.forEach(function (row, i) {
        var filialId = resolveFilialId(row[mapa.filialId] || '');
        var nome     = (row[mapa.nome] || '').trim();
        if (!nome) { erros.push('Linha ' + (i+2) + ': nome vazio'); return; }
        contatos.push({
          id: Utils.uid(), filialId: filialId, nome: nome,
          cargo:    mapa.cargo    !== undefined ? (row[mapa.cargo]    || '') : '',
          area:     mapa.area     !== undefined ? (row[mapa.area]     || '') : '',
          telefone: mapa.telefone !== undefined ? (row[mapa.telefone] || '') : '',
          email:    mapa.email    !== undefined ? (row[mapa.email]    || '') : '',
          principal: false, ativo: true
        });
        ok++;
      });
      Store.setArray('contatos', contatos);
      return { ok: ok, erros: erros };
    },

    indicadores: function (rows, mapa) {
      var ok = 0, erros = [];
      var inds = Store.getArray('indicadores');
      rows.forEach(function (row, i) {
        var nome     = (row[mapa.nome] || '').trim();
        var segmento = (row[mapa.segmento] || '').trim().toLowerCase();
        var setor    = (row[mapa.setor]    || '').trim().toLowerCase();
        if (!nome)     { erros.push('Linha ' + (i+2) + ': nome vazio'); return; }
        if (!segmento) { erros.push('Linha ' + (i+2) + ': segmento vazio'); return; }
        if (!setor)    { erros.push('Linha ' + (i+2) + ': setor vazio'); return; }
        var id  = (mapa.id !== undefined && row[mapa.id]) ? row[mapa.id].trim() : Utils.uid();
        var idx = inds.findIndex(function (x) { return x.id === id || x.nome.toLowerCase() === nome.toLowerCase(); });
        var ind = {
          id: idx >= 0 ? inds[idx].id : id, nome: nome, segmento: segmento, setor: setor, aliases: [],
          tipo:     mapa.tipo     !== undefined ? (row[mapa.tipo]    || 'real') : 'real',
          meta:     mapa.meta     !== undefined ? parseFloat((row[mapa.meta]    ||'0').replace(',','.')) || 0 : 0,
          unidade:  mapa.unidade  !== undefined ? (row[mapa.unidade] || 'pts') : 'pts',
          percentual: mapa.unidade !== undefined ? (String(row[mapa.unidade] || '').trim() === '%') : false,
          peso:     mapa.peso     !== undefined ? parseFloat((row[mapa.peso]    ||'1').replace(',','.')) || 1 : 1,
          ativo: true, ordem: inds.length + 1, faixas: idx >= 0 ? inds[idx].faixas : []
        };
        if (idx >= 0) inds[idx] = ind; else inds.push(ind);
        ok++;
      });
      Store.setArray('indicadores', inds);
      return { ok: ok, erros: erros };
    }
  };

  // ── Render principal ──────────────────────────────
  window.Pages['importacoes'] = {
    render: function (container) {
      renderStep1(container);
    }
  };

  // ── STEP 1: escolha do contexto ───────────────────
  function renderStep1(container) {
    var cards = CONTEXTOS.map(function (ctx) {
      return '<button class="btn-ctx" data-id="' + ctx.id + '" style="' +
        'display:flex;align-items:flex-start;gap:12px;padding:16px;border:2px solid var(--border);' +
        'border-radius:10px;background:var(--surface);cursor:pointer;text-align:left;width:100%;' +
        'transition:border-color .15s,box-shadow .15s">' +
        '<span style="font-size:1.8rem;line-height:1">' + ctx.icon + '</span>' +
        '<span>' +
        '<strong style="display:block;font-size:.95rem;margin-bottom:2px">' + Utils.esc(ctx.label) + '</strong>' +
        '<span style="font-size:.82rem;color:var(--text-muted)">' + Utils.esc(ctx.desc) + '</span>' +
        '</span>' +
        '</button>';
    }).join('');

    container.innerHTML =
      '<h2 style="margin:0 0 6px">Importação de Dados</h2>' +
      '<p style="color:var(--text-muted);margin:0 0 20px;font-size:.9rem">Selecione o tipo de dado que deseja importar:</p>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px">' +
      cards + '</div>';

    container.querySelectorAll('.btn-ctx').forEach(function (btn) {
      btn.addEventListener('mouseover', function () {
        btn.style.borderColor = 'var(--primary)';
        btn.style.boxShadow = '0 0 0 3px var(--primary-light,#dbeafe)';
      });
      btn.addEventListener('mouseout', function () {
        btn.style.borderColor = 'var(--border)';
        btn.style.boxShadow = 'none';
      });
      btn.onclick = function () {
        var ctx = CONTEXTOS.find(function (c) { return c.id === btn.dataset.id; });
        if (ctx) renderStep2(container, ctx);
      };
    });
  }

  // ── STEP 2: entrada de dados ──────────────────────
  function renderStep2(container, ctx) {
    var cfg = Store.getConfig();
    var competenciaPadrao = (cfg && cfg.competenciaAtiva) ? cfg.competenciaAtiva : Utils.today().slice(0, 7);
    var segOptsLanc = Utils.SEGMENTOS.map(function (s) { return '<option value="' + s.value + '">' + s.label + '</option>'; }).join('');
    var setorOptsLanc = Utils.SETORES.map(function (s) { return '<option value="' + s.value + '">' + s.label + '</option>'; }).join('');
    var lancamentosInfo = ctx.id === 'lancamentos'
      ? '<span class="badge badge-neutral">Uma coluna por indicador (ID ou nome)</span>'
      : '';
    var competenciaHtml = ctx.id === 'lancamentos'
      ? '<div class="card" style="margin-bottom:16px">' +
        '<h3 style="margin:0 0 12px;font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Competência</h3>' +
        '<div class="form-group" style="max-width:220px;margin:0"><label class="form-label">Mês dos lançamentos</label>' +
        '<input type="month" id="inp-competencia-lanc" class="form-control" value="' + Utils.esc(competenciaPadrao) + '"></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px">' +
        '<div class="form-group" style="margin:0"><label class="form-label">Segmento</label><select id="inp-seg-lanc" class="form-control"><option value="">Todos</option>' + segOptsLanc + '</select></div>' +
        '<div class="form-group" style="margin:0"><label class="form-label">Setor</label><select id="inp-setor-lanc" class="form-control"><option value="">Todos</option>' + setorOptsLanc + '</select></div>' +
        '</div>' +
        '<div class="text-xs text-muted" style="margin-top:8px">Use esse recorte para importar somente os indicadores do contexto. A filial será reconhecida por linha.</div>' +
        '</div>'
      : '';
    var fileLabel = ctx.id === 'lancamentos' ? '📂 Selecionar CSV / TSV / XLSX' : '📂 Selecionar CSV / TSV';
    var fileAccept = ctx.id === 'lancamentos' ? '.csv,.tsv,.txt,.xlsx' : '.csv,.tsv,.txt';

    container.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">' +
      '<button class="btn btn-outline btn-sm" id="btn-voltar-s1">← Voltar</button>' +
      '<h2 style="margin:0">' + ctx.icon + ' Importar ' + Utils.esc(ctx.label) + '</h2>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px">' +
      '<h3 style="margin:0 0 12px;font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Colunas esperadas</h3>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
      ctx.colunas.map(function (col) {
        return '<span class="badge ' + (col.obrigatorio ? 'badge-info' : 'badge-neutral') + '">' +
          Utils.esc(col.label) + (col.obrigatorio ? ' *' : '') + '</span>';
      }).join('') + lancamentosInfo +
      '</div>' +
      '<p style="color:var(--text-muted);font-size:.82rem;margin:8px 0 0">* Obrigatório</p>' +
      '</div>' +

      competenciaHtml +

      '<div class="card" style="margin-bottom:16px">' +
      '<h3 style="margin:0 0 12px;font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Carregar arquivo</h3>' +
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
      '<label class="btn btn-outline" style="cursor:pointer">' +
      fileLabel +
      '<input type="file" id="inp-file" accept="' + fileAccept + '" style="display:none"></label>' +
      '<span id="file-nome" style="color:var(--text-muted);font-size:.85rem">Nenhum arquivo selecionado</span>' +
      '</div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px">' +
      '<h3 style="margin:0 0 8px;font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Ou cole o conteúdo aqui</h3>' +
      '<textarea id="inp-paste" class="form-control" rows="6" ' +
      'placeholder="Cole o conteúdo CSV, TSV ou separado por ponto-e-vírgula...\nA primeira linha deve ser o cabeçalho."></textarea>' +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' +
      '<button class="btn btn-primary" id="btn-preview">👁 Visualizar Dados</button>' +
      '<button class="btn btn-ghost btn-sm" id="btn-modelo">⬇ Baixar modelo CSV</button>' +
      '</div>' +
      '</div>' +

      '<div id="step3-area"></div>';

    container.querySelector('#btn-voltar-s1').onclick = function () { renderStep1(container); };

    // Upload de arquivo
    var inpFile = container.querySelector('#inp-file');
    inpFile.onchange = function () {
      if (!inpFile.files[0]) return;
      container.querySelector('#file-nome').textContent = inpFile.files[0].name;
      if (ctx.id === 'lancamentos') {
        var compEl = container.querySelector('#inp-competencia-lanc');
        var segNome = '';
        var setorNome = '';
        var nomeNorm = textoBusca(inpFile.files[0].name);
        var meses = [
          ['janeiro', '01'], ['fevereiro', '02'], ['marco', '03'], ['abril', '04'],
          ['maio', '05'], ['junho', '06'], ['julho', '07'], ['agosto', '08'],
          ['setembro', '09'], ['outubro', '10'], ['novembro', '11'], ['dezembro', '12']
        ];
        var anoMatch = nomeNorm.match(/\b(20\d{2})\b/);
        if (compEl && anoMatch) {
          meses.forEach(function (m) {
            if (nomeNorm.indexOf(m[0]) >= 0) compEl.value = anoMatch[1] + '-' + m[1];
          });
        }
        if (nomeNorm.indexOf('caminhoes') >= 0 || nomeNorm.indexOf('caminhao') >= 0) segNome = 'caminhoes';
        else if (nomeNorm.indexOf('onibus') >= 0) segNome = 'onibus';
        else if (nomeNorm.indexOf('vans') >= 0) segNome = 'vans';
        if (nomeNorm.indexOf('pos vendas') >= 0 || nomeNorm.indexOf('pecas') >= 0 || nomeNorm.indexOf('servicos') >= 0) setorNome = 'pos-vendas';
        else if (nomeNorm.indexOf('vendas') >= 0) setorNome = 'vendas';
        if (segNome && container.querySelector('#inp-seg-lanc')) container.querySelector('#inp-seg-lanc').value = segNome;
        if (setorNome && container.querySelector('#inp-setor-lanc')) container.querySelector('#inp-setor-lanc').value = setorNome;
      }
      if (/\.xlsx$/i.test(inpFile.files[0].name)) {
        var readerXlsx = new FileReader();
        readerXlsx.onload = function (e) {
          parseXLSX(e.target.result).then(function (xlsxRows) {
            container.querySelector('#inp-paste').value = rowsToTSV(xlsxRows);
            UI.Toast.success('XLSX carregado. Confira o preview antes de importar.');
          }).catch(function (err) {
            UI.Toast.error(err && err.message ? err.message : 'Não foi possível ler o XLSX.');
          });
        };
        readerXlsx.readAsArrayBuffer(inpFile.files[0]);
        return;
      }
      var reader = new FileReader();
      reader.onload = function (e) {
        container.querySelector('#inp-paste').value = e.target.result;
      };
      reader.readAsText(inpFile.files[0], 'UTF-8');
    };

    // Modelo CSV
    container.querySelector('#btn-modelo').onclick = function () {
      function csvCell(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }
      var header = ctx.colunas.map(function (c) { return csvCell(c.label); }).join(';');
      var example = ctx.colunas.map(function () { return '""'; }).join(';');
      if (ctx.id === 'lancamentos') {
        var segModelo = (container.querySelector('#inp-seg-lanc') || {}).value || '';
        var setorModelo = (container.querySelector('#inp-setor-lanc') || {}).value || '';
        var indsModelo = Store.getArray('indicadores').filter(function (i) {
          return i.ativo !== false
            && (!segModelo || i.segmento === segModelo)
            && (!setorModelo || i.setor === setorModelo);
        })
          .sort(function (a, b) { return (a.ordem || 99) - (b.ordem || 99); });
        header = csvCell('CONCESSIONÁRIO') + ';' + indsModelo.map(function (i) { return csvCell(i.nome); }).join(';');
        example = csvCell('24249900 - INGÁ VEÍCULOS - MARINGÁ') + ';' + indsModelo.map(function () { return '""'; }).join(';');
      }
      var csv = '\uFEFF' + header + '\n' + example;
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url  = URL.createObjectURL(blob);
      var a    = document.createElement('a');
      a.href = url; a.download = 'modelo-' + ctx.id + '.csv'; a.click();
      URL.revokeObjectURL(url);
    };

    // Preview
    container.querySelector('#btn-preview').onclick = function () {
      var text = container.querySelector('#inp-paste').value.trim();
      if (!text) { UI.Toast.warning('Cole ou carregue um arquivo primeiro.'); return; }
      var competenciaLanc = '';
      if (ctx.id === 'lancamentos') {
        competenciaLanc = (container.querySelector('#inp-competencia-lanc') || {}).value || '';
        if (!/^\d{4}-\d{2}$/.test(competenciaLanc)) { UI.Toast.warning('Informe a competência dos lançamentos.'); return; }
      }
      var rows = parseCSV(text);
      if (rows.length < 2) { UI.Toast.warning('O arquivo precisa ter pelo menos 1 linha de cabeçalho e 1 de dados.'); return; }
      renderStep3(container.querySelector('#step3-area'), ctx, rows, competenciaLanc, {
        segmento: (container.querySelector('#inp-seg-lanc') || {}).value || '',
        setor: (container.querySelector('#inp-setor-lanc') || {}).value || ''
      });
    };
  }

  // ── STEP 3: preview + mapeamento + importar ───────
  function renderStep3(area, ctx, rows, competenciaLanc, contextoLanc) {
    var headers  = rows[0];
    var dataRows = rows.slice(1);
    contextoLanc = contextoLanc || {};

    // Mapeamento automático por similaridade de texto
    function automap(label) {
      var norm = compactoBusca;
      var nl = norm(label);
      var best = -1;
      headers.forEach(function (h, i) {
        var nh = norm(h);
        if (nh === nl || nh.indexOf(nl) >= 0 || nl.indexOf(nh) >= 0) best = i;
      });
      return best;
    }

    var defaultMapa = {};
    ctx.colunas.forEach(function (col) { defaultMapa[col.key] = automap(col.label); });

    var indsAtivosLanc = ctx.id === 'lancamentos'
      ? Store.getArray('indicadores').filter(function (i) {
        return i.ativo !== false
          && (!contextoLanc.segmento || i.segmento === contextoLanc.segmento)
          && (!contextoLanc.setor || i.setor === contextoLanc.setor);
      })
        .sort(function (a, b) { return (a.segmento || '').localeCompare(b.segmento || '') || (a.setor || '').localeCompare(b.setor || '') || (a.ordem || 99) - (b.ordem || 99); })
      : [];

    function colunasLancamento(mapa) {
      var usados = {};
      Object.keys(mapa).forEach(function (key) {
        if (mapa[key] !== undefined) usados[mapa[key]] = true;
      });
      return headers.map(function (header, idx) {
        var indicadorId = usados[idx] ? null : resolveIndicadorLancamento(header);
        if (indicadorId && !indsAtivosLanc.some(function (ind) { return ind.id === indicadorId; })) indicadorId = null;
        return { index: idx, header: header, indicadorId: indicadorId, usado: usados[idx] };
      }).filter(function (col) {
        return !col.usado;
      });
    }

    function montarIndicadoresLancamento(mapa) {
      var usados = {};
      Object.keys(mapa).forEach(function (key) {
        if (mapa[key] !== undefined) usados[mapa[key]] = true;
      });
      var manual = area.querySelectorAll ? area.querySelectorAll('.indicador-select') : [];
      if (manual && manual.length > 0) {
        var escolhidos = [];
        manual.forEach(function (sel) {
          var idx = parseInt(sel.dataset.index, 10);
          if (usados[idx] || !sel.value) return;
          escolhidos.push({ index: idx, header: headers[idx], indicadorId: sel.value });
        });
        return escolhidos;
      }
      return colunasLancamento(mapa).filter(function (col) {
        return col.indicadorId;
      });
    }

    function opcoesIndicadorLanc(selectedId) {
      return '<option value="">Ignorar coluna</option>' + indsAtivosLanc.map(function (ind) {
        return '<option value="' + ind.id + '"' + (ind.id === selectedId ? ' selected' : '') + '>' +
          Utils.esc(ind.nome) + ' - ' + Utils.esc(Utils.labelSegmento(ind.segmento)) + ' / ' + Utils.esc(Utils.labelSetor(ind.setor)) +
          '</option>';
      }).join('');
    }

    var indicadoresLanc = ctx.id === 'lancamentos' ? colunasLancamento(defaultMapa) : [];
    var indicadoresInfoHtml = '';
    if (ctx.id === 'lancamentos') {
      indicadoresInfoHtml =
        '<div class="card" style="margin-bottom:16px">' +
        '<h3 style="margin:0 0 10px;font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Indicadores detectados</h3>' +
        '<p style="color:var(--text-muted);font-size:.82rem;margin:0 0 10px">Competência: ' + Utils.esc(competenciaLanc) + '. Colunas sem indicador correspondente serão ignoradas.</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
        (indicadoresLanc.length > 0
          ? indicadoresLanc.map(function (col) { return '<span class="badge badge-info">' + Utils.esc(col.header) + '</span>'; }).join('')
          : '<span class="text-sm text-muted">Nenhuma coluna reconhecida.</span>') +
        '</div>' +
        '</div>';
    }

    if (ctx.id === 'lancamentos') {
      var reconhecidos = indicadoresLanc.filter(function (col) { return col.indicadorId; }).length;
      indicadoresInfoHtml =
        '<div class="card" style="margin-bottom:16px">' +
        '<h3 style="margin:0 0 10px;font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Revisao dos indicadores</h3>' +
        '<p style="color:var(--text-muted);font-size:.82rem;margin:0 0 10px">Competencia: ' + Utils.esc(competenciaLanc) + '. Contexto: ' + Utils.esc(contextoLanc.segmento ? Utils.labelSegmento(contextoLanc.segmento) : 'Todos os segmentos') + ' / ' + Utils.esc(contextoLanc.setor ? Utils.labelSetor(contextoLanc.setor) : 'Todos os setores') + '. Somente indicadores cadastrados e selecionados abaixo serao importados.</p>' +
        (indicadoresLanc.length > 0
          ? '<div style="color:var(--text-muted);font-size:.82rem;margin-bottom:10px">' + reconhecidos + ' sugestao(oes) encontrada(s). Colunas que nao forem indicadores podem ficar em "Ignorar coluna".</div>' +
            '<div style="overflow:auto"><table class="table" style="min-width:640px"><thead><tr><th>Coluna da planilha</th><th>Indicador cadastrado</th><th>Status</th></tr></thead><tbody>' +
            indicadoresLanc.map(function (col) {
              return '<tr>' +
                '<td>' + Utils.esc(col.header) + '</td>' +
                '<td><select class="form-control indicador-select" data-index="' + col.index + '">' + opcoesIndicadorLanc(col.indicadorId) + '</select></td>' +
                '<td>' + (col.indicadorId ? '<span class="badge badge-info">Sugestao</span>' : '<span class="badge badge-neutral">Nao reconhecido</span>') + '</td>' +
                '</tr>';
            }).join('') +
            '</tbody></table></div>'
          : '<span class="text-sm text-muted">Nenhuma coluna livre para indicador.</span>') +
        '</div>';
    }

    // Preview table (max 5 linhas)
    var previewRows = dataRows.slice(0, 5);
    var thCells = headers.map(function (h) { return '<th>' + Utils.esc(h) + '</th>'; }).join('');
    var tdRows  = previewRows.map(function (row) {
      return '<tr>' + row.map(function (c) { return '<td>' + Utils.esc(c) + '</td>'; }).join('') + '</tr>';
    }).join('');

    // Mapeamento selects
    var optsCols = '<option value="-1">(ignorar)</option>' + headers.map(function (h, i) {
      return '<option value="' + i + '">' + Utils.esc(h) + '</option>';
    }).join('');

    var mapaHtml = ctx.colunas.map(function (col) {
      var sel = '<select class="form-control mapa-select" data-key="' + col.key + '" style="max-width:220px">' +
        headers.map(function (h, i) {
          return '<option value="' + i + '"' + (defaultMapa[col.key] === i ? ' selected' : '') + '>' + Utils.esc(h) + '</option>';
        }).join('') +
        '<option value="-1"' + (defaultMapa[col.key] === -1 ? ' selected' : '') + '>(ignorar)</option>' +
        '</select>';
      return '<tr>' +
        '<td style="padding:6px 8px;font-size:.88rem">' + Utils.esc(col.label) + (col.obrigatorio ? ' <span style="color:var(--danger)">*</span>' : '') + '</td>' +
        '<td style="padding:6px 8px">' + sel + '</td>' +
        '</tr>';
    }).join('');
    var importBtnLabel = ctx.id === 'lancamentos'
      ? '⬆ Importar lançamentos'
      : '⬆ Importar ' + dataRows.length + ' registro(s)';

    area.innerHTML =
      '<div class="card" style="margin-bottom:16px;overflow:auto">' +
      '<h3 style="margin:0 0 10px;font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">' +
      'Preview — ' + dataRows.length + ' linha(s) detectada(s)' +
      (dataRows.length > 5 ? ' (mostrando 5)' : '') + '</h3>' +
      '<div style="overflow:auto"><table class="table" style="min-width:400px"><thead><tr>' + thCells + '</tr></thead>' +
      '<tbody>' + tdRows + '</tbody></table></div>' +
      '</div>' +

      '<div class="card" style="margin-bottom:16px">' +
      '<h3 style="margin:0 0 10px;font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Mapeamento de Colunas</h3>' +
      '<p style="color:var(--text-muted);font-size:.82rem;margin:0 0 10px">' +
      (ctx.id === 'lancamentos'
        ? 'Associe a coluna de concessionário. As demais colunas reconhecidas serão importadas como indicadores:'
        : 'Associe cada campo esperado à coluna do arquivo:') +
      '</p>' +
      '<table style="width:100%;border-collapse:collapse"><tbody>' + mapaHtml + '</tbody></table>' +
      '</div>' +

      indicadoresInfoHtml +

      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:24px">' +
      '<button class="btn btn-primary" id="btn-importar">' + importBtnLabel + '</button>' +
      '<button class="btn btn-outline" id="btn-cancelar-step3">Cancelar</button>' +
      '</div>' +

      '<div id="resultado-importacao"></div>';

    area.querySelector('#btn-cancelar-step3').onclick = function () {
      area.innerHTML = '';
    };

    area.querySelector('#btn-importar').onclick = function () {
      // Constrói mapa coluna → índice
      var mapa = {};
      area.querySelectorAll('.mapa-select').forEach(function (sel) {
        var idx = parseInt(sel.value, 10);
        if (idx >= 0) mapa[sel.dataset.key] = idx;
      });

      // Valida obrigatórios
      var faltando = ctx.colunas.filter(function (c) {
        return c.obrigatorio && mapa[c.key] === undefined;
      });
      if (faltando.length > 0) {
        UI.Toast.error('Campos obrigatórios não mapeados: ' + faltando.map(function(c){return c.label;}).join(', '));
        return;
      }

      // Converte rows para objetos com valores por índice
      var objRows = dataRows.map(function (row) {
        var obj = {};
        Object.keys(mapa).forEach(function (key) { obj[key] = row[mapa[key]] || ''; });
        return obj;
      });

      if (ctx.id === 'lancamentos') {
        mapa.competencia = competenciaLanc;
        mapa.segmento = contextoLanc.segmento || '';
        mapa.setor = contextoLanc.setor || '';
        mapa.indicadores = montarIndicadoresLancamento(mapa);
        if (mapa.indicadores.length === 0) {
          UI.Toast.error('Nenhuma coluna de indicador selecionada.');
          return;
        }
      }

      var resultado = importadores[ctx.id](ctx.id === 'lancamentos' ? dataRows : objRows, mapa);
      renderResultado(area.querySelector('#resultado-importacao'), resultado, ctx);
    };
  }

  // ── STEP 4: resultado ─────────────────────────────
  function renderResultado(el, resultado, ctx) {
    var erros = resultado.erros || [];
    var avisos = resultado.avisos || [];
    var sucesso = resultado.ok > 0;
    var cor     = erros.length === 0 && avisos.length === 0 ? 'var(--success)' : resultado.ok > 0 ? 'var(--warning)' : 'var(--danger)';
    var icon    = resultado.erros.length === 0 ? '✅' : resultado.ok > 0 ? '⚠️' : '❌';

    if (avisos.length > 0 && erros.length === 0) icon = '!';
    var errosHtml = '';
    if (erros.length > 0) {
      errosHtml = '<div style="margin-top:12px;max-height:200px;overflow-y:auto">' +
        erros.map(function (e) {
          return '<div style="padding:6px 10px;margin-bottom:4px;background:var(--surface-alt);border-left:3px solid var(--danger);border-radius:0 4px 4px 0;font-size:.85rem">' +
            Utils.esc(e) + '</div>';
        }).join('') + '</div>';
    }
    if (avisos.length > 0) {
      errosHtml += '<div style="margin-top:12px;max-height:220px;overflow-y:auto">' +
        avisos.map(function (a) {
          return '<div style="padding:6px 10px;margin-bottom:4px;background:var(--surface-alt);border-left:3px solid var(--warning);border-radius:0 4px 4px 0;font-size:.85rem">' +
            Utils.esc(a) + '</div>';
        }).join('') + '</div>';
    }

    el.innerHTML =
      '<div class="card" style="border-left:4px solid ' + cor + '">' +
      '<div style="display:flex;align-items:center;gap:12px">' +
      '<span style="font-size:2rem">' + icon + '</span>' +
      '<div>' +
      '<strong style="font-size:1rem">' + resultado.ok + ' registro(s) importado(s) com sucesso</strong>' +
      (erros.length > 0 ? '<div style="color:var(--danger);font-size:.88rem;margin-top:2px">' + erros.length + ' erro(s) encontrado(s)</div>' : '') +
      (avisos.length > 0 ? '<div style="color:var(--warning);font-size:.88rem;margin-top:2px">' + avisos.length + ' aviso(s) para conferir</div>' : '') +
      '</div>' +
      '</div>' +
      errosHtml +
      '</div>';

    if (sucesso) UI.Toast.success(resultado.ok + ' registro(s) importado(s)!');
    else UI.Toast.error('Nenhum registro importado.');
  }

})();
