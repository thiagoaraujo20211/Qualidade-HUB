// =====================================================
// LANÇAMENTOS — lançamento manual de indicadores por filial
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['lancamentos'] = {
    render: function (container) {
      var E = Utils.esc;

      // ── Estado ────────────────────────────────────────
      var now = new Date();
      var hoje = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
      var cfg         = Store.getConfig();
      var competencia = cfg.competenciaAtiva || hoje;
      var filialId    = '';
      var filtroSegmento = '';
      var filtroSetor = '';

      // ── Helpers ───────────────────────────────────────
      function getFiliais() {
        return Store.getArray('filiais').filter(function (f) { return f.ativo; })
          .sort(function (a, b) { return a.nome > b.nome ? 1 : -1; });
      }

      function getIndicadores(filial) {
        var all = Store.getArray('indicadores').filter(function (i) { return i.ativo; })
          .sort(function (a, b) { return (a.ordem || 99) - (b.ordem || 99); });
        if (!filial) return all;
        // Filtra por segmento e setor da filial se ambos estiverem preenchidos
        var segs = filial.segmentos || [];
        var sets = filial.setores  || [];
        return all.filter(function (ind) {
          var segOk = segs.length === 0 || segs.indexOf(ind.segmento) >= 0;
          var setOk = sets.length === 0 || sets.indexOf(ind.setor) >= 0;
          if (filtroSegmento) segOk = segOk && ind.segmento === filtroSegmento;
          if (filtroSetor) setOk = setOk && ind.setor === filtroSetor;
          return segOk && setOk;
        });
      }

      function addMes(comp, delta) {
        var parts = String(comp || hoje).split('-');
        var d = new Date(Number(parts[0]), Number(parts[1]) - 1 + delta, 1);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      }

      function getLancamento(fId, iId, comp) {
        return Store.getArray('lancamentos').find(function (l) {
          return l.filialId === fId && l.indicadorId === iId && l.competencia === comp;
        });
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

      function valorSuspeito(ind, res) {
        if (!indicadorEhPercentual(ind) || res == null || isNaN(res)) return false;
        return res > Math.max(150, maiorReferenciaIndicador(ind) * 3);
      }

      function salvarLancamento(fId, ind, res, comp) {
        var calc = Utils.calcPontuacao(res, ind);
        var lanc = {
          id: Utils.uid(), filialId: fId, indicadorId: ind.id,
          competencia: comp, resultado: res, meta: ind.meta,
          faixa: calc.faixa, pontos: calc.pontos,
          atingiuMeta: res >= ind.meta, criadoEm: Utils.isoNow()
        };
        // Lançamentos
        var lancs = Store.getArray('lancamentos');
        var ei = lancs.findIndex(function (l) {
          return l.filialId === fId && l.indicadorId === ind.id && l.competencia === comp;
        });
        if (ei !== -1) { lancs[ei] = Object.assign({}, lancs[ei], lanc, { id: lancs[ei].id }); }
        else { lancs.push(lanc); }
        Store.setArray('lancamentos', lancs);
        // Histórico
        var hist = Store.getArray('historico');
        var hi = hist.findIndex(function (h) {
          return h.filialId === fId && h.indicadorId === ind.id && h.competencia === comp;
        });
        var hItem = {
          id: Utils.uid(), filialId: fId, indicadorId: ind.id,
          competencia: comp, resultado: res, faixa: calc.faixa, pontos: calc.pontos,
          criadoEm: Utils.isoNow()
        };
        if (hi !== -1) { hist[hi] = Object.assign({}, hist[hi], hItem, { id: hist[hi].id }); }
        else { hist.push(hItem); }
        Store.setArray('historico', hist);
        return calc;
      }

      // ── Chip de faixa colorido ──────────────────────
      function faixaChip(ind, valor) {
        if (valor === '' || isNaN(parseFloat(valor))) {
          return '<span style="color:var(--text-muted);font-size:11px;">—</span>';
        }
        var v    = parseFloat(valor);
        var calc = Utils.calcPontuacao(v, ind);
        var key  = Utils.calcFaixa(ind, v);
        var cor  = Utils.corFaixa(key);
        return '<span style="background:' + cor.bg + ';color:' + cor.text + ';border:1px solid ' + cor.border + ';'
          + 'border-radius:20px;padding:2px 10px;font-size:11px;font-weight:700;white-space:nowrap;">'
          + E(calc.faixa && calc.faixa !== 'sem-faixa' ? calc.faixa : key.replace('faixa-', 'F'))
          + ' · ' + calc.pontos + 'pts</span>';
      }

      // ── Render principal ──────────────────────────────
      function draw() {
        var filiais = getFiliais();
        var filial  = filiais.find(function (f) { return f.id === filialId; });
        var inds    = filial ? getIndicadores(filial) : [];

        var filOpts = filiais.map(function (f) {
          return '<option value="' + f.id + '"' + (f.id === filialId ? ' selected' : '') + '>' + E(f.nome) + '</option>';
        }).join('');
        var segOpts = '<option value="">Todos</option>' + Utils.SEGMENTOS.map(function (s) {
          return '<option value="' + s.value + '"' + (s.value === filtroSegmento ? ' selected' : '') + '>' + s.label + '</option>';
        }).join('');
        var setorOpts = '<option value="">Todos</option>' + Utils.SETORES.map(function (s) {
          return '<option value="' + s.value + '"' + (s.value === filtroSetor ? ' selected' : '') + '>' + s.label + '</option>';
        }).join('');

        // ── Header + filtros ──
        var html = '<div style="display:flex;flex-direction:column;gap:16px;">'
          + '<div class="flex items-center gap-3" style="flex-wrap:wrap;">'
          + '<h2 style="font-size:17px;font-weight:700;flex:1;min-width:150px;">Lançamento de Indicadores</h2>'
          + '</div>'
          + '<div class="card" style="padding:16px;">'
          + '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;">'
          + '<div class="form-group" style="margin:0;flex:0 0 180px;">'
          + '<label class="form-label">Mês / Competência</label>'
          + '<input type="month" class="form-control" id="lanc-comp" value="' + E(competencia) + '"/>'
          + '</div>'
          + '<div style="display:flex;gap:6px;align-items:flex-end;">'
          + '<button class="btn btn-secondary btn-sm" id="lanc-comp-prev" title="Mês anterior">←</button>'
          + '<button class="btn btn-secondary btn-sm" id="lanc-comp-atual" title="Mês atual">Atual</button>'
          + '<button class="btn btn-secondary btn-sm" id="lanc-comp-next" title="Próximo mês">→</button>'
          + '</div>'
          + '<div class="form-group" style="margin:0;flex:1;min-width:200px;">'
          + '<label class="form-label">Filial</label>'
          + '<select class="form-control" id="lanc-filial">'
          + '<option value="">Selecione uma filial…</option>'
          + filOpts
          + '</select>'
          + '</div>'
          + '<div class="form-group" style="margin:0;flex:0 0 170px;">'
          + '<label class="form-label">Segmento</label>'
          + '<select class="form-control" id="lanc-seg">' + segOpts + '</select>'
          + '</div>'
          + '<div class="form-group" style="margin:0;flex:0 0 170px;">'
          + '<label class="form-label">Setor</label>'
          + '<select class="form-control" id="lanc-setor">' + setorOpts + '</select>'
          + '</div>'
          + '</div>'
          + '</div>';

        // ── Tabela de indicadores ──
        if (!filial) {
          html += UI.emptyState({ icon: '🏢', title: 'Selecione uma filial', desc: 'Escolha a filial e o mês para lançar os indicadores.' });
        } else if (inds.length === 0) {
          html += UI.emptyState({ icon: '📊', title: 'Nenhum indicador aplicável', desc: 'Não há indicadores ativos compatíveis com os segmentos/setores desta filial. <a href="#/configuracoes" class="text-link">Cadastrar indicadores →</a>' });
        } else {
          // Pre-carregar valores existentes
          var valores = {};
          inds.forEach(function (ind) {
            var l = getLancamento(filialId, ind.id, competencia);
            valores[ind.id] = l ? String(l.resultado) : '';
          });

          html += '<div class="card" style="padding:0;">'
            + '<div class="card-header" style="padding:12px 18px 10px;">'
            + '<div><div class="card-title">' + E(filial.nome) + '</div>'
            + '<div class="card-subtitle">' + Utils.formatCompetencia(competencia) + ' · ' + inds.length + ' indicador(es)</div></div>'
            + '<button class="btn btn-primary" id="btn-salvar-todos">Salvar Todos</button>'
            + '</div>'
            + '<div class="table-wrap" style="border:none;border-top:1px solid var(--border);">'
            + '<table style="table-layout:fixed;width:100%;"><colgroup>'
            + '<col style="width:28%;"/>'
            + '<col style="width:12%;"/>'
            + '<col style="width:12%;"/>'
            + '<col style="width:12%;"/>'
            + '<col style="width:20%;"/>'
            + '<col style="width:16%;"/>'
            + '</colgroup>'
            + '<thead><tr>'
            + '<th style="text-align:left;">Indicador</th>'
            + '<th style="text-align:center;">Meta</th>'
            + '<th style="text-align:center;">Último</th>'
            + '<th style="text-align:center;">Unid.</th>'
            + '<th style="text-align:center;">Resultado</th>'
            + '<th style="text-align:center;">Faixa</th>'
            + '</tr></thead>'
            + '<tbody id="lanc-tbody">';

          inds.forEach(function (ind) {
            var l      = getLancamento(filialId, ind.id, competencia);
            var ultimo = (function () {
              var hist = Store.getArray('historico')
                .filter(function (h) { return h.filialId === filialId && h.indicadorId === ind.id && h.competencia < competencia; })
                .sort(function (a, b) { return a.competencia > b.competencia ? -1 : 1; });
              return hist[0] || null;
            })();
            var val = l ? String(l.resultado) : '';

            html += '<tr data-iid="' + ind.id + '">'
              + '<td style="font-weight:600;font-size:13px;">' + E(ind.nome)
              + (ind.segmento ? ' <span style="font-size:10px;opacity:0.6;">' + Utils.badgeSegmento(ind.segmento) + '</span>' : '')
              + '</td>'
              + '<td style="text-align:center;font-size:13px;">' + ind.meta + '</td>'
              + '<td style="text-align:center;font-size:13px;color:var(--text-muted);">' + (ultimo ? ultimo.resultado : '—') + '</td>'
              + '<td style="text-align:center;font-size:12px;color:var(--text-muted);">' + E(ind.unidade) + '</td>'
              + '<td style="text-align:center;padding:6px 8px;">'
              + '<input type="number" class="form-control lanc-input" data-iid="' + ind.id + '" step="0.01"'
              + ' value="' + E(val) + '" placeholder="—"'
              + ' style="text-align:center;padding:5px 8px;font-weight:600;"/>'
              + '</td>'
              + '<td style="text-align:center;" id="chip-' + ind.id + '">' + faixaChip(ind, val) + '</td>'
              + '</tr>';
          });

          html += '</tbody></table></div>'
            + '<div style="padding:12px 18px;border-top:1px solid var(--border);display:flex;justify-content:flex-end;gap:10px;">'
            + '<span class="text-sm text-muted" id="lanc-status"></span>'
            + '<button class="btn btn-primary" id="btn-salvar-todos2">Salvar Todos</button>'
            + '</div>'
            + '</div>';
        }

        html += '</div>';
        container.innerHTML = html;

        // ── Bindings ───────────────────────────────────
        var compEl    = container.querySelector('#lanc-comp');
        var filialEl  = container.querySelector('#lanc-filial');
        var segEl     = container.querySelector('#lanc-seg');
        var setorEl   = container.querySelector('#lanc-setor');

        if (compEl) compEl.onchange = function () {
          competencia = this.value;
          draw();
        };
        if (filialEl) filialEl.onchange = function () {
          filialId = this.value;
          draw();
        };
        if (segEl) segEl.onchange = function () { filtroSegmento = this.value; draw(); };
        if (setorEl) setorEl.onchange = function () { filtroSetor = this.value; draw(); };
        var btnPrev = container.querySelector('#lanc-comp-prev');
        var btnAtual = container.querySelector('#lanc-comp-atual');
        var btnNext = container.querySelector('#lanc-comp-next');
        if (btnPrev) btnPrev.onclick = function () { competencia = addMes(competencia, -1); draw(); };
        if (btnAtual) btnAtual.onclick = function () { competencia = hoje; draw(); };
        if (btnNext) btnNext.onclick = function () { competencia = addMes(competencia, 1); draw(); };

        // Live faixa preview
        container.querySelectorAll('.lanc-input').forEach(function (inp) {
          inp.oninput = function () {
            var iid  = inp.dataset.iid;
            var ind  = Store.getArray('indicadores').find(function (i) { return i.id === iid; });
            var chip = container.querySelector('#chip-' + iid);
            if (ind && chip) chip.innerHTML = faixaChip(ind, inp.value);
          };
        });

        function salvarTodos() {
          if (!filialId) { UI.Toast.error('Selecione uma filial.'); return; }
          var inputs = container.querySelectorAll('.lanc-input');
          var count = 0, suspeitos = 0;
          inputs.forEach(function (inp) {
            var val = inp.value.trim();
            if (val === '') return;
            var v = parseFloat(val);
            if (isNaN(v)) return;
            var iid = inp.dataset.iid;
            var ind = Store.getArray('indicadores').find(function (i) { return i.id === iid; });
            if (!ind) return;
            if (valorSuspeito(ind, v)) suspeitos++;
            salvarLancamento(filialId, ind, v, competencia);
            count++;
          });
          if (count === 0) { UI.Toast.error('Nenhum valor preenchido.'); return; }
          var status = container.querySelector('#lanc-status');
          if (status) status.textContent = count + ' indicador(es) salvos.' + (suspeitos > 0 ? ' Confira ' + suspeitos + ' valor(es) fora de escala.' : '');
          UI.Toast.success(count + ' lançamento(s) salvos para ' + Utils.formatCompetencia(competencia) + '.');
          // Atualiza chips após salvar
          container.querySelectorAll('.lanc-input').forEach(function (inp) {
            var iid  = inp.dataset.iid;
            var ind2 = Store.getArray('indicadores').find(function (i) { return i.id === iid; });
            var chip = container.querySelector('#chip-' + iid);
            if (ind2 && chip) chip.innerHTML = faixaChip(ind2, inp.value);
          });
          if (window.App && window.App.refreshAlertaBadge) window.App.refreshAlertaBadge();
        }

        var btn1 = container.querySelector('#btn-salvar-todos');
        var btn2 = container.querySelector('#btn-salvar-todos2');
        if (btn1) btn1.onclick = salvarTodos;
        if (btn2) btn2.onclick = salvarTodos;
      }

      draw();
    }
  };
})();
