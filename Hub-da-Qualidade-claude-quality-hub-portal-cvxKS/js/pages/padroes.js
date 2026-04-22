// =====================================================
// PADRÕES — Hierárquico (Grupos > Itens) + Conferência por Filial
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['padroes'] = {
    render: function (container) {
      var aba = 'padroes';
      var filialConf = '';
      var E = Utils.esc;

      var CONF_STATUS = [
        { v: 'conforme',     l: 'Conforme',     css: 'badge-success' },
        { v: 'nao-conforme', l: 'Não Conforme', css: 'badge-danger'  },
        { v: 'nao-avaliado', l: 'Não Avaliado', css: 'badge-neutral' }
      ];

      function confBadge(s) {
        var opt = CONF_STATUS.find(function (x) { return x.v === s; }) || CONF_STATUS[2];
        return '<span class="badge ' + opt.css + '" style="font-size:0.72rem;">' + opt.l + '</span>';
      }

      // ── TAB: Padrões Mercedes ───────────────────────
      function openGrupoForm(grupo) {
        var isNew = !grupo;
        var g = grupo || { id: Utils.uid(), nome: '', descricao: '', ordem: 99, ativo: true };
        UI.Modal.open({
          title: isNew ? 'Novo Grupo' : 'Editar Grupo',
          body: '<div style="display:flex;flex-direction:column;gap:10px;">'
            + '<div class="form-group"><label class="form-label">Nome *</label>'
            + '<input class="form-control" id="pg-nome" value="' + E(g.nome) + '"/></div>'
            + '<div class="form-group"><label class="form-label">Descrição</label>'
            + '<textarea class="form-control" id="pg-desc" rows="2">' + E(g.descricao || '') + '</textarea></div>'
            + '<div class="form-group"><label class="form-label">Ordem</label>'
            + '<input type="number" class="form-control" id="pg-ordem" value="' + g.ordem + '"/></div>'
            + '<label style="display:flex;align-items:center;gap:8px;font-size:13px;">'
            + '<input type="checkbox" id="pg-ativo"' + (g.ativo ? ' checked' : '') + '/> Ativo</label>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="pg-cancel">Cancelar</button>'
            + '<button class="btn btn-primary" id="pg-save">Salvar</button>'
        });
        setTimeout(function () {
          var btnC = document.getElementById('pg-cancel');
          var btnS = document.getElementById('pg-save');
          if (btnC) btnC.onclick = function () { UI.Modal.close(); };
          if (btnS) btnS.onclick = function () {
            var nome = document.getElementById('pg-nome').value.trim();
            if (!nome) { UI.Toast.error('Nome é obrigatório.'); return; }
            var novo = Object.assign({}, g, {
              nome:     nome,
              descricao: document.getElementById('pg-desc').value,
              ordem:    Number(document.getElementById('pg-ordem').value) || 99,
              ativo:    document.getElementById('pg-ativo').checked
            });
            var all = Store.getArray('padraoGrupos');
            var wasNew = isNew;
            if (isNew) {
              all.push(novo);
              isNew = false;
            } else {
              var idx = all.findIndex(function (x) { return x.id === g.id; });
              if (idx !== -1) all[idx] = novo;
            }
            g = novo;
            Store.setArray('padraoGrupos', all);
            UI.Toast.success(wasNew ? 'Grupo criado.' : 'Grupo atualizado.');
            drawAba();
          };
        }, 0);
      }

      function openItemForm(item, grupoId) {
        var isNew = !item;
        var it = item || { id: Utils.uid(), grupoId: grupoId, nome: '', regra: '', impacto: '', geraDemérito: false, pontoDemérito: 0, ordem: 99, ativo: true };
        UI.Modal.open({
          title: isNew ? 'Novo Item' : 'Editar Item',
          body: '<div style="display:flex;flex-direction:column;gap:10px;">'
            + '<div class="form-group"><label class="form-label">Nome *</label>'
            + '<input class="form-control" id="pi-nome" value="' + E(it.nome) + '"/></div>'
            + '<div class="form-group"><label class="form-label">Regra / Critério</label>'
            + '<textarea class="form-control" id="pi-regra" rows="2">' + E(it.regra || '') + '</textarea></div>'
            + '<div class="form-group"><label class="form-label">Impacto</label>'
            + '<textarea class="form-control" id="pi-impacto" rows="2">' + E(it.impacto || '') + '</textarea></div>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">'
            + '<div class="form-group"><label class="form-label">Ponto de Demérito</label>'
            + '<input type="number" step="0.5" class="form-control" id="pi-pont" value="' + (it.pontoDemérito || 0) + '"/></div>'
            + '<div class="form-group"><label class="form-label">Ordem</label>'
            + '<input type="number" class="form-control" id="pi-ordem" value="' + (it.ordem || 99) + '"/></div>'
            + '</div>'
            + '<div style="display:flex;gap:16px;flex-wrap:wrap;">'
            + '<label style="display:flex;align-items:center;gap:8px;font-size:13px;"><input type="checkbox" id="pi-dem"' + (it.geraDemérito ? ' checked' : '') + '/> Gera Demérito</label>'
            + '<label style="display:flex;align-items:center;gap:8px;font-size:13px;"><input type="checkbox" id="pi-ativo"' + (it.ativo !== false ? ' checked' : '') + '/> Ativo</label>'
            + '</div></div>',
          footer: '<button class="btn btn-secondary" id="pi-cancel">Cancelar</button>'
            + '<button class="btn btn-primary" id="pi-save">Salvar</button>'
        });
        setTimeout(function () {
          var btnC = document.getElementById('pi-cancel');
          var btnS = document.getElementById('pi-save');
          if (btnC) btnC.onclick = function () { UI.Modal.close(); };
          if (btnS) btnS.onclick = function () {
            var nome = document.getElementById('pi-nome').value.trim();
            if (!nome) { UI.Toast.error('Nome é obrigatório.'); return; }
            var novo = Object.assign({}, it, {
              nome:         nome,
              grupoId:      grupoId || it.grupoId,
              regra:        document.getElementById('pi-regra').value,
              impacto:      document.getElementById('pi-impacto').value,
              pontoDemérito: Number(document.getElementById('pi-pont').value) || 0,
              ordem:        Number(document.getElementById('pi-ordem').value) || 99,
              geraDemérito: document.getElementById('pi-dem').checked,
              ativo:        document.getElementById('pi-ativo').checked
            });
            var all = Store.getArray('padraoItens');
            var wasNew = isNew;
            if (isNew) {
              all.push(novo);
              isNew = false;
            } else {
              var idx = all.findIndex(function (x) { return x.id === it.id; });
              if (idx !== -1) all[idx] = novo;
            }
            it = novo;
            Store.setArray('padraoItens', all);
            UI.Toast.success(wasNew ? 'Item criado.' : 'Item atualizado.');
            drawAba();
          };
        }, 0);
      }

      function renderPadroes() {
        var grupos = Store.getArray('padraoGrupos').filter(function (g) { return g.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var itens  = Store.getArray('padraoItens').filter(function (i) { return i.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });

        var totalDemeritos = itens.filter(function (i) { return i.geraDemérito; })
          .reduce(function (acc, i) { return acc + (i.pontoDemérito || 0); }, 0);

        var html = '<div style="display:flex;flex-direction:column;gap:16px;">';

        // Header com totais e botão
        html += '<div class="flex items-center justify-between">'
          + '<span class="text-muted text-sm">' + grupos.length + ' grupo(s) · ' + itens.length + ' item(ns) · Demérito potencial: <strong>' + totalDemeritos.toFixed(1) + ' pts</strong></span>'
          + '<div style="display:flex;gap:8px;">'
          + '<button class="btn btn-outline" id="btn-novo-item-fab">+ Novo Item</button>'
          + '<button class="btn btn-primary" id="btn-novo-grupo">+ Novo Grupo</button>'
          + '</div>'
          + '</div>';

        if (grupos.length === 0) {
          html += UI.emptyState({ icon: '✅', title: 'Nenhum grupo cadastrado', desc: 'Clique em "+ Novo Grupo" para começar.' });
        } else {
          grupos.forEach(function (g) {
            var itensDo = itens.filter(function (i) { return i.grupoId === g.id; });
            var demGrupo = itensDo.filter(function (i) { return i.geraDemérito; })
              .reduce(function (acc, i) { return acc + (i.pontoDemérito || 0); }, 0);

            html += '<div class="accordion-item padrao-grupo-card" id="pg-acc-' + g.id + '">'
              + '<div class="accordion-header padrao-grupo-header" data-acc="pg-acc-' + g.id + '">'
              + '<div>'
              + '<span style="font-weight:700;">' + E(g.nome) + '</span>'
              + '<span class="text-xs text-muted" style="margin-left:10px;">' + itensDo.length + ' item(ns)</span>'
              + (demGrupo < 0 ? '<span class="badge badge-warning" style="margin-left:8px;font-size:0.72rem;">' + demGrupo.toFixed(1) + ' dem.</span>' : '')
              + '</div>'
              + '<div style="display:flex;gap:8px;align-items:center;">'
              + '<button class="btn btn-ghost btn-sm btn-edit-grupo" data-gid="' + g.id + '">✏</button>'
              + '<button class="btn btn-ghost btn-sm btn-del-grupo text-danger" data-gid="' + g.id + '">🗑</button>'
              + '<span class="accordion-arrow">▼</span>'
              + '</div>'
              + '</div>'
              + '<div class="accordion-body">';

            if (g.descricao) {
              html += '<div class="text-xs text-muted" style="padding:8px 0 12px;">' + E(g.descricao) + '</div>';
            }

            if (itensDo.length === 0) {
              html += '<div class="text-sm text-muted" style="padding:8px 0;">Nenhum item. <button class="btn btn-ghost btn-sm btn-novo-item" data-gid="' + g.id + '">+ Adicionar item</button></div>';
            } else {
              html += '<div class="table-wrap" style="border:none;margin:0;">'
                + '<table style="width:100%;font-size:0.83rem;"><thead><tr>'
                + '<th style="text-align:left;">Item</th>'
                + '<th style="text-align:left;">Regra / Critério</th>'
                + '<th style="text-align:center;">Demérito</th>'
                + '<th></th>'
                + '</tr></thead><tbody>';
              itensDo.forEach(function (it) {
                html += '<tr>'
                  + '<td style="font-weight:500;min-width:160px;">' + E(it.nome) + '</td>'
                  + '<td class="text-xs text-muted" style="max-width:280px;">' + E(it.regra || '') + '</td>'
                  + '<td style="text-align:center;">'
                  + (it.geraDemérito
                    ? '<span class="badge badge-warning" style="font-size:0.7rem;">' + (it.pontoDemérito || 0).toFixed(1) + '</span>'
                    : '<span class="text-muted">—</span>')
                  + '</td>'
                  + '<td style="white-space:nowrap;">'
                  + '<button class="btn btn-ghost btn-sm btn-edit-item" data-iid="' + it.id + '">✏</button>'
                  + '<button class="btn btn-ghost btn-sm btn-del-item text-danger" data-iid="' + it.id + '">🗑</button>'
                  + '</td>'
                  + '</tr>';
              });
              html += '</tbody></table></div>'
                + '<div style="padding:10px 0 0;"><button class="btn btn-ghost btn-sm btn-novo-item" data-gid="' + g.id + '">+ Adicionar item</button></div>';
            }

            html += '</div></div>';
          });
        }
        html += '</div>';
        return html;
      }

      // ── TAB: Conferência por Filial ─────────────────
      function getConfItem(filialId, itemId) {
        return Store.getArray('padraoConferencia')
          .find(function (c) { return c.filialId === filialId && c.itemId === itemId; }) || null;
      }

      function saveConfItem(filialId, itemId, campo, valor) {
        var all = Store.getArray('padraoConferencia');
        var idx = all.findIndex(function (c) { return c.filialId === filialId && c.itemId === itemId; });
        if (idx === -1) {
          all.push({ id: Utils.uid(), filialId: filialId, itemId: itemId, status: 'nao-avaliado', observacoes: '', atualizadoEm: Utils.isoNow() });
          idx = all.length - 1;
        }
        all[idx][campo] = valor;
        all[idx].atualizadoEm = Utils.isoNow();
        Store.setArray('padraoConferencia', all);
      }

      var confGrupoFiltro = '';
      var confStatusFiltro = '';

      function renderConferencia() {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var grupos  = Store.getArray('padraoGrupos').filter(function (g) { return g.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var itens   = Store.getArray('padraoItens').filter(function (i) { return i.ativo; })
          .sort(function (a, b) { return a.ordem - b.ordem; });
        var confs   = Store.getArray('padraoConferencia');

        if (!filialConf && filiais.length > 0) filialConf = filiais[0].id;

        var chips = filiais.map(function (f) {
          return '<button class="filial-chip' + (f.id === filialConf ? ' active' : '') + '" data-id="' + f.id + '">' + E(f.nome) + '</button>';
        }).join('');

        var grupoOpts = '<option value="">Todos os grupos</option>'
          + grupos.map(function (g) {
              return '<option value="' + g.id + '"' + (g.id === confGrupoFiltro ? ' selected' : '') + '>' + E(g.nome) + '</option>';
            }).join('');
        var statusOpts = '<option value="">Todos os status</option>'
          + CONF_STATUS.map(function (s) {
              return '<option value="' + s.v + '"' + (s.v === confStatusFiltro ? ' selected' : '') + '>' + s.l + '</option>';
            }).join('');

        var totalDem = 0;
        var itensFiltrados = itens.filter(function (i) {
          var c = confs.find(function (x) { return x.filialId === filialConf && x.itemId === i.id; });
          return c && c.status === 'nao-conforme';
        });
        itensFiltrados.forEach(function (i) { totalDem += (i.pontoDemérito || 0); });

        var gruposMostrar = confGrupoFiltro
          ? grupos.filter(function (g) { return g.id === confGrupoFiltro; })
          : grupos;

        var tabelaGrupos = gruposMostrar.map(function (g) {
          var itensDo = itens.filter(function (i) { return i.grupoId === g.id; });
          if (confStatusFiltro) {
            itensDo = itensDo.filter(function (it) {
              var c = confs.find(function (x) { return x.filialId === filialConf && x.itemId === it.id; });
              var st = (c && c.status) || 'nao-avaliado';
              return st === confStatusFiltro;
            });
          }
          if (itensDo.length === 0) return '';

          var ncGrupo = 0;
          var rows = itensDo.map(function (it) {
            var c = confs.find(function (x) { return x.filialId === filialConf && x.itemId === it.id; }) || {};
            var st = c.status || 'nao-avaliado';
            if (st === 'nao-conforme') ncGrupo += (it.pontoDemérito || 0);

            var stOpts = CONF_STATUS.map(function (s) {
              return '<option value="' + s.v + '"' + (s.v === st ? ' selected' : '') + '>' + s.l + '</option>';
            }).join('');

            return '<tr>'
              + '<td style="font-weight:500;">' + E(it.nome) + '</td>'
              + '<td class="text-xs text-muted">' + E(it.regra || '') + '</td>'
              + '<td style="text-align:center;">'
              + (it.geraDemérito
                ? '<span class="badge badge-warning" style="font-size:0.7rem;">' + (it.pontoDemérito || 0).toFixed(1) + '</span>'
                : '<span class="text-muted">—</span>')
              + '</td>'
              + '<td><select class="form-control conf-st-sel" data-iid="' + it.id + '" style="font-size:12px;padding:4px 8px;min-width:140px;">' + stOpts + '</select></td>'
              + '<td>'
              + (st === 'nao-conforme'
                ? '<button class="btn btn-ghost btn-sm btn-conf-plano" data-iid="' + it.id + '" data-iname="' + E(it.nome) + '" title="Criar plano de ação">📝 Plano</button>'
                : '')
              + '</td>'
              + '</tr>';
          }).join('');

          return '<div class="card" style="padding:0;margin-bottom:16px;">'
            + '<div style="padding:12px 18px 10px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;">'
            + '<span style="font-weight:700;font-size:0.88rem;">' + E(g.nome) + '</span>'
            + (ncGrupo < 0 ? '<span class="badge badge-danger" style="font-size:0.72rem;">Demérito: ' + ncGrupo.toFixed(1) + '</span>' : '')
            + '</div>'
            + '<div class="table-wrap" style="border:none;">'
            + '<table style="width:100%;"><thead><tr>'
            + '<th>Item</th><th>Critério</th><th style="text-align:center;">Dem.</th><th>Status</th><th></th>'
            + '</tr></thead><tbody>' + rows + '</tbody></table>'
            + '</div></div>';
        }).join('');

        return '<div style="display:flex;flex-direction:column;gap:14px;">'
          + '<div class="filial-selector">' + chips + '</div>'
          + '<div class="filter-bar">'
          + '<div class="filter-field"><label class="filter-label">Grupo</label>'
          + '<select class="filter-control" id="conf-grupo-filtro">' + grupoOpts + '</select></div>'
          + '<div class="filter-field"><label class="filter-label">Status</label>'
          + '<select class="filter-control" id="conf-status-filtro">' + statusOpts + '</select></div>'
          + '</div>'
          + (totalDem < 0
            ? '<div style="padding:10px 14px;background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:8px;font-size:0.85rem;">'
              + '⚠️ Total de Deméritos aplicados: <strong style="color:var(--danger);">' + totalDem.toFixed(1) + ' pts</strong>'
              + '</div>'
            : '')
          + (filialConf ? tabelaGrupos || UI.emptyState({ icon: '✅', title: 'Nenhum item corresponde aos filtros.' })
            : UI.emptyState({ icon: '✅', title: 'Selecione uma filial' }))
          + '</div>';
      }

      // ── Render principal ────────────────────────────
      function drawAba() {
        var tabs = '<div class="tabs" style="margin-bottom:16px;">'
          + '<button class="tab-btn' + (aba === 'padroes' ? ' active' : '') + '" data-tab="padroes">Padrões Mercedes</button>'
          + '<button class="tab-btn' + (aba === 'conferencia' ? ' active' : '') + '" data-tab="conferencia">Conferência por Filial</button>'
          + '</div>';

        var content = aba === 'padroes' ? renderPadroes() : renderConferencia();
        container.innerHTML = tabs + content;

        container.querySelectorAll('.tab-btn').forEach(function (btn) {
          btn.onclick = function () { aba = btn.dataset.tab; drawAba(); };
        });

        if (aba === 'padroes') {
          var btnNG = container.querySelector('#btn-novo-grupo');
          if (btnNG) btnNG.onclick = function () { openGrupoForm(null); };

          var btnNIF = container.querySelector('#btn-novo-item-fab');
          if (btnNIF) btnNIF.onclick = function () {
            var grupos = Store.getArray('padraoGrupos').filter(function (g) { return g.ativo; });
            if (grupos.length === 0) { UI.Toast.error('Crie um grupo primeiro.'); return; }
            openItemForm(null, grupos[0].id);
          };

          container.querySelectorAll('.accordion-header').forEach(function (h) {
            h.onclick = function (e) {
              if (e.target.closest('button')) return; // não colapsa se clicou no botão
              container.querySelector('#' + h.dataset.acc).classList.toggle('open');
            };
          });

          container.querySelectorAll('.btn-edit-grupo').forEach(function (btn) {
            btn.onclick = function (e) { e.stopPropagation();
              var g = Store.getArray('padraoGrupos').find(function (x) { return x.id === btn.dataset.gid; });
              if (g) openGrupoForm(g);
            };
          });
          container.querySelectorAll('.btn-del-grupo').forEach(function (btn) {
            btn.onclick = function (e) { e.stopPropagation();
              UI.confirm('Excluir este grupo e todos seus itens?').then(function (ok) {
                if (!ok) return;
                var gid = btn.dataset.gid;
                Store.setArray('padraoGrupos', Store.getArray('padraoGrupos').filter(function (x) { return x.id !== gid; }));
                Store.setArray('padraoItens',  Store.getArray('padraoItens').filter(function (x) { return x.grupoId !== gid; }));
                UI.Toast.success('Grupo excluído.');
                drawAba();
              });
            };
          });

          container.querySelectorAll('.btn-novo-item').forEach(function (btn) {
            btn.onclick = function (e) { e.stopPropagation(); openItemForm(null, btn.dataset.gid); };
          });
          container.querySelectorAll('.btn-edit-item').forEach(function (btn) {
            btn.onclick = function (e) { e.stopPropagation();
              var it = Store.getArray('padraoItens').find(function (x) { return x.id === btn.dataset.iid; });
              if (it) openItemForm(it, it.grupoId);
            };
          });
          container.querySelectorAll('.btn-del-item').forEach(function (btn) {
            btn.onclick = function (e) { e.stopPropagation();
              UI.confirm('Excluir este item?').then(function (ok) {
                if (!ok) return;
                Store.setArray('padraoItens', Store.getArray('padraoItens').filter(function (x) { return x.id !== btn.dataset.iid; }));
                UI.Toast.success('Item excluído.');
                drawAba();
              });
            };
          });

          // Abrir todos os grupos por default
          container.querySelectorAll('.padrao-grupo-card').forEach(function (el) {
            el.classList.add('open');
          });
        }

        if (aba === 'conferencia') {
          container.querySelectorAll('.filial-chip').forEach(function (chip) {
            chip.onclick = function () { filialConf = chip.dataset.id; drawAba(); };
          });

          var cgEl = container.querySelector('#conf-grupo-filtro');
          var csEl = container.querySelector('#conf-status-filtro');
          if (cgEl) cgEl.onchange = function () { confGrupoFiltro  = this.value; drawAba(); };
          if (csEl) csEl.onchange = function () { confStatusFiltro = this.value; drawAba(); };

          container.querySelectorAll('.conf-st-sel').forEach(function (sel) {
            sel.onchange = function () {
              saveConfItem(filialConf, sel.dataset.iid, 'status', sel.value);
              drawAba();
            };
          });

          container.querySelectorAll('.btn-conf-plano').forEach(function (btn) {
            btn.onclick = function () {
              var filiais = Store.getArray('filiais');
              var fil = filiais.find(function (f) { return f.id === filialConf; }) || {};
              var plano = {
                id: Utils.uid(), filialId: filialConf, segmento: '', setor: '',
                competencia: Utils.today().slice(0, 7),
                oque:   'NC Padrão: ' + btn.dataset.iname,
                porque: 'Item não conforme identificado na conferência de padrões — ' + E(fil.nome || ''),
                como: '', quem: '', quando: '', prazo: '',
                status: 'aberto', criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
              };
              var planos = Store.getArray('planos');
              planos.push(plano);
              Store.setArray('planos', planos);
              UI.Toast.success('Plano de ação criado!');
              Router.goto('planos');
            };
          });
        }
      }

      drawAba();
    }
  };
})();
