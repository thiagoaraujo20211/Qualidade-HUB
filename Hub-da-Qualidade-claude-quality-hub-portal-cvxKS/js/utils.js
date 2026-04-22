// =====================================================
// UTILS — helpers globais (window.Utils)
// =====================================================
(function () {
  var MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

  function faixasValidasOrdenadas(indicador) {
    return (indicador.faixas || []).map(function (f, idx) {
      return { faixa: f, idx: idx };
    }).filter(function (item) {
      return item.faixa.minimo !== null && item.faixa.minimo !== undefined;
    }).sort(function (a, b) {
      var pa = Number(a.faixa.pontos || 0);
      var pb = Number(b.faixa.pontos || 0);
      if (pb !== pa) return pb - pa;
      return a.idx - b.idx;
    });
  }

  function resultadoNaFaixa(resultado, faixa) {
    var acima = resultado >= faixa.minimo;
    var abaixo = (faixa.maximo != null) ? resultado <= faixa.maximo : true;
    return acima && abaixo;
  }

  function nomeFaixa(faixa) {
    return faixa.label || faixa.faixa || 'sem-faixa';
  }

  function pontosFaixa(faixa) {
    return Number(faixa.pontos || 0);
  }

  function classeFaixa(faixa, pos) {
    if (faixa.faixa && /^faixa-\d+$/.test(faixa.faixa)) return faixa.faixa;
    return 'faixa-' + Math.min(pos + 1, 5);
  }

  window.Utils = {
    uid: function () {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    },

    formatCompetencia: function (ym) {
      if (!ym) return '—';
      var p = ym.split('-');
      return MESES[parseInt(p[1], 10) - 1] + '/' + p[0];
    },

    prevCompetencia: function (ym) {
      var p = ym.split('-'), y = parseInt(p[0]), m = parseInt(p[1]);
      m--; if (m < 1) { m = 12; y--; }
      return y + '-' + String(m).padStart(2, '0');
    },

    nextCompetencia: function (ym) {
      var p = ym.split('-'), y = parseInt(p[0]), m = parseInt(p[1]);
      m++; if (m > 12) { m = 1; y++; }
      return y + '-' + String(m).padStart(2, '0');
    },

    formatDate: function (iso) {
      if (!iso) return '—';
      var d = new Date(iso);
      return d.toLocaleDateString('pt-BR');
    },

    today: function () { return new Date().toISOString().slice(0, 10); },
    isoNow: function () { return new Date().toISOString(); },

    esc: function (str) {
      return String(str == null ? '' : str)
        .replace(/&/g,'&amp;').replace(/</g,'&lt;')
        .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    },

    fmt: function (v, d) {
      d = d == null ? 1 : d;
      if (v == null || isNaN(v)) return '—';
      return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
    },

    // --- Domínio ---
    SEGMENTOS: [
      { value: 'caminhoes', label: 'Caminhões' },
      { value: 'onibus',    label: 'Ônibus' },
      { value: 'vans',      label: 'Vans' }
    ],
    SETORES: [
      { value: 'vendas',     label: 'Vendas' },
      { value: 'pos-vendas', label: 'Pós-Vendas' }
    ],
    STATUS_PLANO: [
      { value: 'aberto',       label: 'Aberto',       css: 'badge-warning' },
      { value: 'em-andamento', label: 'Em Andamento', css: 'badge-info' },
      { value: 'aguardando',   label: 'Aguardando',   css: 'badge-neutral' },
      { value: 'concluido',    label: 'Concluído',    css: 'badge-success' },
    ],

    labelSegmento: function (v) {
      var m = { caminhoes:'Caminhões', onibus:'Ônibus', vans:'Vans' };
      return m[v] || v;
    },
    labelSetor: function (v) { return v === 'vendas' ? 'Vendas' : 'Pós-Vendas'; },
    labelFaixa: function (v) {
      var m = { ouro:'Ouro', prata:'Prata', bronze:'Bronze', 'sem-faixa':'Sem Faixa' };
      return m[v] || v;
    },
    cssFaixa: function (v) {
      var m = { ouro:'faixa-ouro', prata:'faixa-prata', bronze:'faixa-bronze', 'sem-faixa':'faixa-sem-faixa' };
      return m[v] || '';
    },
    cssStatusPlano: function (v) {
      var found = (window.Utils.STATUS_PLANO || []).find(function (s) { return s.value === v; });
      return found ? found.css : 'badge-neutral';
    },
    labelStatusPlano: function (v) {
      var found = (window.Utils.STATUS_PLANO || []).find(function (s) { return s.value === v; });
      return found ? found.label : v;
    },

    badgeSegmento: function (v) {
      var css = v === 'caminhoes' ? 'seg-caminhoes' : v === 'onibus' ? 'seg-onibus' : 'seg-vans';
      return '<span class="badge ' + css + '">' + this.labelSegmento(v) + '</span>';
    },
    badgeFaixa: function (v) {
      return '<span class="badge ' + this.cssFaixa(v) + '">' + this.labelFaixa(v) + '</span>';
    },
    badgeStatus: function (v) {
      return '<span class="badge ' + this.cssStatusPlano(v) + '">' + this.labelStatusPlano(v) + '</span>';
    },

    calcPontuacao: function (resultado, indicador) {
      if (!indicador || resultado == null) return { faixa: 'sem-faixa', pontos: 0 };
      var faixas = faixasValidasOrdenadas(indicador);
      if (faixas.length === 0) return { faixa: 'nao-configurado', pontos: 0 };
      for (var i = 0; i < faixas.length; i++) {
        var f = faixas[i].faixa;
        // Suporte a estrutura antiga (minimo+maximo) e nova (só minimo, sorted desc)
        if (resultadoNaFaixa(resultado, f)) return { faixa: nomeFaixa(f), pontos: pontosFaixa(f) };
      }
      var fallback = faixas[faixas.length - 1].faixa;
      return { faixa: nomeFaixa(fallback), pontos: pontosFaixa(fallback) };
    },

    exportCSV: function (filename, rows, columns) {
      var header = columns.map(function (c) { return '"' + c.label + '"'; }).join(';');
      var body = rows.map(function (row) {
        return columns.map(function (c) {
          var v = String(row[c.key] == null ? '' : row[c.key]).replace(/"/g, '""');
          return '"' + v + '"';
        }).join(';');
      }).join('\n');
      var csv = '\uFEFF' + header + '\n' + body;
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = filename; a.click();
      URL.revokeObjectURL(url);
    },

    copyToClipboard: function (text) {
      if (navigator.clipboard) return navigator.clipboard.writeText(text);
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta);
      ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      return Promise.resolve();
    },

    debounce: function (fn, ms) {
      var t;
      return function () {
        var args = arguments;
        clearTimeout(t);
        t = setTimeout(function () { fn.apply(null, args); }, ms || 200);
      };
    },

    optionsHtml: function (arr, selected, placeholder) {
      var opts = '';
      if (placeholder !== undefined) opts += '<option value="">' + this.esc(placeholder) + '</option>';
      arr.forEach(function (o) {
        opts += '<option value="' + o.value + '"' + (o.value === selected ? ' selected' : '') + '>' + o.label + '</option>';
      });
      return opts;
    },

    // --- Histórico mensal ---
    // Retorna entradas do histórico filtradas por filial + indicador, ordenadas por mês asc.
    historicoIndicador: function (filialId, indicadorId) {
      return Store.getArray('historico')
        .filter(function (h) { return h.filialId === filialId && h.indicadorId === indicadorId; })
        .sort(function (a, b) { return a.competencia > b.competencia ? 1 : -1; });
    },

    // Retorna todas as entradas de histórico de uma filial, ordenadas por mês asc.
    historicoFilial: function (filialId) {
      return Store.getArray('historico')
        .filter(function (h) { return h.filialId === filialId; })
        .sort(function (a, b) { return a.competencia > b.competencia ? 1 : -1; });
    },

    // Retorna array de { competencia, resultado } para sparkline/evolução.
    evolucaoIndicador: function (filialId, indicadorId) {
      return window.Utils.historicoIndicador(filialId, indicadorId)
        .map(function (h) { return { competencia: h.competencia, resultado: h.resultado }; });
    },

    ultimoLancamentoIndicador: function (filialId, indicadorId) {
      var hist = window.Utils.historicoIndicador(filialId, indicadorId);
      if (hist.length > 0) return hist[hist.length - 1];
      var lancs = Store.getArray('lancamentos')
        .filter(function (l) { return l.filialId === filialId && l.indicadorId === indicadorId; })
        .sort(function (a, b) { return a.competencia > b.competencia ? -1 : 1; });
      return lancs.length > 0 ? lancs[0] : null;
    },

    diffIndicador: function (filialId, indicadorId) {
      var ev = window.Utils.evolucaoIndicador(filialId, indicadorId);
      if (ev.length < 2) return null;
      return Number(ev[ev.length - 1].resultado || 0) - Number(ev[ev.length - 2].resultado || 0);
    },

    diffPontosIndicador: function (filialId, indicadorId, indicador) {
      var hist = window.Utils.historicoIndicador(filialId, indicadorId);
      if (hist.length < 2 || !indicador) return null;
      var atual = window.Utils.calcPontuacao(hist[hist.length - 1].resultado, indicador);
      var anterior = window.Utils.calcPontuacao(hist[hist.length - 2].resultado, indicador);
      return Number(atual.pontos || 0) - Number(anterior.pontos || 0);
    },

    buildContextoPlano: function (ctx) {
      ctx = ctx || {};
      var indicador = ctx.indicador || {};
      var filial = ctx.filial || {};
      var filialId = ctx.filialId || filial.id || '';
      var indicadorId = ctx.indicadorId || indicador.id || '';
      var filialNome = ctx.filialNome || filial.nome || '';
      var filialConta = ctx.conta || filial.conta || '';
      if ((!filialNome || !filialConta) && filialId) {
        var filialStore = Store.getArray('filiais').find(function (f) { return f.id === filialId; });
        if (filialStore) {
          filialNome = filialNome || filialStore.nome || '';
          filialConta = filialConta || filialStore.conta || '';
        }
      }
      var ultimo = ctx.ultimo || (filialId && indicadorId ? window.Utils.ultimoLancamentoIndicador(filialId, indicadorId) : null);
      var calc = ultimo && indicadorId ? window.Utils.calcPontuacao(ultimo.resultado, indicador) : null;
      var diff = filialId && indicadorId ? window.Utils.diffIndicador(filialId, indicadorId) : null;
      var diffPts = filialId && indicadorId ? window.Utils.diffPontosIndicador(filialId, indicadorId, indicador) : null;
      var resultadoFormatado = '';
      if (ultimo && ultimo.resultado != null && !isNaN(Number(ultimo.resultado))) {
        resultadoFormatado = window.Utils.fmt(Number(ultimo.resultado), 2).replace(/,0+$/, '').replace(/,([0-9]*?)0+$/, ',$1');
      }
      var item = {
        segmento: window.Utils.labelSegmento(indicador.segmento || ctx.segmento || ''),
        segmentoKey: indicador.segmento || ctx.segmento || '',
        setor: window.Utils.labelSetor(indicador.setor || ctx.setor || ''),
        setorKey: indicador.setor || ctx.setor || '',
        filialId: filialId,
        filial: filialNome,
        conta: filialConta,
        indicadorId: indicadorId,
        indicador: ctx.indicadorNome || indicador.nome || '',
        competencia: ultimo ? window.Utils.formatCompetencia(ultimo.competencia) : '',
        resultado: ultimo ? ultimo.resultado : '',
        resultadoFormatado: resultadoFormatado,
        unidade: indicador.unidade || ctx.unidade || '',
        meta: indicador.meta,
        faixa: calc ? calc.faixa : '',
        pontos: calc ? calc.pontos : 0,
        evolucao: diff === null ? '' : diff,
        variacaoPontos: diffPts === null ? '' : diffPts,
        origem: ctx.origem || ''
      };
      return {
        indicadorId: indicadorId,
        indicadorNome: ctx.indicadorNome || indicador.nome || '',
        resultadoAtual: ultimo ? ultimo.resultado : '',
        metaAtual: indicador.meta,
        unidade: indicador.unidade || '',
        faixaAtual: calc ? calc.faixa : '',
        pontosAtual: calc ? calc.pontos : 0,
        proximaFaixa: '',
        proximoResultado: '',
        pontosAlvo: calc ? calc.pontos : 0,
        filialId: filialId,
        filialNome: filialNome,
        agrupamento: ctx.agrupamento || '',
        origem: ctx.origem || '',
        motivo: ctx.motivo || '',
        itens: ctx.itens || (indicadorId || filialId ? [item] : [])
      };
    },

    abrirPlanoCriado: function (planos, opts) {
      planos = Array.isArray(planos) ? planos : (planos ? [planos] : []);
      opts = opts || {};
      var E = window.Utils.esc;
      var total = planos.length;
      var lista = planos.slice(0, 6).map(function (p) {
        return '<div class="plan-created-row"><strong>' + E(p.oque || 'Plano de acao') + '</strong>'
          + '<span>' + E((p.contextoPlano || {}).indicadorNome || (p.contextoPlano || {}).filialNome || p.responsavel || 'Plano criado') + '</span></div>';
      }).join('');
      if (total > 6) lista += '<div class="text-xs text-muted">+' + (total - 6) + ' plano(s) adicional(is)</div>';

      function irParaPlanos(openId) {
        var cfg = Store.getConfig();
        if (openId) cfg.planoAbrirId = openId;
        Store.setConfig(cfg);
        UI.Modal.close();
        Router.goto('planos');
        setTimeout(function () {
          if (window.location.hash === '#/planos' && Router.navigate) Router.navigate();
        }, 0);
      }

      UI.Modal.open({
        title: total > 1 ? 'Planos criados' : 'Plano criado',
        body: '<div class="plan-created-confirm">'
          + '<div class="plan-created-icon">✓</div>'
          + '<div><h3>' + (total > 1 ? total + ' planos foram criados.' : 'Plano salvo com sucesso.') + '</h3>'
          + '<p>Escolha o proximo passo para continuar a conferencia.</p></div>'
          + (lista ? '<div class="plan-created-list">' + lista + '</div>' : '')
          + '</div>',
        footer: (total === 1 ? '<button class="btn btn-primary" id="pc-open">Abrir plano</button>' : '')
          + '<button class="btn btn-secondary" id="pc-go">Ir para Planos</button>'
          + '<button class="btn btn-ghost" id="pc-close">Fechar</button>'
      });
      setTimeout(function () {
        var btnOpen = document.getElementById('pc-open');
        var btnGo = document.getElementById('pc-go');
        var btnClose = document.getElementById('pc-close');
        if (btnOpen && planos[0]) btnOpen.onclick = function () { irParaPlanos(planos[0].id); };
        if (btnGo) btnGo.onclick = function () { irParaPlanos(''); };
        if (btnClose) btnClose.onclick = function () {
          UI.Modal.close();
          if (typeof opts.onClose === 'function') opts.onClose(planos);
        };
      }, 0);
    },

    openPlanoContextual: function (ctx, onSave) {
      ctx = ctx || {};
      var E = window.Utils.esc;
      var indicador = ctx.indicador || {};
      var filial = ctx.filial || {};
      var filiais = (ctx.filiais || Store.getArray('filiais')).filter(function (f) { return f.ativo !== false; });
      var filialId = ctx.filialId || filial.id || (filiais[0] ? filiais[0].id : '');
      var planoSalvo = null;
      var fOpts = filiais.map(function (f) {
        return '<option value="' + f.id + '"' + (f.id === filialId ? ' selected' : '') + '>' + E(f.nome) + '</option>';
      }).join('');
      UI.Modal.open({
        title: 'Novo Plano de Acao',
        body: '<div style="display:flex;flex-direction:column;gap:12px;">'
          + '<div class="form-group"><label class="form-label">Filial *</label><select class="form-control" id="pc-fil">' + fOpts + '</select></div>'
          + '<div class="form-group"><label class="form-label">O que fazer? *</label><input class="form-control" id="pc-oque" placeholder="Descreva a acao"/></div>'
          + '<div class="form-group"><label class="form-label">Por que?</label><input class="form-control" id="pc-porque" value="' + E(ctx.motivo || (indicador.nome ? 'Indicador ' + indicador.nome + ' em acompanhamento' : 'Acompanhamento operacional')) + '"/></div>'
          + '<div class="form-group"><label class="form-label">Como?</label><input class="form-control" id="pc-como" placeholder="Metodo"/></div>'
          + '<div class="form-group"><label class="form-label">Quem?</label><input class="form-control" id="pc-quem" placeholder="Responsavel"/></div>'
          + '<div class="form-group"><label class="form-label">Prazo</label><input type="date" class="form-control" id="pc-prazo" value="' + window.Utils.today() + '"/></div>'
          + '</div>',
        footer: '<button class="btn btn-secondary" id="pc-cancel">Fechar</button><button class="btn btn-primary" id="pc-save">Salvar Plano</button>'
      });
      setTimeout(function () {
        var btnCancel = document.getElementById('pc-cancel');
        var btnSave = document.getElementById('pc-save');
        if (btnCancel) btnCancel.onclick = function () { UI.Modal.close(); };
        if (btnSave) btnSave.onclick = function () {
          var oque = document.getElementById('pc-oque').value.trim();
          if (!oque) { UI.Toast.error('Campo "O que" e obrigatorio.'); return; }
          var filialPlanoId = document.getElementById('pc-fil').value;
          var contexto = window.Utils.buildContextoPlano(Object.assign({}, ctx, {
            indicador: indicador,
            filialId: filialPlanoId,
            origem: ctx.origem || 'contextual',
            motivo: document.getElementById('pc-porque').value
          }));
          var wasNew = !planoSalvo;
          var plano = Object.assign({}, planoSalvo || {
            id: window.Utils.uid(),
            segmento: indicador.segmento || '',
            criadoEm: window.Utils.isoNow()
          }, {
            filialId: filialPlanoId,
            setor: indicador.setor || '',
            indicadorId: indicador.id || '',
            oque: oque,
            porque: document.getElementById('pc-porque').value,
            como: document.getElementById('pc-como').value,
            quem: document.getElementById('pc-quem').value,
            responsavel: document.getElementById('pc-quem').value,
            prazo: document.getElementById('pc-prazo').value,
            status: 'aberto',
            contextoPlano: contexto,
            atualizadoEm: window.Utils.isoNow()
          });
          var all = Store.getArray('planos');
          if (planoSalvo) {
            var idx = all.findIndex(function (p) { return p.id === plano.id; });
            if (idx !== -1) all[idx] = plano;
          } else {
            all.push(plano);
          }
          Store.setArray('planos', all);
          planoSalvo = plano;
          if (typeof onSave === 'function') onSave(plano);
          UI.Toast.success(wasNew ? 'Plano criado.' : 'Plano atualizado.');
          if (wasNew) {
            UI.Modal.close();
            window.Utils.abrirPlanoCriado([plano]);
          }
        };
      }, 0);
    },

    // Gera um mini SVG sparkline a partir de um array de valores numéricos.
    // altura padrão: 30px, largura: 80px
    sparklineHtml: function (valores, altura) {
      if (!valores || valores.length < 2) return '<span class="text-muted text-xs">—</span>';
      altura = altura || 30;
      var w = 80, h = altura, pad = 2;
      var min = Math.min.apply(null, valores), max = Math.max.apply(null, valores);
      var range = max - min || 1;
      var step = (w - pad * 2) / (valores.length - 1);
      var pts = valores.map(function (v, i) {
        var x = pad + i * step;
        var y = h - pad - ((v - min) / range) * (h - pad * 2);
        return x.toFixed(1) + ',' + y.toFixed(1);
      }).join(' ');
      return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="display:inline-block;vertical-align:middle;">'
        + '<polyline points="' + pts + '" fill="none" stroke="var(--primary)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'
        + '</svg>';
    },

    // --- Faixas numéricas (faixa-1..faixa-5) ---
    calcFaixa: function (ind, resultado) {
      if (resultado == null || !ind) return 'faixa-5';
      var faixas = faixasValidasOrdenadas(ind);
      if (faixas.length === 0) return 'faixa-nao-conf';
      for (var i = 0; i < faixas.length; i++) {
        if (resultadoNaFaixa(resultado, faixas[i].faixa)) return classeFaixa(faixas[i].faixa, i);
      }
      return classeFaixa(faixas[faixas.length - 1].faixa, faixas.length - 1);
    },

    corFaixa: function (faixaKey) {
      var CORES = {
        'faixa-1':        { bg: 'rgba(52,211,153,0.15)',  text: '#34d399', border: 'rgba(52,211,153,0.4)' },
        'faixa-2':        { bg: 'rgba(251,191,36,0.15)',  text: '#fbbf24', border: 'rgba(251,191,36,0.4)' },
        'faixa-3':        { bg: 'rgba(251,146,60,0.15)',  text: '#fb923c', border: 'rgba(251,146,60,0.4)' },
        'faixa-4':        { bg: 'rgba(248,113,113,0.15)', text: '#f87171', border: 'rgba(248,113,113,0.4)' },
        'faixa-5':        { bg: 'rgba(153,27,27,0.2)',    text: '#fca5a5', border: 'rgba(153,27,27,0.4)'  },
        'faixa-nao-conf': { bg: 'rgba(100,116,139,0.15)', text: '#94a3b8', border: 'rgba(100,116,139,0.3)' }
      };
      return CORES[faixaKey] || CORES['faixa-nao-conf'];
    },

    iconeStatus: function (status) {
      var ICONS = {
        'ok':          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>',
        'alerta':      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
        'critico':     '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        'nao-avaliado':'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
        'conforme':    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>',
        'nao-conforme':'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        'aberto':      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/></svg>',
        'em-andamento':'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>',
        'concluido':   '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>'
      };
      return ICONS[status] || '';
    }
  };
})();
