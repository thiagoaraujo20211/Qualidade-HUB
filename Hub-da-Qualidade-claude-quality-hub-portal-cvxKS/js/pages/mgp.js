// =====================================================
// MGP — Estrutura + Acompanhamento por Filial
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['mgp'] = {
    render: function (container) {
      var aba = 'estrutura';
      var fundSel = null;
      var filialFiltro = '';
      var fundFiltro = '';
      var statusFiltro = '';
      var E = Utils.esc;

      var STATUS_OPTS = [
        { v: 'ok',           l: 'OK',           css: 'badge-success' },
        { v: 'alerta',       l: 'Alerta',        css: 'badge-warning' },
        { v: 'critico',      l: 'Crítico',       css: 'badge-danger'  },
        { v: 'nao-avaliado', l: 'Não Avaliado',  css: 'badge-neutral' }
      ];

      function statusBadge(s) {
        var opt = STATUS_OPTS.find(function (x) { return x.v === s; }) || STATUS_OPTS[3];
        return '<span class="badge ' + opt.css + '" style="font-size:0.72rem;">' + opt.l + '</span>';
      }

      function pdclBadge(acomp) {
        if (!acomp) return '<span class="pdcl-badge pdcl-none">—</span>';
        var out = '';
        if (acomp.p) out += '<span class="pdcl-badge pdcl-p">P</span>';
        if (acomp.d) out += '<span class="pdcl-badge pdcl-d">D</span>';
        if (acomp.c) out += '<span class="pdcl-badge pdcl-c">C</span>';
        if (acomp.l) out += '<span class="pdcl-badge pdcl-l">L</span>';
        return out || '<span class="pdcl-badge pdcl-none">—</span>';
      }

      // ── TAB: Estrutura ──────────────────────────────
      function renderEstrutura() {
        var funds = Store.getArray('mgpFundamentos').filter(function (f) { return f.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var quests = Store.getArray('mgpQuestoes').filter(function (q) { return q.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var respostas = Store.getArray('mgpRespostas');

        if (!fundSel && funds.length > 0) fundSel = funds[0].id;

        var fundList = funds.length === 0
          ? '<div class="text-sm text-muted" style="padding:12px;">Nenhum fundamento cadastrado.</div>'
          : funds.map(function (f) {
              var qCount = quests.filter(function (q) { return q.fundamentoId === f.id; }).length;
              return '<div class="mgp-fund-item' + (f.id === fundSel ? ' active' : '') + '" data-fid="' + f.id + '">'
                + '<div class="mgp-fund-nome">' + E(f.nome) + '</div>'
                + '<div class="text-xs text-muted">' + qCount + ' questão(ões)</div>'
                + '</div>';
            }).join('');

        var qsDoFund = quests.filter(function (q) { return q.fundamentoId === fundSel; });

        var qCards = qsDoFund.length === 0
          ? UI.emptyState({ icon: '📋', title: 'Nenhuma questão', desc: 'Cadastre em Configurações → MGP.' })
          : qsDoFund.map(function (q) {
              // Estrutura salva sem filial (filialId = '') em mgpRespostas
              var r = respostas.find(function (x) { return x.filialId === '' && x.questaoId === q.id; }) || {};
              return '<div class="mgp-questao-card card">'
                + '<div class="mgp-questao-header">'
                + '<div>'
                + (q.codigo ? '<span class="badge badge-neutral" style="font-size:0.72rem;margin-right:8px;">' + E(q.codigo) + '</span>' : '')
                + '<span style="font-weight:600;font-size:0.9rem;">' + E(q.texto || q.titulo || '') + '</span>'
                + '</div>'
                + '<span class="badge badge-neutral" style="font-size:0.72rem;">Peso ' + q.peso + '</span>'
                + '</div>'
                + (q.descricao ? '<div class="text-xs text-muted" style="margin:8px 0 10px;">' + E(q.descricao) + '</div>' : '')
                + '<hr style="border:none;border-top:1px solid var(--border);margin:0 0 12px;"/>'
                + '<div class="mgp-questao-body">'
                + '<div class="form-group"><label class="form-label pdcl-label-p">P — Planejamento</label>'
                + '<textarea class="form-control mgp-est-f" rows="2" data-qid="' + q.id + '" data-campo="p" placeholder="Como é planejado...">' + E(r.p || '') + '</textarea></div>'
                + '<div class="form-group"><label class="form-label pdcl-label-d">D — Desdobramento</label>'
                + '<textarea class="form-control mgp-est-f" rows="2" data-qid="' + q.id + '" data-campo="d" placeholder="Como é desdobrado...">' + E(r.d || '') + '</textarea></div>'
                + '<div class="form-group"><label class="form-label pdcl-label-c">C — Controle</label>'
                + '<textarea class="form-control mgp-est-f" rows="2" data-qid="' + q.id + '" data-campo="c" placeholder="Como é controlado...">' + E(r.c || '') + '</textarea></div>'
                + '<div class="form-group"><label class="form-label pdcl-label-l">L — Lições Aprendidas</label>'
                + '<textarea class="form-control mgp-est-f" rows="2" data-qid="' + q.id + '" data-campo="l" placeholder="Lições aprendidas...">' + E(r.l || '') + '</textarea></div>'
                + '</div></div>';
            }).join('');

        return '<div class="mgp-layout">'
          + '<div class="mgp-painel-fund">'
          + '<div style="font-weight:700;font-size:0.78rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em;padding:0 0 12px;">Fundamentos</div>'
          + fundList
          + '</div>'
          + '<div class="mgp-painel-quest">' + qCards + '</div>'
          + '</div>';
      }

      // ── TAB: Acompanhamento ─────────────────────────
      function renderAcompanhamento() {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var funds = Store.getArray('mgpFundamentos').filter(function (f) { return f.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var quests = Store.getArray('mgpQuestoes').filter(function (q) { return q.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var acomps = Store.getArray('mgpAcompanhamento');

        if (!filialFiltro && filiais.length > 0) filialFiltro = filiais[0].id;

        var qsFilt = quests;
        if (fundFiltro) qsFilt = qsFilt.filter(function (q) { return q.fundamentoId === fundFiltro; });

        var filiaisExib = filialFiltro
          ? filiais.filter(function (f) { return f.id === filialFiltro; })
          : filiais;

        var fOpts = '<option value="">Todas</option>' + filiais.map(function (f) {
          return '<option value="' + f.id + '"' + (f.id === filialFiltro ? ' selected' : '') + '>' + E(f.nome) + '</option>';
        }).join('');
        var fundOpts = '<option value="">Todos</option>' + funds.map(function (f) {
          return '<option value="' + f.id + '"' + (f.id === fundFiltro ? ' selected' : '') + '>' + E(f.nome) + '</option>';
        }).join('');
        var stOpts = '<option value="">Todos</option>' + STATUS_OPTS.map(function (s) {
          return '<option value="' + s.v + '"' + (s.v === statusFiltro ? ' selected' : '') + '>' + s.l + '</option>';
        }).join('');

        var rows = '';
        filiaisExib.forEach(function (fil) {
          qsFilt.forEach(function (q) {
            var fund = funds.find(function (f) { return f.id === q.fundamentoId; });
            var acomp = acomps.find(function (a) { return a.filialId === fil.id && a.questaoId === q.id; }) || null;
            var st = (acomp && acomp.status) || 'nao-avaliado';
            if (statusFiltro && st !== statusFiltro) return;
            rows += '<tr>'
              + '<td style="font-weight:500;">' + E(fil.nome) + '</td>'
              + '<td class="text-xs text-muted">' + E(fund ? fund.nome : '') + '</td>'
              + '<td>' + (q.codigo ? '<span class="text-xs text-muted" style="margin-right:6px;">' + E(q.codigo) + '</span>' : '') + E(q.texto || q.titulo || '') + '</td>'
              + '<td>' + statusBadge(st) + '</td>'
              + '<td style="white-space:nowrap;">' + pdclBadge(acomp) + '</td>'
              + '<td><button class="btn btn-ghost btn-sm btn-acomp-edit" data-filid="' + fil.id + '" data-qid="' + q.id + '">✏ Editar</button></td>'
              + '</tr>';
          });
        });

        return '<div style="display:flex;flex-direction:column;gap:14px;">'
          + '<div class="filter-bar">'
          + '<div class="filter-field"><label class="filter-label">Filial</label><select class="filter-control" id="acomp-fil">' + fOpts + '</select></div>'
          + '<div class="filter-field"><label class="filter-label">Fundamento</label><select class="filter-control" id="acomp-fund">' + fundOpts + '</select></div>'
          + '<div class="filter-field"><label class="filter-label">Status</label><select class="filter-control" id="acomp-st">' + stOpts + '</select></div>'
          + '</div>'
          + '<div class="table-wrap">'
          + '<table><thead><tr><th>Filial</th><th>Fundamento</th><th>Questão</th><th>Status</th><th>PDCL</th><th></th></tr></thead>'
          + '<tbody>' + (rows || '<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-muted);">Nenhum registro.</td></tr>') + '</tbody>'
          + '</table></div>'
          + '</div>';
      }

      // ── Modal de edição do Acompanhamento ───────────
      function openAcompEdit(filialId, questaoId) {
        var filiais = Store.getArray('filiais');
        var quests  = Store.getArray('mgpQuestoes');
        var funds   = Store.getArray('mgpFundamentos');
        var acomps  = Store.getArray('mgpAcompanhamento');

        var fil  = filiais.find(function (f) { return f.id === filialId; }) || {};
        var q    = quests.find(function (x) { return x.id === questaoId; }) || {};
        var fund = funds.find(function (f) { return f.id === q.fundamentoId; }) || {};
        var acomp = acomps.find(function (a) { return a.filialId === filialId && a.questaoId === questaoId; })
          || { id: Utils.uid(), filialId: filialId, questaoId: questaoId,
               p: '', d: '', c: '', l: '',
               status: 'nao-avaliado', responsavel: '', prazo: '', observacoes: '',
               atualizadoEm: '' };

        var stSelectOpts = STATUS_OPTS.map(function (s) {
          return '<option value="' + s.v + '"' + (s.v === acomp.status ? ' selected' : '') + '>' + s.l + '</option>';
        }).join('');

        UI.Modal.open({
          title: 'Acompanhamento MGP',
          body: '<div style="display:flex;flex-direction:column;gap:10px;">'
            + '<div class="text-xs text-muted" style="background:var(--bg-surface-alt);padding:10px 12px;border-radius:6px;line-height:1.7;">'
            + '<strong>' + (q.codigo ? E(q.codigo) + ' — ' : '') + E(q.texto || q.titulo || '') + '</strong><br>'
            + 'Fundamento: ' + E(fund.nome || '') + '&nbsp;·&nbsp;Filial: ' + E(fil.nome || '')
            + '</div>'
            + '<div class="form-group"><label class="form-label">Status</label>'
            + '<select class="form-control" id="ae-status">' + stSelectOpts + '</select></div>'
            + '<div class="form-group"><label class="form-label pdcl-label-p">P — Planejamento</label>'
            + '<textarea class="form-control" id="ae-p" rows="2" placeholder="Como é planejado...">' + E(acomp.p || '') + '</textarea></div>'
            + '<div class="form-group"><label class="form-label pdcl-label-d">D — Desdobramento</label>'
            + '<textarea class="form-control" id="ae-d" rows="2" placeholder="Como é desdobrado...">' + E(acomp.d || '') + '</textarea></div>'
            + '<div class="form-group"><label class="form-label pdcl-label-c">C — Controle</label>'
            + '<textarea class="form-control" id="ae-c" rows="2" placeholder="Como é controlado...">' + E(acomp.c || '') + '</textarea></div>'
            + '<div class="form-group"><label class="form-label pdcl-label-l">L — Lições Aprendidas</label>'
            + '<textarea class="form-control" id="ae-l" rows="2" placeholder="Lições aprendidas...">' + E(acomp.l || '') + '</textarea></div>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">'
            + '<div class="form-group"><label class="form-label">Responsável</label>'
            + '<input class="form-control" id="ae-resp" value="' + E(acomp.responsavel || '') + '"/></div>'
            + '<div class="form-group"><label class="form-label">Prazo</label>'
            + '<input type="date" class="form-control" id="ae-prazo" value="' + E(acomp.prazo || '') + '"/></div>'
            + '</div>'
            + '<div class="form-group"><label class="form-label">Observações</label>'
            + '<textarea class="form-control" id="ae-obs" rows="2">' + E(acomp.observacoes || '') + '</textarea></div>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="ae-cancel">Cancelar</button>'
            + '<button class="btn btn-danger" id="ae-nc">🔴 Gerar Plano de NC</button>'
            + '<button class="btn btn-primary" id="ae-save">Salvar</button>'
        });

        setTimeout(function () {
          var btnC  = document.getElementById('ae-cancel');
          var btnS  = document.getElementById('ae-save');
          var btnNC = document.getElementById('ae-nc');

          function coletarDados() {
            return Object.assign({}, acomp, {
              status:      document.getElementById('ae-status').value,
              p:           document.getElementById('ae-p').value,
              d:           document.getElementById('ae-d').value,
              c:           document.getElementById('ae-c').value,
              l:           document.getElementById('ae-l').value,
              responsavel: document.getElementById('ae-resp').value,
              prazo:       document.getElementById('ae-prazo').value,
              observacoes: document.getElementById('ae-obs').value,
              atualizadoEm: Utils.isoNow()
            });
          }

          function salvar(novo) {
            var all = Store.getArray('mgpAcompanhamento');
            var idx = all.findIndex(function (a) { return a.filialId === filialId && a.questaoId === questaoId; });
            if (idx === -1) all.push(novo); else all[idx] = novo;
            Store.setArray('mgpAcompanhamento', all);
          }

          if (btnC) btnC.onclick = function () { UI.Modal.close(); };

          if (btnS) btnS.onclick = function () {
            acomp = coletarDados();
            salvar(acomp);
            UI.Toast.success('Acompanhamento salvo.');
            drawAba();
          };

          if (btnNC) btnNC.onclick = function () {
            var dados = coletarDados();
            salvar(dados);
            var plano = {
              id: Utils.uid(), filialId: filialId, segmento: '', setor: '',
              competencia: Utils.today().slice(0, 7),
              oque:   'NC MGP: ' + (q.codigo ? q.codigo + ' — ' : '') + (q.texto || q.titulo || ''),
              porque: 'Não conformidade identificada no MGP — ' + (fund.nome || ''),
              como: '', quem: dados.responsavel,
              quando: '', prazo: dados.prazo,
              status: 'aberto', criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
            };
            var planos = Store.getArray('planos');
            planos.push(plano);
            Store.setArray('planos', planos);
            UI.Modal.close();
            UI.Toast.success('Plano de ação criado!');
            Router.goto('planos');
          };
        }, 0);
      }

      // ── TAB: Relatório por Fundamento ───────────────
      function renderRelatorio() {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var funds   = Store.getArray('mgpFundamentos').filter(function (f) { return f.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var quests  = Store.getArray('mgpQuestoes').filter(function (q) { return q.ativo; });
        var acomps  = Store.getArray('mgpAcompanhamento');

        if (funds.length === 0) {
          return UI.emptyState({ icon: '📋', title: 'Nenhum fundamento', desc: 'Cadastre em Configurações → MGP.' });
        }

        var html = '<div style="display:flex;flex-direction:column;gap:16px;">';

        funds.forEach(function (fund) {
          var qsFund = quests.filter(function (q) { return q.fundamentoId === fund.id; });
          var total = qsFund.length * filiais.length;

          var counts = { ok: 0, alerta: 0, critico: 0, 'nao-avaliado': 0 };
          filiais.forEach(function (fil) {
            qsFund.forEach(function (q) {
              var a = acomps.find(function (x) { return x.filialId === fil.id && x.questaoId === q.id; });
              var st = (a && a.status) || 'nao-avaliado';
              counts[st] = (counts[st] || 0) + 1;
            });
          });

          var avaliados = counts.ok + counts.alerta + counts.critico;
          var pct = total > 0 ? Math.round((avaliados / total) * 100) : 0;
          var okPct = total > 0 ? Math.round((counts.ok / total) * 100) : 0;

          var filialRows = filiais.map(function (fil) {
            var filCounts = { ok: 0, alerta: 0, critico: 0, 'nao-avaliado': 0 };
            qsFund.forEach(function (q) {
              var a = acomps.find(function (x) { return x.filialId === fil.id && x.questaoId === q.id; });
              var st = (a && a.status) || 'nao-avaliado';
              filCounts[st] = (filCounts[st] || 0) + 1;
            });
            var filTotal = qsFund.length;
            var filOk = filCounts.ok;
            var filPct = filTotal > 0 ? Math.round((filOk / filTotal) * 100) : 0;
            return '<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid var(--border);">'
              + '<span style="min-width:140px;font-size:0.82rem;color:var(--text);">' + E(fil.nome) + '</span>'
              + '<div style="flex:1;background:var(--bg-surface-alt);border-radius:4px;height:6px;overflow:hidden;">'
              + '<div style="width:' + filPct + '%;height:100%;background:var(--success);border-radius:4px;"></div>'
              + '</div>'
              + '<span style="min-width:36px;text-align:right;font-size:0.78rem;font-weight:600;color:var(--text-muted);">' + filPct + '%</span>'
              + '<span class="badge badge-success" style="font-size:0.68rem;">' + filOk + ' OK</span>'
              + (filCounts.alerta ? '<span class="badge badge-warning" style="font-size:0.68rem;">' + filCounts.alerta + ' Alerta</span>' : '')
              + (filCounts.critico ? '<span class="badge badge-danger" style="font-size:0.68rem;">' + filCounts.critico + ' Crítico</span>' : '')
              + '</div>';
          }).join('');

          html += '<div class="card" style="padding:0;">'
            + '<div style="padding:14px 18px 12px;border-bottom:1px solid var(--border);">'
            + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">'
            + '<span style="font-weight:700;font-size:0.92rem;">' + E(fund.nome) + '</span>'
            + '<span class="text-xs text-muted">' + qsFund.length + ' questão(ões)</span>'
            + '<span style="margin-left:auto;font-size:0.82rem;font-weight:700;color:' + (okPct >= 80 ? 'var(--success)' : okPct >= 50 ? 'var(--warning)' : 'var(--danger)') + ';">' + okPct + '% OK</span>'
            + '</div>'
            + '<div style="background:var(--bg-surface-alt);border-radius:6px;height:8px;overflow:hidden;">'
            + '<div style="width:' + pct + '%;height:100%;background:var(--primary);border-radius:6px;transition:width 0.3s;"></div>'
            + '</div>'
            + '<div style="display:flex;gap:10px;margin-top:8px;font-size:0.75rem;color:var(--text-muted);">'
            + '<span style="color:var(--success);">✔ OK: ' + counts.ok + '</span>'
            + '<span style="color:var(--warning);">⚠ Alerta: ' + counts.alerta + '</span>'
            + '<span style="color:var(--danger);">✖ Crítico: ' + counts.critico + '</span>'
            + '<span>— N/A: ' + counts['nao-avaliado'] + '</span>'
            + '</div>'
            + '</div>'
            + '<div style="padding:10px 18px 14px;">' + filialRows + '</div>'
            + '</div>';
        });
        html += '</div>';
        return html;
      }

      // ── Render principal ────────────────────────────
      function drawAba() {
        var tabs = '<div class="tabs" style="margin-bottom:16px;">'
          + '<button class="tab-btn' + (aba === 'estrutura' ? ' active' : '') + '" data-tab="estrutura">Estrutura do MGP</button>'
          + '<button class="tab-btn' + (aba === 'acompanhamento' ? ' active' : '') + '" data-tab="acompanhamento">Acompanhamento por Filial</button>'
          + '<button class="tab-btn' + (aba === 'relatorio' ? ' active' : '') + '" data-tab="relatorio">Relatório</button>'
          + '</div>';

        var content = aba === 'estrutura' ? renderEstrutura()
          : aba === 'relatorio' ? renderRelatorio()
          : renderAcompanhamento();
        container.innerHTML = tabs + content;

        container.querySelectorAll('.tab-btn').forEach(function (btn) {
          btn.onclick = function () { aba = btn.dataset.tab; drawAba(); };
        });

        if (aba === 'estrutura') {
          container.querySelectorAll('.mgp-fund-item').forEach(function (el) {
            el.onclick = function () { fundSel = el.dataset.fid; drawAba(); };
          });
          container.querySelectorAll('.mgp-est-f').forEach(function (el) {
            el.onchange = function () {
              var all = Store.getArray('mgpRespostas');
              var idx = all.findIndex(function (r) { return r.filialId === '' && r.questaoId === el.dataset.qid; });
              if (idx === -1) {
                all.push({ id: Utils.uid(), filialId: '', questaoId: el.dataset.qid, p: '', d: '', c: '', l: '', observacoes: '', atualizadoEm: Utils.isoNow() });
                idx = all.length - 1;
              }
              all[idx][el.dataset.campo] = el.value;
              all[idx].atualizadoEm = Utils.isoNow();
              Store.setArray('mgpRespostas', all);
              UI.Toast.info('Salvo.');
            };
          });
        }

        if (aba === 'acompanhamento') {
          var afilEl  = container.querySelector('#acomp-fil');
          var afundEl = container.querySelector('#acomp-fund');
          var astEl   = container.querySelector('#acomp-st');
          if (afilEl)  afilEl.onchange  = function () { filialFiltro = this.value; drawAba(); };
          if (afundEl) afundEl.onchange = function () { fundFiltro   = this.value; drawAba(); };
          if (astEl)   astEl.onchange   = function () { statusFiltro = this.value; drawAba(); };

          container.querySelectorAll('.btn-acomp-edit').forEach(function (btn) {
            btn.onclick = function () { openAcompEdit(btn.dataset.filid, btn.dataset.qid); };
          });
        }
      }

      drawAba();
    }
  };
})();
