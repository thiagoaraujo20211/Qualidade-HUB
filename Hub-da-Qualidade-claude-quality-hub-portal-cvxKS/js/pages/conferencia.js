// =====================================================
// CONFERÊNCIA DE PADRÕES — lista + formulário por conferência
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['conferencia'] = {
    render: function (container) {
      var E = Utils.esc;
      // null = lista, string = id da conferência aberta
      var confAtiva = null;

      var ITEM_STATUS = [
        { v: 'conforme',     l: 'Conforme',     css: 'badge-success', icon: '✅' },
        { v: 'nao-conforme', l: 'Não Conforme', css: 'badge-danger',  icon: '❌' },
        { v: 'nao-avaliado', l: 'Não Avaliado', css: 'badge-neutral', icon: '⬜' }
      ];

      // ── Helpers ─────────────────────────────────────
      function itemStatusOpt(s) {
        return ITEM_STATUS.find(function (x) { return x.v === s; }) || ITEM_STATUS[2];
      }

      function getConf() { return Store.getArray('conferencias'); }
      function getItens(cid) {
        return Store.getArray('conferenciaItens').filter(function (i) { return i.conferenciaId === cid; });
      }

      function initItensConf(cid) {
        var existentes = Store.getArray('conferenciaItens').filter(function (i) { return i.conferenciaId === cid; });
        var padraoItens = Store.getArray('padraoItens').filter(function (i) { return i.ativo; });
        var novos = padraoItens.filter(function (pi) {
          return !existentes.find(function (e) { return e.padraoItemId === pi.id; });
        }).map(function (pi) {
          return { id: Utils.uid(), conferenciaId: cid, padraoItemId: pi.id,
                   status: 'nao-avaliado', observacao: '', dataNc: '', fotos: [], planoId: '' };
        });
        if (novos.length > 0) {
          Store.setArray('conferenciaItens', existentes.concat(novos));
        }
      }

      function salvarItem(cid, padraoItemId, campo, valor) {
        var all = Store.getArray('conferenciaItens');
        var idx = all.findIndex(function (i) { return i.conferenciaId === cid && i.padraoItemId === padraoItemId; });
        if (idx === -1) return;
        all[idx][campo] = valor;
        Store.setArray('conferenciaItens', all);
      }

      function calcResumo(cid) {
        var itens = getItens(cid);
        var padraoItens = Store.getArray('padraoItens');
        var totalDem = 0, nc = 0, conf = 0, na = 0;
        itens.forEach(function (ci) {
          var pi = padraoItens.find(function (x) { return x.id === ci.padraoItemId; }) || {};
          if (ci.status === 'conforme')     conf++;
          else if (ci.status === 'nao-conforme') { nc++; totalDem += (pi.pontoDemérito || 0); }
          else na++;
        });
        return { conf: conf, nc: nc, na: na, totalDem: totalDem, total: itens.length };
      }

      // ── Nível 1: Lista de Conferências ──────────────
      function novaConferencia() {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var fOpts = filiais.map(function (f) {
          return '<option value="' + f.id + '">' + E(f.nome) + '</option>';
        }).join('');
        var hoje = Utils.today();
        var comp = hoje.slice(0, 7);

        UI.Modal.open({
          title: 'Nova Conferência de Padrões',
          body: '<div style="display:flex;flex-direction:column;gap:10px;">'
            + '<div class="form-group"><label class="form-label">Filial *</label>'
            + '<select class="form-control" id="nc-fil"><option value="">Selecione…</option>' + fOpts + '</select></div>'
            + '<div class="form-group"><label class="form-label">Data *</label>'
            + '<input type="date" class="form-control" id="nc-data" value="' + hoje + '"/></div>'
            + '<div class="form-group"><label class="form-label">Competência</label>'
            + '<input type="month" class="form-control" id="nc-comp" value="' + comp + '"/></div>'
            + '<div class="form-group"><label class="form-label">Auditor / Responsável</label>'
            + '<input class="form-control" id="nc-auditor" placeholder="Nome do auditor…"/></div>'
            + '<div class="form-group"><label class="form-label">Observações</label>'
            + '<textarea class="form-control" id="nc-obs" rows="2"></textarea></div>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="nc-cancel">Cancelar</button>'
            + '<button class="btn btn-primary" id="nc-save">Iniciar Conferência</button>'
        });
        setTimeout(function () {
          var btnC = document.getElementById('nc-cancel');
          var btnS = document.getElementById('nc-save');
          if (btnC) btnC.onclick = function () { UI.Modal.close(); };
          if (btnS) btnS.onclick = function () {
            var filialId = document.getElementById('nc-fil').value;
            var data     = document.getElementById('nc-data').value;
            if (!filialId) { UI.Toast.error('Selecione a filial.'); return; }
            if (!data)     { UI.Toast.error('Informe a data.');     return; }
            var nova = {
              id: Utils.uid(), filialId: filialId, data: data,
              competencia: document.getElementById('nc-comp').value,
              auditor:     document.getElementById('nc-auditor').value,
              observacoes: document.getElementById('nc-obs').value,
              status: 'em-andamento', criadoEm: Utils.isoNow(), finalizadaEm: ''
            };
            var all = Store.getArray('conferencias');
            all.push(nova);
            Store.setArray('conferencias', all);
            initItensConf(nova.id);
            UI.Modal.close();
            confAtiva = nova.id;
            draw();
          };
        }, 0);
      }

      function renderLista() {
        var confs   = Store.getArray('conferencias').slice().sort(function (a, b) { return a.data > b.data ? -1 : 1; });
        var filiais = Store.getArray('filiais');

        var html = '<div style="display:flex;flex-direction:column;gap:14px;">';
        html += '<div class="flex items-center justify-between">'
          + '<span class="text-muted text-sm">' + confs.length + ' conferência(s)</span>'
          + '<button class="btn btn-primary" id="btn-nova-conf">+ Nova Conferência</button>'
          + '</div>';

        if (confs.length === 0) {
          html += UI.emptyState({ icon: '📸', title: 'Nenhuma conferência', desc: 'Clique em "+ Nova Conferência" para iniciar.' });
        } else {
          html += '<div class="table-wrap">'
            + '<table><thead><tr>'
            + '<th>Filial</th><th>Data</th><th>Competência</th><th>Auditor</th>'
            + '<th>Status</th><th>Resumo</th><th></th>'
            + '</tr></thead><tbody>';

          confs.forEach(function (c) {
            var fil = filiais.find(function (f) { return f.id === c.filialId; }) || {};
            var res = calcResumo(c.id);
            var stBadge = c.status === 'finalizada'
              ? '<span class="badge badge-success" style="font-size:0.72rem;">Finalizada</span>'
              : '<span class="badge badge-warning" style="font-size:0.72rem;">Em Andamento</span>';
            html += '<tr>'
              + '<td style="font-weight:500;">' + E(fil.nome || '—') + '</td>'
              + '<td>' + (c.data ? Utils.formatDate(c.data) : '—') + '</td>'
              + '<td>' + (c.competencia ? Utils.formatCompetencia(c.competencia) : '—') + '</td>'
              + '<td class="text-muted">' + E(c.auditor || '—') + '</td>'
              + '<td>' + stBadge + '</td>'
              + '<td><span class="text-xs" style="display:flex;gap:6px;flex-wrap:wrap;">'
              + '<span class="badge badge-success" style="font-size:0.7rem;">✅ ' + res.conf + '</span>'
              + '<span class="badge badge-danger"  style="font-size:0.7rem;">❌ ' + res.nc + '</span>'
              + '<span class="badge badge-neutral" style="font-size:0.7rem;">⬜ ' + res.na + '</span>'
              + '</span></td>'
              + '<td style="white-space:nowrap;">'
              + '<button class="btn btn-ghost btn-sm btn-open-conf" data-cid="' + c.id + '">Abrir</button>'
              + '<button class="btn btn-ghost btn-sm btn-del-conf text-danger" data-cid="' + c.id + '">🗑</button>'
              + '</td>'
              + '</tr>';
          });

          html += '</tbody></table></div>';
        }
        html += '</div>';
        return html;
      }

      // ── Nível 2: Formulário da Conferência ──────────
      function renderFormConf(cid) {
        var confs   = Store.getArray('conferencias');
        var filiais = Store.getArray('filiais');
        var conf = confs.find(function (c) { return c.id === cid; });
        if (!conf) { confAtiva = null; draw(); return ''; }

        var fil = filiais.find(function (f) { return f.id === conf.filialId; }) || {};
        var grupos = Store.getArray('padraoGrupos').filter(function (g) { return g.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var padraoItens = Store.getArray('padraoItens').filter(function (i) { return i.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var confItens = getItens(cid);
        var res = calcResumo(cid);
        var finalizada = conf.status === 'finalizada';

        var html = '<div style="display:flex;flex-direction:column;gap:16px;">';

        // Cabeçalho
        html += '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">'
          + '<button class="btn btn-ghost btn-sm" id="btn-back-lista">← Voltar</button>'
          + '<div style="flex:1;">'
          + '<div style="font-weight:700;font-size:1rem;">' + E(fil.nome || '—') + '</div>'
          + '<div class="text-xs text-muted">'
          + (conf.data ? Utils.formatDate(conf.data) : '') + (conf.competencia ? ' · ' + Utils.formatCompetencia(conf.competencia) : '')
          + (conf.auditor ? ' · ' + E(conf.auditor) : '')
          + '</div>'
          + '</div>'
          + (finalizada
            ? '<span class="badge badge-success">Finalizada</span>'
            : '<button class="btn btn-primary" id="btn-finalizar">✔ Finalizar</button>')
          + '<button class="btn btn-ghost btn-sm" id="btn-imprimir">🖨 Imprimir</button>'
          + '</div>';

        // Resumo
        html += '<div style="display:flex;gap:10px;flex-wrap:wrap;">'
          + '<div class="card card-sm" style="flex:1;min-width:100px;text-align:center;"><div style="font-size:1.4rem;font-weight:700;color:var(--success);">' + res.conf + '</div><div class="text-xs text-muted">Conformes</div></div>'
          + '<div class="card card-sm" style="flex:1;min-width:100px;text-align:center;"><div style="font-size:1.4rem;font-weight:700;color:var(--danger);">'  + res.nc   + '</div><div class="text-xs text-muted">Não Conformes</div></div>'
          + '<div class="card card-sm" style="flex:1;min-width:100px;text-align:center;"><div style="font-size:1.4rem;font-weight:700;color:var(--text-muted);">' + res.na + '</div><div class="text-xs text-muted">Não Avaliados</div></div>'
          + '<div class="card card-sm" style="flex:1;min-width:100px;text-align:center;"><div style="font-size:1.4rem;font-weight:700;color:' + (res.totalDem < 0 ? 'var(--danger)' : 'var(--text)') + ';">' + res.totalDem.toFixed(1) + '</div><div class="text-xs text-muted">Demérito Total</div></div>'
          + '</div>';

        // Itens por grupo
        grupos.forEach(function (g) {
          var itensDo = padraoItens.filter(function (pi) { return pi.grupoId === g.id; });
          if (itensDo.length === 0) return;

          html += '<div class="card" style="padding:0;">'
            + '<div style="padding:12px 18px;border-bottom:1px solid var(--border);font-weight:700;font-size:0.88rem;">' + E(g.nome) + '</div>';

          itensDo.forEach(function (pi) {
            var ci = confItens.find(function (x) { return x.padraoItemId === pi.id; })
              || { id: '', status: 'nao-avaliado', observacao: '', dataNc: '', fotos: [], planoId: '' };
            var st = ci.status || 'nao-avaliado';
            var isNC = st === 'nao-conforme';

            html += '<div class="conf-item-row" id="cir-' + pi.id + '">'
              + '<div class="conf-item-info">'
              + '<div style="font-weight:600;font-size:0.88rem;">' + E(pi.nome) + '</div>'
              + (pi.regra ? '<div class="text-xs text-muted" style="margin-top:2px;">' + E(pi.regra) + '</div>' : '')
              + (pi.geraDemérito ? '<div class="text-xs" style="color:var(--warning);margin-top:2px;">Demérito: ' + (pi.pontoDemérito || 0).toFixed(1) + ' pts</div>' : '')
              + '</div>'
              + '<div class="conf-item-btns">';

            ITEM_STATUS.forEach(function (s) {
              html += '<button class="btn-conf-status' + (st === s.v ? ' active-' + s.v : '') + '"'
                + ' data-pid="' + pi.id + '" data-val="' + s.v + '"'
                + (finalizada ? ' disabled' : '')
                + ' title="' + s.l + '">' + s.icon + ' ' + s.l + '</button>';
            });

            html += '</div></div>';

            // NC expanded area
            if (isNC) {
              html += '<div class="conf-nc-expand" id="cnc-' + pi.id + '">'
                + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:8px;">'
                + '<div class="form-group"><label class="form-label" style="font-size:0.72rem;">Data da NC</label>'
                + '<input type="date" class="form-control conf-nc-data" data-pid="' + pi.id + '" value="' + E(ci.dataNc || '') + '"' + (finalizada ? ' disabled' : '') + '/></div>'
                + '<div class="form-group" style="display:flex;align-items:flex-end;">'
                + (ci.planoId
                  ? '<span class="badge badge-success" style="font-size:0.72rem;">✔ Plano criado</span>'
                  : (!finalizada ? '<button class="btn btn-sm btn-ghost btn-gerar-plano" data-pid="' + pi.id + '" data-iname="' + E(pi.nome) + '">📝 Gerar Plano</button>' : ''))
                + '</div></div>'
                + '<div class="form-group"><label class="form-label" style="font-size:0.72rem;">Observação</label>'
                + '<textarea class="form-control conf-nc-obs" data-pid="' + pi.id + '" rows="2"' + (finalizada ? ' disabled' : '') + '>' + E(ci.observacao || '') + '</textarea></div>'
                + renderFotos(ci, pi.id, finalizada)
                + '</div>';
            }
          });

          html += '</div>';
        });

        html += '</div>';
        return html;
      }

      function renderFotos(ci, piId, finalizada) {
        var fotos = ci.fotos || [];
        var html = '<div>'
          + '<div class="form-label" style="font-size:0.72rem;margin-bottom:6px;">Fotos (' + fotos.length + ')</div>'
          + '<div class="conf-foto-grid" id="fotos-' + piId + '">';

        fotos.forEach(function (f, idx) {
          html += '<div class="conf-foto-thumb" data-fotodata="' + E(f) + '" data-idx="' + idx + '" data-pid="' + piId + '">'
            + '<img src="' + f + '" alt="Foto ' + (idx + 1) + '"/>'
            + (!finalizada ? '<button class="conf-foto-del" data-idx="' + idx + '" data-pid="' + piId + '" title="Remover">✕</button>' : '')
            + '</div>';
        });

        if (!finalizada) {
          html += '<label class="conf-foto-add" title="Adicionar foto">'
            + '<input type="file" accept="image/*" class="conf-foto-input" data-pid="' + piId + '" style="display:none;" multiple/>'
            + '<span>+</span>'
            + '</label>';
        }

        html += '</div></div>';
        return html;
      }

      // ── Bind eventos do formulário ──────────────────
      function bindFormConf(cid) {
        var btnBack = container.querySelector('#btn-back-lista');
        var btnFin  = container.querySelector('#btn-finalizar');
        var btnImp  = container.querySelector('#btn-imprimir');

        if (btnBack) btnBack.onclick = function () { confAtiva = null; draw(); };

        if (btnFin) btnFin.onclick = function () {
          UI.confirm('Finalizar esta conferência? Não será possível editar depois.').then(function (ok) {
            if (!ok) return;
            var all = Store.getArray('conferencias');
            var idx = all.findIndex(function (c) { return c.id === cid; });
            if (idx !== -1) { all[idx].status = 'finalizada'; all[idx].finalizadaEm = Utils.isoNow(); }
            Store.setArray('conferencias', all);
            UI.Toast.success('Conferência finalizada!');
            draw();
          });
        };

        if (btnImp) btnImp.onclick = function () {
          var appEl = document.getElementById('app');
          var orig = appEl.className;
          appEl.classList.add('print-mode');
          window.print();
          window.onafterprint = function () {
            appEl.classList.remove('print-mode');
            window.onafterprint = null;
          };
        };

        // Botões de status por item
        container.querySelectorAll('.btn-conf-status').forEach(function (btn) {
          btn.onclick = function () {
            if (btn.disabled) return;
            var pid = btn.dataset.pid;
            var val = btn.dataset.val;
            salvarItem(cid, pid, 'status', val);
            // Se mudar para não-NC, limpa o expand
            if (val !== 'nao-conforme') salvarItem(cid, pid, 'observacao', '');
            draw();
          };
        });

        // Obs e data NC
        container.querySelectorAll('.conf-nc-obs').forEach(function (el) {
          el.onchange = function () { salvarItem(cid, el.dataset.pid, 'observacao', el.value); };
        });
        container.querySelectorAll('.conf-nc-data').forEach(function (el) {
          el.onchange = function () { salvarItem(cid, el.dataset.pid, 'dataNc', el.value); };
        });

        // Gerar plano de NC
        container.querySelectorAll('.btn-gerar-plano').forEach(function (btn) {
          btn.onclick = function () {
            var conf = Store.getArray('conferencias').find(function (c) { return c.id === cid; }) || {};
            var fil  = Store.getArray('filiais').find(function (f) { return f.id === conf.filialId; }) || {};
            var plano = {
              id: Utils.uid(), filialId: conf.filialId, segmento: '', setor: '',
              competencia: (conf.competencia || Utils.today().slice(0, 7)),
              oque:   'NC Padrão: ' + btn.dataset.iname,
              porque: 'Item não conforme — Conferência de ' + Utils.formatDate(conf.data || '') + ' — ' + E(fil.nome || ''),
              como: '', quem: E(conf.auditor || ''), quando: '', prazo: '',
              status: 'aberto', criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
            };
            var planos = Store.getArray('planos');
            planos.push(plano);
            Store.setArray('planos', planos);
            // Registra planoId no item
            var pid = btn.dataset.pid;
            salvarItem(cid, pid, 'planoId', plano.id);
            UI.Toast.success('Plano criado!');
            draw();
          };
        });

        // Upload de fotos
        container.querySelectorAll('.conf-foto-input').forEach(function (input) {
          input.onchange = function () {
            var pid   = input.dataset.pid;
            var files = Array.prototype.slice.call(input.files);
            if (!files.length) return;

            var reader = function (file) {
              return new Promise(function (resolve) {
                var fr = new FileReader();
                fr.onload = function (e) { resolve(e.target.result); };
                fr.readAsDataURL(file);
              });
            };

            Promise.all(files.map(reader)).then(function (base64s) {
              var all = Store.getArray('conferenciaItens');
              var idx = all.findIndex(function (i) { return i.conferenciaId === cid && i.padraoItemId === pid; });
              if (idx === -1) return;
              all[idx].fotos = (all[idx].fotos || []).concat(base64s);
              Store.setArray('conferenciaItens', all);
              draw();
            });
          };
        });

        // Visualizar foto (modal)
        container.querySelectorAll('.conf-foto-thumb').forEach(function (el) {
          el.querySelector('img').onclick = function () {
            var src = el.dataset.fotodata;
            UI.Modal.open({
              title: 'Foto da NC',
              body: '<div style="text-align:center;">'
                + '<img src="' + src + '" style="max-width:100%;max-height:70vh;border-radius:6px;" alt="Foto NC"/>'
                + '</div>'
            });
          };
        });

        // Remover foto
        container.querySelectorAll('.conf-foto-del').forEach(function (btn) {
          btn.onclick = function (e) {
            e.stopPropagation();
            var pid = btn.dataset.pid;
            var idx = Number(btn.dataset.idx);
            var all = Store.getArray('conferenciaItens');
            var ci  = all.findIndex(function (i) { return i.conferenciaId === cid && i.padraoItemId === pid; });
            if (ci === -1) return;
            all[ci].fotos = (all[ci].fotos || []).filter(function (_, i) { return i !== idx; });
            Store.setArray('conferenciaItens', all);
            draw();
          };
        });
      }

      // ── Draw principal ──────────────────────────────
      function draw() {
        if (confAtiva) {
          container.innerHTML = renderFormConf(confAtiva);
          bindFormConf(confAtiva);
        } else {
          container.innerHTML = renderLista();

          var btnNova = container.querySelector('#btn-nova-conf');
          if (btnNova) btnNova.onclick = novaConferencia;

          container.querySelectorAll('.btn-open-conf').forEach(function (btn) {
            btn.onclick = function () {
              confAtiva = btn.dataset.cid;
              initItensConf(confAtiva);
              draw();
            };
          });

          container.querySelectorAll('.btn-del-conf').forEach(function (btn) {
            btn.onclick = function () {
              UI.confirm('Excluir esta conferência e todos seus itens?').then(function (ok) {
                if (!ok) return;
                var cid = btn.dataset.cid;
                Store.setArray('conferencias', Store.getArray('conferencias').filter(function (c) { return c.id !== cid; }));
                Store.setArray('conferenciaItens', Store.getArray('conferenciaItens').filter(function (i) { return i.conferenciaId !== cid; }));
                UI.Toast.success('Conferência excluída.');
                draw();
              });
            };
          });
        }
      }

      draw();
    }
  };
})();
