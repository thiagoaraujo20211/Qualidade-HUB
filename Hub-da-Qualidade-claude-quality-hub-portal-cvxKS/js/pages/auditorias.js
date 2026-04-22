// =====================================================
// AUDITORIAS INTERNAS — E3 (multi-tipo, expandable)
// =====================================================
(function () {
  window.Pages = window.Pages || {};

  // ── store helpers ────────────────────────────────
  function getAuditorias() { return Store.getArray('auditorias'); }
  function getAuditoria(id) { return getAuditorias().find(function (a) { return a.id === id; }) || null; }
  function saveAuditoria(a) {
    var list = getAuditorias();
    var idx  = list.findIndex(function (x) { return x.id === a.id; });
    if (idx >= 0) list[idx] = a; else list.unshift(a);
    Store.setArray('auditorias', list);
  }
  function deleteAuditoria(id) {
    Store.setArray('auditorias', getAuditorias().filter(function (a) { return a.id !== id; }));
    Store.setArray('auditoriaItens', Store.getArray('auditoriaItens').filter(function (i) { return i.auditoriaId !== id; }));
  }
  function getItens(auditoriaId) {
    return Store.getArray('auditoriaItens').filter(function (i) { return i.auditoriaId === auditoriaId; });
  }
  function saveItem(item) {
    var list = Store.getArray('auditoriaItens');
    var idx  = list.findIndex(function (x) { return x.id === item.id; });
    if (idx >= 0) list[idx] = item; else list.push(item);
    Store.setArray('auditoriaItens', list);
  }
  function deleteItem(id) {
    Store.setArray('auditoriaItens', Store.getArray('auditoriaItens').filter(function (i) { return i.id !== id; }));
  }

  // ── domain helpers ───────────────────────────────
  function filialNome(id) {
    var f = Store.getArray('filiais').find(function (f) { return f.id === id; });
    return f ? f.nome : id;
  }
  function tipoLabel(t) {
    return { qualidade: 'Qualidade', 'mercedes-benz': 'Mercedes-Benz' }[t] || t;
  }
  function tipoCSS(t) {
    return t === 'mercedes-benz' ? 'badge-info' : 'badge-neutral';
  }
  function statusLabel(s) {
    return { planejamento: 'Planejamento', realizada: 'Realizada' }[s] || s;
  }
  function statusCSS(s) {
    return s === 'realizada' ? 'badge-success' : 'badge-warning';
  }
  function confLabel(c) {
    return { conforme: 'Conforme', 'nao-conforme': 'NC', 'nao-aplicavel': 'N/A' }[c] || '—';
  }
  function confCSS(c) {
    return { conforme: 'badge-success', 'nao-conforme': 'badge-danger', 'nao-aplicavel': 'badge-neutral' }[c] || 'badge-neutral';
  }
  function itemTipoLabel(t) {
    return { indicador: 'Indicador', mgp: 'MGP', padrao: 'Padrão', manual: 'Manual' }[t] || t;
  }
  function itemTipoCSS(t) {
    return { indicador: 'aud-tipo-indicador', mgp: 'aud-tipo-mgp', padrao: 'aud-tipo-padrao', manual: 'aud-tipo-manual' }[t] || '';
  }

  // ── pontuação ────────────────────────────────────
  function calcPontuacao(auditoriaId) {
    var itens = getItens(auditoriaId).filter(function (i) { return i.conformidade && i.conformidade !== 'nao-aplicavel'; });
    if (!itens.length) return null;
    var conformes = itens.filter(function (i) { return i.conformidade === 'conforme'; }).length;
    return Math.round((conformes / itens.length) * 100);
  }

  // ── contexto do item (dados do objeto referenciado) ──
  function getContexto(item) {
    if (item.tipoItem === 'indicador') {
      var ind = Store.getArray('indicadores').find(function (i) { return i.id === item.refId; });
      if (!ind) return null;
      return { titulo: ind.nome, desc: ind.unidade + ' · Meta: ' + ind.meta, extra: '' };
    }
    if (item.tipoItem === 'mgp') {
      var q = Store.getArray('mgpQuestoes').find(function (x) { return x.id === item.refId; });
      if (!q) return null;
      var f = Store.getArray('mgpFundamentos').find(function (x) { return x.id === q.fundamentoId; });
      return { titulo: (f ? f.nome + ' — ' : '') + q.texto.substring(0, 80), desc: '', extra: '' };
    }
    if (item.tipoItem === 'padrao') {
      var pi = Store.getArray('padraoItens').find(function (x) { return x.id === item.refId; });
      if (!pi) return null;
      var pg = Store.getArray('padraoGrupos').find(function (x) { return x.id === pi.grupoId; });
      return { titulo: pi.nome, desc: (pg ? pg.nome + ' · ' : '') + (pi.regra || ''), extra: pi.impacto || '' };
    }
    return null;
  }

  // ── exportar Markdown ────────────────────────────
  function exportarMarkdown(a) {
    var filial    = filialNome(a.filialId);
    var itens     = getItens(a.id);
    var pontuacao = calcPontuacao(a.id);
    var linhas = [
      '# Relatório de Auditoria — ' + filial,
      '',
      '**Tipo:** ' + tipoLabel(a.tipo) + '  ',
      '**Data:** ' + Utils.formatDate(a.dataAuditoria + 'T12:00:00') + '  ',
      '**Competência:** ' + Utils.formatCompetencia(a.competencia) + '  ',
      '**Auditor:** ' + (a.auditor || '—') + '  ',
      '**Status:** ' + statusLabel(a.status) + '  ',
      '**Pontuação:** ' + (pontuacao !== null ? pontuacao + '%' : '—'),
      '', '---', '', '## Itens Auditados', ''
    ];
    itens.forEach(function (it) {
      var ctx = getContexto(it);
      linhas.push('- **[' + itemTipoLabel(it.tipoItem) + ']** ' + (ctx ? ctx.titulo : it.titulo || '—') + ' → ' + confLabel(it.conformidade));
      if (it.observacao) linhas.push('  > ' + it.observacao);
    });
    if (a.observacoes) linhas.push('', '---', '', '## Observações', '', a.observacoes);
    var blob = new Blob([linhas.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    var url  = URL.createObjectURL(blob);
    var el   = document.createElement('a');
    el.href  = url;
    el.download = 'auditoria-' + filial.replace(/\s+/g, '-').toLowerCase() + '-' + (a.dataAuditoria || Utils.today()) + '.md';
    el.click();
    URL.revokeObjectURL(url);
  }

  // ─────────────────────────────────────────────────
  // VIEW 1 — Lista
  // ─────────────────────────────────────────────────
  function renderLista(container) {
    var cfg     = Store.getConfig();
    var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
    var filtros = { filialId: '', tipo: '', status: '', competencia: cfg.competenciaAtiva };

    function render() {
      var lista = getAuditorias().filter(function (a) {
        if (filtros.filialId    && a.filialId    !== filtros.filialId)    return false;
        if (filtros.tipo        && a.tipo        !== filtros.tipo)        return false;
        if (filtros.status      && a.status      !== filtros.status)      return false;
        if (filtros.competencia && a.competencia !== filtros.competencia) return false;
        return true;
      });

      var optsFiliais = '<option value="">Todas as filiais</option>' +
        filiais.map(function (f) {
          return '<option value="' + f.id + '"' + (filtros.filialId === f.id ? ' selected' : '') + '>' + Utils.esc(f.nome) + '</option>';
        }).join('');

      var listaHtml = !lista.length
        ? UI.emptyState({ icon: '🔍', title: 'Nenhuma auditoria encontrada', desc: 'Ajuste os filtros ou crie uma nova auditoria.' })
        : lista.map(function (a) {
          var pct      = calcPontuacao(a.id);
          var qtdItens = getItens(a.id).length;
          var barColor = pct !== null ? (pct >= 80 ? 'var(--success)' : pct >= 60 ? 'var(--warning)' : 'var(--danger)') : 'var(--border)';
          return '<div class="card" style="margin-bottom:10px">' +
            '<div style="display:flex;align-items:flex-start;gap:12px">' +
            '<div style="font-size:1.8rem;line-height:1;flex-shrink:0">🔎</div>' +
            '<div style="flex:1;min-width:0">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">' +
            '<strong>' + Utils.esc(filialNome(a.filialId)) + '</strong>' +
            '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
            '<span class="badge ' + tipoCSS(a.tipo) + '">' + tipoLabel(a.tipo) + '</span>' +
            '<span class="badge ' + statusCSS(a.status) + '">' + statusLabel(a.status) + '</span>' +
            '<span class="badge badge-neutral">' + Utils.formatCompetencia(a.competencia) + '</span>' +
            '</div></div>' +
            '<div style="font-size:.85rem;color:var(--text-muted);display:flex;gap:12px;flex-wrap:wrap;margin-bottom:6px">' +
            '<span>📅 ' + Utils.formatDate(a.dataAuditoria + 'T12:00:00') + '</span>' +
            (a.auditor ? '<span>👤 ' + Utils.esc(a.auditor) + '</span>' : '') +
            '<span>📋 ' + qtdItens + ' itens</span>' +
            '</div>' +
            (pct !== null ? '<div><div style="display:flex;justify-content:space-between;font-size:.8rem;color:var(--text-muted);margin-bottom:2px"><span>Conformidade</span><span style="font-weight:700;color:' + barColor + '">' + pct + '%</span></div>' +
            '<div style="background:var(--border);border-radius:4px;height:6px;overflow:hidden"><div style="width:' + pct + '%;height:100%;background:' + barColor + ';transition:width .3s"></div></div></div>' : '') +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">' +
            '<button class="btn btn-primary btn-sm btn-abrir-a" data-id="' + a.id + '">Abrir</button>' +
            '<button class="btn btn-danger btn-sm btn-del-a" data-id="' + a.id + '">✕</button>' +
            '</div></div></div>';
        }).join('');

      var optsFiliais2 = '<option value="">Selecione...</option>' +
        filiais.map(function (f) { return '<option value="' + f.id + '">' + Utils.esc(f.nome) + '</option>'; }).join('');

      container.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px">' +
        '<h2 style="margin:0">Auditorias</h2>' +
        '<button class="btn btn-primary" id="btn-nova-aud">+ Nova Auditoria</button>' +
        '</div>' +
        '<div class="filter-bar" style="margin-bottom:14px">' +
        '<div class="filter-field"><label class="filter-label">Filial</label><select id="f-filial" class="filter-control">' + optsFiliais + '</select></div>' +
        '<div class="filter-field"><label class="filter-label">Tipo</label><select id="f-tipo" class="filter-control">' +
        '<option value="">Todos</option>' +
        '<option value="qualidade"' + (filtros.tipo === 'qualidade' ? ' selected' : '') + '>Qualidade</option>' +
        '<option value="mercedes-benz"' + (filtros.tipo === 'mercedes-benz' ? ' selected' : '') + '>Mercedes-Benz</option>' +
        '</select></div>' +
        '<div class="filter-field"><label class="filter-label">Status</label><select id="f-status" class="filter-control">' +
        '<option value="">Todos</option>' +
        '<option value="planejamento"' + (filtros.status === 'planejamento' ? ' selected' : '') + '>Planejamento</option>' +
        '<option value="realizada"' + (filtros.status === 'realizada' ? ' selected' : '') + '>Realizada</option>' +
        '</select></div>' +
        '<div class="filter-field"><label class="filter-label">Competência</label><input type="month" id="f-comp" class="filter-control" value="' + filtros.competencia + '"></div>' +
        '</div>' +
        '<div id="lista-aud">' + listaHtml + '</div>';

      container.querySelector('#f-filial').onchange  = function () { filtros.filialId    = this.value; render(); };
      container.querySelector('#f-tipo').onchange    = function () { filtros.tipo        = this.value; render(); };
      container.querySelector('#f-status').onchange  = function () { filtros.status      = this.value; render(); };
      container.querySelector('#f-comp').onchange    = function () { filtros.competencia = this.value; render(); };

      container.querySelector('#btn-nova-aud').onclick = function () {
        UI.Modal.open('Nova Auditoria',
          '<div class="form-group"><label>Filial *</label>' +
          '<select id="na-filial" class="form-control"><option value="">Selecione...</option>' + optsFiliais2 + '</select></div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
          '<div class="form-group" style="margin:0"><label>Tipo</label>' +
          '<select id="na-tipo" class="form-control">' +
          '<option value="qualidade">Qualidade</option>' +
          '<option value="mercedes-benz">Mercedes-Benz</option>' +
          '</select></div>' +
          '<div class="form-group" style="margin:0"><label>Data *</label>' +
          '<input type="date" id="na-data" class="form-control" value="' + Utils.today() + '"></div>' +
          '</div>' +
          '<div class="form-group"><label>Auditor / Responsável</label>' +
          '<input type="text" id="na-auditor" class="form-control" placeholder="Nome do auditor..."></div>' +
          '<div class="form-group"><label>Status</label>' +
          '<select id="na-status" class="form-control">' +
          '<option value="planejamento">Planejamento</option>' +
          '<option value="realizada">Realizada</option>' +
          '</select></div>',
          [
            { label: 'Cancelar', css: 'btn-outline', action: 'close' },
            { label: 'Criar', css: 'btn-primary', action: function () {
              var filialId = document.getElementById('na-filial').value;
              var data     = document.getElementById('na-data').value;
              if (!filialId) { UI.Toast.warning('Selecione uma filial.'); return; }
              if (!data)     { UI.Toast.warning('Informe a data.'); return; }
              var nova = {
                id: Utils.uid(), filialId: filialId, competencia: filtros.competencia,
                tipo: document.getElementById('na-tipo').value,
                status: document.getElementById('na-status').value,
                dataAuditoria: data,
                auditor: document.getElementById('na-auditor').value.trim(),
                observacoes: '', criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
              };
              saveAuditoria(nova);
              UI.Modal.close();
              UI.Toast.success('Auditoria criada!');
              renderDetalhe(container, nova.id);
            }}
          ]
        );
      };

      container.querySelectorAll('.btn-abrir-a').forEach(function (btn) {
        btn.onclick = function () { renderDetalhe(container, btn.dataset.id); };
      });
      container.querySelectorAll('.btn-del-a').forEach(function (btn) {
        btn.onclick = function () {
          UI.confirm('Excluir esta auditoria e todos os seus itens?').then(function (ok) {
            if (!ok) return;
            deleteAuditoria(btn.dataset.id); render(); UI.Toast.success('Auditoria excluída.');
          });
        };
      });
    }

    render();
  }

  // ─────────────────────────────────────────────────
  // VIEW 2 — Detalhe
  // ─────────────────────────────────────────────────
  function renderDetalhe(container, auditoriaId) {
    var a = getAuditoria(auditoriaId);
    if (!a) { renderLista(container); return; }
    var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });

    function reload() { a = getAuditoria(auditoriaId); }

    // ── placar ──────────────────────────────────────
    function atualizarPlacar() {
      reload();
      var pct = calcPontuacao(auditoriaId);
      var el  = document.getElementById('aud-pontuacao');
      if (!el) return;
      if (pct !== null) {
        var color = pct >= 80 ? 'var(--success)' : pct >= 60 ? 'var(--warning)' : 'var(--danger)';
        el.innerHTML =
          '<span style="font-size:2rem;font-weight:700;color:' + color + '">' + pct + '%</span>' +
          '<div style="background:var(--border);border-radius:4px;height:8px;overflow:hidden;margin-top:4px">' +
          '<div style="width:' + pct + '%;height:100%;background:' + color + ';transition:width .4s"></div></div>';
      } else {
        el.innerHTML = '<span style="color:var(--text-muted);font-style:italic;font-size:.9rem">Nenhum item avaliado</span>';
      }
      var total    = getItens(auditoriaId).filter(function (i) { return i.conformidade; }).length;
      var totalEl  = document.getElementById('aud-total-aval');
      if (totalEl) totalEl.textContent = total + ' avaliado(s)';
    }

    // ── renderizar itens ────────────────────────────
    function renderItens() {
      var tc = document.getElementById('itens-container');
      if (!tc) return;
      var itens = getItens(auditoriaId);
      if (!itens.length) {
        tc.innerHTML = '<div style="color:var(--text-muted);font-style:italic;text-align:center;padding:20px 0">Nenhum item. Use "+ Adicionar Item" para incluir.</div>';
        return;
      }

      tc.innerHTML = itens.map(function (it) {
        var ctx    = getContexto(it);
        var titulo = ctx ? ctx.titulo : (it.titulo || '—');
        var conf   = it.conformidade || '';

        function btnCls(val) {
          if (conf === val) {
            return val === 'conforme' ? 'btn-success' : val === 'nao-conforme' ? 'btn-danger' : 'btn-secondary';
          }
          return 'btn-ghost';
        }

        var confBadge = conf ? '<span class="badge ' + confCSS(conf) + '" style="font-size:.7rem">' + confLabel(conf) + '</span>' : '';

        return '<div class="aud-item-row" id="air-' + it.id + '">' +
          '<div class="aud-item-header">' +
          '<span class="aud-item-tipo ' + itemTipoCSS(it.tipoItem) + '">' + itemTipoLabel(it.tipoItem) + '</span>' +
          '<span style="flex:1;font-size:.9rem;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + Utils.esc(titulo) + '</span>' +
          confBadge +
          '<span class="expand-chevron" style="color:var(--text-muted);font-size:.8rem;margin-left:4px">▾</span>' +
          '</div>' +
          '<div class="aud-item-body">' +
          (ctx && ctx.desc ? '<div style="font-size:.8rem;color:var(--text-muted);margin-bottom:8px">' + Utils.esc(ctx.desc) + '</div>' : '') +
          (ctx && ctx.extra ? '<div style="font-size:.8rem;color:var(--text-muted);margin-bottom:8px;font-style:italic">' + Utils.esc(ctx.extra) + '</div>' : '') +
          '<div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap">' +
          '<button class="btn btn-sm ' + btnCls('conforme') + ' btn-conf" data-id="' + it.id + '" data-val="conforme">✓ Conforme</button>' +
          '<button class="btn btn-sm ' + btnCls('nao-conforme') + ' btn-conf" data-id="' + it.id + '" data-val="nao-conforme">✗ NC</button>' +
          '<button class="btn btn-sm ' + btnCls('nao-aplicavel') + ' btn-conf" data-id="' + it.id + '" data-val="nao-aplicavel">N/A</button>' +
          '</div>' +
          '<input type="text" class="form-control inp-obs" data-id="' + it.id + '" placeholder="Observação / evidência..." value="' + Utils.esc(it.observacao || '') + '" style="font-size:.82rem;margin-bottom:8px">' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<button class="btn btn-outline btn-sm btn-gerar-plano-aud" data-id="' + it.id + '">📝 Gerar Plano</button>' +
          '<button class="btn btn-danger btn-sm btn-rm-item" data-id="' + it.id + '">✕ Remover</button>' +
          '</div>' +
          '</div>' +
          '</div>';
      }).join('');

      // toggle expand
      tc.querySelectorAll('.aud-item-header').forEach(function (hdr) {
        hdr.onclick = function () {
          var row = hdr.closest('.aud-item-row');
          row.classList.toggle('expanded');
        };
      });

      // conformidade
      tc.querySelectorAll('.btn-conf').forEach(function (btn) {
        btn.onclick = function (e) {
          e.stopPropagation();
          var item = Store.getArray('auditoriaItens').find(function (i) { return i.id === btn.dataset.id; });
          if (!item) return;
          item.conformidade = btn.dataset.val;
          saveItem(item);
          a.atualizadoEm = Utils.isoNow(); saveAuditoria(a);
          renderItens(); atualizarPlacar();
        };
      });

      // observação
      tc.querySelectorAll('.inp-obs').forEach(function (inp) {
        inp.onblur = function () {
          var item = Store.getArray('auditoriaItens').find(function (i) { return i.id === inp.dataset.id; });
          if (!item) return;
          item.observacao = inp.value; saveItem(item);
        };
      });

      // gerar plano
      tc.querySelectorAll('.btn-gerar-plano-aud').forEach(function (btn) {
        btn.onclick = function (e) {
          e.stopPropagation();
          var item = Store.getArray('auditoriaItens').find(function (i) { return i.id === btn.dataset.id; });
          if (!item) return;
          var ctx = getContexto(item);
          var plano = {
            id: Utils.uid(), filialId: a.filialId,
            oque: 'Correção: ' + (ctx ? ctx.titulo : item.titulo || ''),
            porque: 'NC identificada em auditoria ' + tipoLabel(a.tipo) + ' — ' + (item.observacao || ''),
            como: '', responsavel: a.auditor || '',
            prazo: '', status: 'aberto',
            criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
          };
          var planos = Store.getArray('planos');
          planos.unshift(plano);
          Store.setArray('planos', planos);
          UI.Toast.success('Plano criado! Redirecionando...');
          setTimeout(function () { Router.goto('planos'); }, 800);
        };
      });

      // remover item
      tc.querySelectorAll('.btn-rm-item').forEach(function (btn) {
        btn.onclick = function (e) {
          e.stopPropagation();
          UI.confirm('Remover este item da auditoria?').then(function (ok) {
            if (!ok) return;
            deleteItem(btn.dataset.id);
            renderItens(); atualizarPlacar();
          });
        };
      });
    }

    // ── modal: adicionar item ───────────────────────
    function abrirModalAddItem() {
      var filialFiltro = a.filialId;

      function optsIndicador(fid) {
        return '<option value="">Selecione...</option>' +
          Store.getArray('indicadores').map(function (i) {
            return '<option value="' + i.id + '">' + Utils.esc(i.nome) + ' (' + Utils.esc(i.unidade) + ')</option>';
          }).join('');
      }
      function optsMGP() {
        var questoes = Store.getArray('mgpQuestoes');
        var funds    = Store.getArray('mgpFundamentos');
        return '<option value="">Selecione...</option>' +
          questoes.map(function (q) {
            var f = funds.find(function (x) { return x.id === q.fundamentoId; });
            return '<option value="' + q.id + '">' + Utils.esc((f ? f.nome + ' — ' : '') + q.texto.substring(0, 60)) + '</option>';
          }).join('');
      }
      function optsPadrao() {
        return '<option value="">Selecione...</option>' +
          Store.getArray('padraoItens').filter(function (i) { return i.ativo !== false; }).map(function (i) {
            return '<option value="' + i.id + '">' + Utils.esc(i.nome) + '</option>';
          }).join('');
      }

      var optsFiliais = '<option value="">Todas</option>' +
        Store.getArray('filiais').filter(function (f) { return f.ativo; }).map(function (f) {
          return '<option value="' + f.id + '"' + (f.id === filialFiltro ? ' selected' : '') + '>' + Utils.esc(f.nome) + '</option>';
        }).join('');

      UI.Modal.open('Adicionar Item à Auditoria',
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">' +
        '<div class="form-group" style="margin:0"><label>Tipo de Item</label>' +
        '<select id="ai-tipo" class="form-control">' +
        '<option value="indicador">Indicador</option>' +
        '<option value="mgp">MGP</option>' +
        '<option value="padrao">Padrão</option>' +
        '<option value="manual">Manual</option>' +
        '</select></div>' +
        '<div class="form-group" style="margin:0" id="ai-filial-wrap"><label>Filtrar por Filial</label>' +
        '<select id="ai-filial" class="form-control">' + optsFiliais + '</select></div>' +
        '</div>' +
        '<div id="ai-ref-wrap" class="form-group">' +
        '<label>Referência</label>' +
        '<select id="ai-ref" class="form-control"><option value="">Selecione o tipo primeiro...</option></select>' +
        '</div>' +
        '<div id="ai-manual-wrap" class="form-group" style="display:none">' +
        '<label>Título do Item</label>' +
        '<input type="text" id="ai-titulo" class="form-control" placeholder="Descreva o item a auditar...">' +
        '</div>',
        [
          { label: 'Cancelar', css: 'btn-outline', action: 'close' },
          { label: 'Adicionar', css: 'btn-primary', action: function () {
            var tipo   = document.getElementById('ai-tipo').value;
            var titulo = '';
            var refId  = '';
            if (tipo === 'manual') {
              titulo = (document.getElementById('ai-titulo').value || '').trim();
              if (!titulo) { UI.Toast.warning('Informe o título do item.'); return; }
            } else {
              refId = document.getElementById('ai-ref').value;
              if (!refId) { UI.Toast.warning('Selecione a referência.'); return; }
            }
            var novoItem = {
              id: Utils.uid(), auditoriaId: auditoriaId,
              tipoItem: tipo, refId: refId, titulo: titulo,
              conformidade: '', observacao: '',
              criadoEm: Utils.isoNow()
            };
            saveItem(novoItem);
            UI.Modal.close();
            renderItens(); atualizarPlacar();
            UI.Toast.success('Item adicionado.');
          }}
        ]
      );

      setTimeout(function () {
        var tipoSel    = document.getElementById('ai-tipo');
        var refSel     = document.getElementById('ai-ref');
        var manualWrap = document.getElementById('ai-manual-wrap');
        var refWrap    = document.getElementById('ai-ref-wrap');

        function updateRefs() {
          var t = tipoSel.value;
          if (t === 'manual') {
            refWrap.style.display    = 'none';
            manualWrap.style.display = '';
          } else {
            refWrap.style.display    = '';
            manualWrap.style.display = 'none';
            if (t === 'indicador') refSel.innerHTML = optsIndicador();
            else if (t === 'mgp')  refSel.innerHTML = optsMGP();
            else if (t === 'padrao') refSel.innerHTML = optsPadrao();
          }
        }

        tipoSel.onchange = updateRefs;
        updateRefs();
      }, 0);
    }

    // ── render shell ────────────────────────────────
    var optsFiliais = filiais.map(function (f) {
      return '<option value="' + f.id + '"' + (f.id === a.filialId ? ' selected' : '') + '>' + Utils.esc(f.nome) + '</option>';
    }).join('');
    var optsStatus = ['planejamento', 'realizada'].map(function (s) {
      return '<option value="' + s + '"' + (a.status === s ? ' selected' : '') + '>' + statusLabel(s) + '</option>';
    }).join('');
    var optsTipo = ['qualidade', 'mercedes-benz'].map(function (t) {
      return '<option value="' + t + '"' + (a.tipo === t ? ' selected' : '') + '>' + tipoLabel(t) + '</option>';
    }).join('');

    container.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap">' +
      '<button class="btn btn-outline btn-sm" id="btn-voltar-lista">← Auditorias</button>' +
      '<span style="font-size:1.4rem">🔎</span>' +
      '<strong style="flex:1;font-size:1.05rem">' + Utils.esc(filialNome(a.filialId)) + '</strong>' +
      '<span class="badge ' + tipoCSS(a.tipo)     + '">' + tipoLabel(a.tipo)     + '</span>' +
      '<span class="badge ' + statusCSS(a.status)  + '">' + statusLabel(a.status)  + '</span>' +
      '</div>' +

      '<div style="display:grid;grid-template-columns:1fr auto;gap:14px;margin-bottom:14px;align-items:start">' +
      '<div class="card">' +
      '<div class="grid-3" style="gap:10px">' +
      '<div class="form-group" style="margin:0"><label>Filial</label><select id="aud-filial" class="form-control"><option value="">—</option>' + optsFiliais + '</select></div>' +
      '<div class="form-group" style="margin:0"><label>Data</label><input type="date" id="aud-data" class="form-control" value="' + Utils.esc(a.dataAuditoria || '') + '"></div>' +
      '<div class="form-group" style="margin:0"><label>Tipo</label><select id="aud-tipo" class="form-control">' + optsTipo + '</select></div>' +
      '<div class="form-group" style="margin:0"><label>Auditor</label><input type="text" id="aud-auditor" class="form-control" value="' + Utils.esc(a.auditor || '') + '" placeholder="Nome..."></div>' +
      '<div class="form-group" style="margin:0"><label>Status</label><select id="aud-status" class="form-control">' + optsStatus + '</select></div>' +
      '<div class="form-group" style="margin:0"><label>Competência</label><input type="month" id="aud-comp" class="form-control" value="' + Utils.esc(a.competencia || '') + '"></div>' +
      '</div>' +
      '<button class="btn btn-primary btn-sm" id="btn-salvar-cab" style="margin-top:10px">Salvar</button>' +
      '</div>' +
      '<div class="card" style="min-width:150px;text-align:center">' +
      '<div style="font-size:.75rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em;margin-bottom:8px">Conformidade</div>' +
      '<div id="aud-pontuacao"></div>' +
      '<div id="aud-total-aval" style="font-size:.75rem;color:var(--text-muted);margin-top:8px"></div>' +
      '</div></div>' +

      '<div class="card" style="margin-bottom:14px">' +
      '<label style="font-size:.8rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Observações Gerais</label>' +
      '<textarea id="aud-obs" class="form-control" rows="2" style="margin-top:6px" placeholder="Observações gerais...">' + Utils.esc(a.observacoes || '') + '</textarea>' +
      '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">' +
      '<button class="btn btn-primary btn-sm" id="btn-salvar-obs">Salvar</button>' +
      UI.auroraBtn({ label: '⬇ Exportar Relatório', id: 'btn-export-md', variant: 'aurora-blue' }) +
      '</div></div>' +

      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">' +
      '<h3 style="margin:0;font-size:.9rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Itens da Auditoria</h3>' +
      '<button class="btn btn-primary btn-sm" id="btn-add-item">+ Adicionar Item</button>' +
      '</div>' +
      '<div id="itens-container"></div>';

    container.querySelector('#btn-voltar-lista').onclick = function () { renderLista(container); };
    container.querySelector('#btn-salvar-cab').onclick = function () {
      reload();
      a.filialId      = document.getElementById('aud-filial').value || a.filialId;
      a.dataAuditoria = document.getElementById('aud-data').value;
      a.tipo          = document.getElementById('aud-tipo').value;
      a.auditor       = document.getElementById('aud-auditor').value.trim();
      a.status        = document.getElementById('aud-status').value;
      a.competencia   = document.getElementById('aud-comp').value;
      a.atualizadoEm  = Utils.isoNow();
      saveAuditoria(a);
      UI.Toast.success('Cabeçalho salvo.');
    };
    container.querySelector('#btn-salvar-obs').onclick = function () {
      reload();
      a.observacoes  = document.getElementById('aud-obs').value;
      a.atualizadoEm = Utils.isoNow();
      saveAuditoria(a);
      UI.Toast.success('Observações salvas.');
    };
    container.querySelector('#btn-export-md').onclick = function () {
      reload(); exportarMarkdown(a); UI.Toast.success('Relatório exportado!');
    };
    container.querySelector('#btn-add-item').onclick = abrirModalAddItem;

    renderItens();
    atualizarPlacar();
  }

  // ── registro ─────────────────────────────────────
  window.Pages['auditorias'] = {
    render: function (container) { renderLista(container); }
  };
})();
