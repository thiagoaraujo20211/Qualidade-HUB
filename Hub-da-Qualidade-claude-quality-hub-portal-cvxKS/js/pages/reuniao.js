// =====================================================
// REUNIÃO — Etapa 4: Projetos de Reunião (3 níveis)
// =====================================================
(function () {
  window.Pages = window.Pages || {};

  // ── helpers store ─────────────────────────────────
  function getProjetos() { return Store.getArray('projetosReuniao'); }
  function getProjeto(id) {
    return getProjetos().find(function (p) { return p.id === id; }) || null;
  }
  function saveProjeto(p) {
    var list = getProjetos();
    var idx  = list.findIndex(function (x) { return x.id === p.id; });
    if (idx >= 0) list[idx] = p; else list.push(p);
    Store.setArray('projetosReuniao', list);
  }

  function getReunioesV2() { return Store.getArray('reunioesV2'); }
  function getReuniaoV2(id) {
    return getReunioesV2().find(function (r) { return r.id === id; }) || null;
  }
  function saveReuniaoV2(r) {
    var list = getReunioesV2();
    var idx = list.findIndex(function (x) { return x.id === r.id; });
    if (idx >= 0) list[idx] = r; else list.unshift(r);
    Store.setArray('reunioesV2', list);
  }
  function deleteReuniaoV2(id) {
    Store.setArray('reunioesV2', getReunioesV2().filter(function (r) { return r.id !== id; }));
    Store.setArray('encaminhamentos', Store.getArray('encaminhamentos').filter(function (e) { return e.reuniaoId !== id; }));
  }

  function getReunioesSimples() { return Store.getArray('reunioesSimples'); }
  function saveReuniaoSimples(r) {
    var list = getReunioesSimples();
    var idx = list.findIndex(function (x) { return x.id === r.id; });
    if (idx >= 0) list[idx] = r; else list.unshift(r);
    Store.setArray('reunioesSimples', list);
  }
  function deleteReuniaoSimples(id) {
    Store.setArray('reunioesSimples', getReunioesSimples().filter(function (r) { return r.id !== id; }));
  }

  function getEncaminhamentos(reuniaoId) {
    return Store.getArray('encaminhamentos').filter(function (e) { return e.reuniaoId === reuniaoId; });
  }
  function saveEncaminhamento(enc) {
    var list = Store.getArray('encaminhamentos');
    var idx = list.findIndex(function (x) { return x.id === enc.id; });
    if (idx >= 0) list[idx] = enc; else list.push(enc);
    Store.setArray('encaminhamentos', list);
  }
  function deleteEncaminhamento(id) {
    Store.setArray('encaminhamentos', Store.getArray('encaminhamentos').filter(function (e) { return e.id !== id; }));
  }

  function filialNome(id) {
    var f = Store.getArray('filiais').find(function (f) { return f.id === id; });
    return f ? f.nome : id;
  }

  function statusLabel(s) {
    return { agendada: 'Agendada', realizada: 'Realizada', cancelada: 'Cancelada' }[s] || s;
  }
  function statusCSS(s) {
    return { agendada: 'badge-info', realizada: 'badge-success', cancelada: 'badge-neutral' }[s] || 'badge-neutral';
  }
  function encLabel(s) { return s === 'concluido' ? 'Concluído' : 'Aberto'; }
  function encCSS(s)   { return s === 'concluido' ? 'badge-success' : 'badge-warning'; }

  function setorLabel(s) {
    return { vendas: 'Vendas', 'pos-vendas': 'Pós-Vendas' }[s] || s || '—';
  }

  function resumoVinculo(tipo, refId, titulo) {
    if (tipo === 'plano') {
      var p = Store.getArray('planos').find(function (x) { return x.id === refId; });
      if (!p) return titulo || '';
      var origem = (((p.contextoPlano || {}).origem) || '').toLowerCase();
      if (origem.indexOf('monitoramento-semanal') >= 0) {
        return 'Plano: ' + (p.oque || titulo || '')
          + (((p.contextoPlano || {}).acompanhamentoNome) ? ' | Acompanhamento: ' + (p.contextoPlano || {}).acompanhamentoNome : '')
          + (((p.contextoPlano || {}).periodoSemanal) ? ' | Semana: ' + (p.contextoPlano || {}).periodoSemanal : '')
          + (((p.contextoPlano || {}).acumuladoAte) ? ' | Acumulado: ' + (p.contextoPlano || {}).acumuladoAte : '');
      }
      return 'Plano: ' + (p.oque || titulo || '') +
        (p.macroPlanoTitulo ? ' | Macroplano: ' + p.macroPlanoTitulo : '') +
        (p.contextoPlano ? ' | Atual: ' + p.contextoPlano.resultadoAtual + ' ' + (p.contextoPlano.unidade || '') + ' | Alvo: ' + p.contextoPlano.proximoResultado + ' ' + (p.contextoPlano.unidade || '') : '');
    }
    if (tipo === 'macroplano') {
      var m = Store.getArray('macroPlanos').find(function (x) { return x.id === refId; });
      if (!m) return titulo || '';
      return 'Macroplano: ' + (m.titulo || titulo || '') + ' | ' + (m.totalPlanos || 0) + ' plano(s)' +
        (m.setor ? ' | ' + setorLabel(m.setor) : '');
    }
    return titulo || '';
  }

  function opcoesVinculo(tipo) {
    if (tipo === 'plano') {
      return '<option value="">Selecione o plano...</option>' +
        Store.getArray('planos').map(function (p) {
          return '<option value="' + p.id + ':' + Utils.esc(p.oque || 'Plano') + '">' + Utils.esc((p.oque || 'Plano').substring(0, 70)) + '</option>';
        }).join('');
    }
    if (tipo === 'macroplano') {
      return '<option value="">Selecione o macroplano...</option>' +
        Store.getArray('macroPlanos').map(function (m) {
          return '<option value="' + m.id + ':' + Utils.esc(m.titulo || 'Macroplano') + '">' + Utils.esc((m.titulo || 'Macroplano').substring(0, 80)) + '</option>';
        }).join('');
    }
    return '<option value="">Selecione o tipo primeiro...</option>';
  }

  function lerCanvasFile(file, done) {
    var reader = new FileReader();
    reader.onload = function () {
      var texto = String(reader.result || '');
      var cards = [];
      try {
        var data = JSON.parse(texto);
        (data.nodes || []).forEach(function (n) {
          if (n.type === 'text' || n.text) cards.push({ id: n.id || Utils.uid(), texto: n.text || '', tipo: n.type || 'text' });
        });
      } catch (e) {
        UI.Toast.warning('Arquivo .canvas vinculado, mas não foi possível ler o JSON.');
      }
      done({ nome: file.name, tamanho: file.size, importadoEm: Utils.isoNow(), cards: cards.slice(0, 20) });
    };
    reader.readAsText(file);
  }

  // ── resumo automático ─────────────────────────────
  function gerarResumoAuto(filialId) {
    var itens = [];
    var cfg   = Store.getConfig();
    var comp  = cfg.competenciaAtiva;
    Store.getArray('alertas').filter(function (a) { return a.filialId === filialId && !a.visto; })
      .forEach(function (a) {
        var nivel = a.nivel === 'critico' ? '🔴 CRÍTICO' : a.nivel === 'atencao' ? '🟡 ATENÇÃO' : '🔵 INFO';
        itens.push({ categoria: 'alerta', texto: nivel + ': ' + a.mensagem });
      });
    var inds = Store.getArray('indicadores');
    Store.getArray('lancamentos').filter(function (l) { return l.filialId === filialId && l.competencia === comp; })
      .forEach(function (l) {
        var ind = inds.find(function (i) { return i.id === l.indicadorId; });
        if (!ind || l.resultado >= (ind.meta || 0)) return;
        itens.push({ categoria: 'indicador', texto: '📊 ' + ind.nome + ': ' + Utils.fmt(l.resultado, 1) + ' ' + ind.unidade + ' (meta: ' + ind.meta + ' ' + ind.unidade + ')' });
      });
    Store.getArray('planos').filter(function (p) { return p.filialId === filialId && (p.status === 'aberto' || p.status === 'em-andamento'); })
      .forEach(function (p) {
        itens.push({ categoria: 'plano', texto: (p.status === 'em-andamento' ? '🔄' : '📝') + ' Plano: ' + p.oque + ' (' + Utils.labelStatusPlano(p.status) + ')' });
      });
    return itens;
  }

  // ── exportação Markdown ───────────────────────────
  function exportarMarkdown(r) {
    var filial = filialNome(r.filialId);
    var linhas = [
      '# Ata de Reunião — ' + filial,
      '',
      '**Data:** ' + Utils.formatDate(r.data + 'T12:00:00') + '  ',
      '**Competência:** ' + Utils.formatCompetencia(r.competencia) + '  ',
      '**Status:** ' + statusLabel(r.status),
      '**Participantes:** ' + ((r.participantes || []).join(', ') || '—'),
      '', '---', '', '## Pauta', ''
    ];
    (r.pautaItens || []).forEach(function (it, i) {
      linhas.push((i + 1) + '. ' + (it.discutido ? '[x]' : '[ ]') + ' ' + it.texto);
    });
    if (!(r.pautaItens || []).length) linhas.push('_Nenhum item na pauta._');
    var encs = getEncaminhamentos(r.id);
    if (encs.length) {
      linhas.push('', '---', '', '## Encaminhamentos', '');
      encs.forEach(function (e) {
        linhas.push('- [' + (e.status === 'concluido' ? 'x' : ' ') + '] ' + e.descricao +
          (e.responsavel ? ' · ' + e.responsavel : '') + (e.prazo ? ' · até ' + e.prazo : ''));
      });
    }
    if (r.resumoItens && r.resumoItens.length) {
      linhas.push('', '---', '', '## Resumo Automático', '');
      r.resumoItens.forEach(function (it) { linhas.push('- ' + it.texto); });
    }
    if (r.observacoes) linhas.push('', '---', '', '## Observações', '', r.observacoes);
    var blob = new Blob([linhas.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    var url  = URL.createObjectURL(blob);
    var a    = document.createElement('a');
    a.href   = url;
    a.download = 'reuniao-' + filial.replace(/\s+/g, '-').toLowerCase() + '-' + (r.data || Utils.today()) + '.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ─────────────────────────────────────────────────
  // MODAL — Novo Projeto
  // ─────────────────────────────────────────────────
  function abrirModalNovoProjeto(container) {
    UI.Modal.open('Novo Projeto',
      '<div class="form-group"><label>Nome *</label>' +
      '<input type="text" id="np-nome" class="form-control" placeholder="Ex: Reunião com Gerentes" autofocus></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
      '<div class="form-group" style="margin:0"><label>Ícone (emoji)</label>' +
      '<input type="text" id="np-icone" class="form-control" placeholder="📋" style="font-size:1.3rem;text-align:center"></div>' +
      '<div class="form-group" style="margin:0"><label>Cor de destaque</label>' +
      '<input type="color" id="np-cor" class="form-control" value="#3b82f6" style="height:38px;padding:4px 6px;cursor:pointer"></div>' +
      '</div>' +
      '<div class="form-group"><label>Tipo de Participante</label>' +
      '<input type="text" id="np-tipo" class="form-control" placeholder="Ex: gestor, assistente, entregador"></div>' +
      '<div class="form-group"><label>Descrição</label>' +
      '<input type="text" id="np-desc" class="form-control" placeholder="Breve descrição do objetivo deste projeto..."></div>',
      [
        { label: 'Cancelar', css: 'btn-outline', action: 'close' },
        { label: 'Criar Projeto', css: 'btn-primary', action: function () {
          var nome = (document.getElementById('np-nome').value || '').trim();
          if (!nome) { UI.Toast.warning('Nome é obrigatório.'); return; }
          saveProjeto({
            id:               Utils.uid(),
            nome:             nome,
            icone:            (document.getElementById('np-icone').value || '').trim() || '📋',
            cor:              document.getElementById('np-cor').value || '#3b82f6',
            tipoParticipante: (document.getElementById('np-tipo').value || '').trim(),
            descricao:        (document.getElementById('np-desc').value || '').trim(),
            ativo:            true,
            criadoEm:         Utils.isoNow()
          });
          UI.Modal.close();
          renderProjetos(container);
          UI.Toast.success('Projeto criado!');
        }}
      ]
    );
  }

  // ─────────────────────────────────────────────────
  // MODAL — Gerenciar Projetos (editar / ativar)
  // ─────────────────────────────────────────────────
  function abrirModalGerenciarProjetos(container) {
    function listaHtml() {
      var projetos = getProjetos();
      if (!projetos.length) {
        return '<div style="color:var(--text-muted);font-style:italic;padding:8px 0">Nenhum projeto. Use "+ Novo Projeto" para criar.</div>';
      }
      return projetos.map(function (p) {
        return '<div class="proj-row" data-id="' + p.id + '" style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--border);border-radius:8px;margin-bottom:8px;background:var(--surface);opacity:' + (p.ativo ? '1' : '.5') + '">' +
          '<span style="font-size:1.5rem;flex-shrink:0">' + p.icone + '</span>' +
          '<div style="flex:1;min-width:0">' +
          '<div style="font-weight:600;color:' + p.cor + '">' + Utils.esc(p.nome) + '</div>' +
          '<div style="font-size:.8rem;color:var(--text-muted)">' + Utils.esc(p.descricao || '—') + '</div>' +
          '</div>' +
          '<button class="btn btn-ghost btn-sm btn-edit-proj" data-id="' + p.id + '" title="Editar">✎</button>' +
          '<button class="btn btn-sm btn-toggle-proj ' + (p.ativo ? 'btn-outline' : 'btn-secondary') + '" data-id="' + p.id + '" title="' + (p.ativo ? 'Desativar' : 'Ativar') + '">' +
          (p.ativo ? '⏸ Ativo' : '▶ Inativo') + '</button>' +
          '</div>';
      }).join('');
    }

    function abrirGerenciar() {
      UI.Modal.open('Gerenciar Projetos', listaHtml(),
        [{ label: 'Fechar', css: 'btn-outline', action: 'close' }]
      );
      setTimeout(function () { bindGerenciar(); }, 0);
    }

    function bindGerenciar() {
      var body = document.getElementById('modal-body');
      if (!body) return;

      body.querySelectorAll('.btn-toggle-proj').forEach(function (btn) {
        btn.onclick = function () {
          var p = getProjeto(btn.dataset.id);
          if (!p) return;
          p.ativo = !p.ativo;
          saveProjeto(p);
          renderProjetos(container);
          // Atualiza só a linha sem reabrir o modal
          var row = body.querySelector('.proj-row[data-id="' + p.id + '"]');
          if (row) {
            row.style.opacity = p.ativo ? '1' : '.5';
            btn.textContent   = p.ativo ? '⏸ Ativo' : '▶ Inativo';
            btn.className     = 'btn btn-sm btn-toggle-proj ' + (p.ativo ? 'btn-outline' : 'btn-secondary');
          }
        };
      });

      body.querySelectorAll('.btn-edit-proj').forEach(function (btn) {
        btn.onclick = function () {
          var p = getProjeto(btn.dataset.id);
          if (!p) return;
          UI.Modal.open('Editar Projeto',
            '<div class="form-group"><label>Nome *</label>' +
            '<input type="text" id="ep-nome" class="form-control" value="' + Utils.esc(p.nome) + '"></div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
            '<div class="form-group" style="margin:0"><label>Ícone (emoji)</label>' +
            '<input type="text" id="ep-icone" class="form-control" value="' + Utils.esc(p.icone) + '" style="font-size:1.3rem;text-align:center"></div>' +
            '<div class="form-group" style="margin:0"><label>Cor</label>' +
            '<input type="color" id="ep-cor" class="form-control" value="' + Utils.esc(p.cor) + '" style="height:38px;padding:4px 6px;cursor:pointer"></div>' +
            '</div>' +
            '<div class="form-group"><label>Tipo de Participante</label>' +
            '<input type="text" id="ep-tipo" class="form-control" value="' + Utils.esc(p.tipoParticipante || '') + '"></div>' +
            '<div class="form-group"><label>Descrição</label>' +
            '<input type="text" id="ep-desc" class="form-control" value="' + Utils.esc(p.descricao || '') + '"></div>',
            [
              { label: 'Cancelar', css: 'btn-outline', action: function () { abrirGerenciar(); } },
              { label: 'Salvar', css: 'btn-primary', action: function () {
                var nome = (document.getElementById('ep-nome').value || '').trim();
                if (!nome) { UI.Toast.warning('Nome obrigatório.'); return; }
                p.nome             = nome;
                p.icone            = (document.getElementById('ep-icone').value || '').trim() || p.icone;
                p.cor              = document.getElementById('ep-cor').value;
                p.tipoParticipante = (document.getElementById('ep-tipo').value || '').trim();
                p.descricao        = (document.getElementById('ep-desc').value || '').trim();
                saveProjeto(p);
                renderProjetos(container);
                UI.Toast.success('Projeto atualizado!');
              }}
            ]
          );
        };
      });
    }

    abrirGerenciar();
  }

  // ─────────────────────────────────────────────────
  // VIEW 1 — Lista de Projetos
  // ─────────────────────────────────────────────────
  function renderReunioesSimples(container) {
    var reunioes = getReunioesSimples();
    var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });

    function canvasResumo(file) {
      if (!file) return '';
      return '<div class="text-xs text-muted" style="margin-top:5px">Canvas: ' + Utils.esc(file.nome) + ' · ' + ((file.cards || []).length) + ' cartão(ões)</div>';
    }

    function listaHtml() {
      if (!reunioes.length) return '<div class="card">' + UI.emptyState({ icon: '🗓', title: 'Nenhuma reunião simples', desc: 'Crie uma reunião isolada para uma pessoa, filial e setor.' }) + '</div>';
      return reunioes.map(function (r) {
        return '<div class="card" style="margin-bottom:10px">'
          + '<div style="display:flex;align-items:flex-start;gap:12px;justify-content:space-between">'
          + '<div style="min-width:0;flex:1">'
          + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">'
          + '<span class="badge ' + statusCSS(r.status || 'agendada') + '">' + statusLabel(r.status || 'agendada') + '</span>'
          + '<span class="badge badge-neutral">' + Utils.esc(setorLabel(r.setor)) + '</span>'
          + '</div>'
          + '<strong>' + Utils.esc(r.assunto || 'Reunião') + '</strong>'
          + '<div class="text-sm text-muted" style="margin-top:4px">' + Utils.esc(r.pessoa || '—') + (r.cargo ? ' · ' + Utils.esc(r.cargo) : '') + ' · ' + Utils.esc(filialNome(r.filialId) || '—') + ' · ' + Utils.formatDate((r.data || Utils.today()) + 'T12:00:00') + '</div>'
          + (r.vinculoTitulo ? '<div class="text-xs text-muted" style="margin-top:5px">Vínculo: ' + Utils.esc(r.vinculoTitulo) + '</div>' : '')
          + canvasResumo(r.canvasArquivo)
          + '</div>'
          + '<div style="display:flex;gap:6px;flex-shrink:0">'
          + '<button class="btn btn-primary btn-sm btn-edit-rs" data-id="' + r.id + '">Abrir</button>'
          + '<button class="btn btn-danger btn-sm btn-del-rs" data-id="' + r.id + '">Excluir</button>'
          + '</div></div></div>';
      }).join('');
    }

    function abrirForm(reuniao) {
      var isNew = !reuniao;
      var r = reuniao || {
        id: Utils.uid(), tipo: 'simples', pessoa: '', cargo: '', filialId: '', setor: 'vendas',
        assunto: '', data: Utils.today(), status: 'agendada', notas: '', oqueFalar: '', oqueFazer: '',
        vinculoTipo: '', vinculoRefId: '', vinculoTitulo: '', vinculoResumo: '', canvasArquivo: null,
        criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
      };
      var canvasTemp = r.canvasArquivo || null;
      var fOpts = filiais.map(function (f) {
        return '<option value="' + f.id + '"' + (f.id === r.filialId ? ' selected' : '') + '>' + Utils.esc(f.nome) + '</option>';
      }).join('');
      var stOpts = ['agendada', 'realizada', 'cancelada'].map(function (s) {
        return '<option value="' + s + '"' + ((r.status || 'agendada') === s ? ' selected' : '') + '>' + statusLabel(s) + '</option>';
      }).join('');

      UI.Modal.open({
        title: isNew ? 'Nova Reunião Simples' : 'Editar Reunião Simples',
        size: 'modal-lg',
        body: '<div style="display:flex;flex-direction:column;gap:12px">'
          + '<div class="section-divider-label">Dados básicos</div>'
          + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
          + '<div class="form-group" style="margin:0"><label>Pessoa *</label><input id="rs-pessoa" class="form-control" value="' + Utils.esc(r.pessoa || '') + '" placeholder="Nome do gestor ou responsável"></div>'
          + '<div class="form-group" style="margin:0"><label>Cargo</label><input id="rs-cargo" class="form-control" value="' + Utils.esc(r.cargo || '') + '" placeholder="Cargo"></div>'
          + '<div class="form-group" style="margin:0"><label>Filial</label><select id="rs-filial" class="form-control"><option value="">—</option>' + fOpts + '</select></div>'
          + '<div class="form-group" style="margin:0"><label>Setor</label><select id="rs-setor" class="form-control"><option value="vendas"' + (r.setor === 'vendas' ? ' selected' : '') + '>Vendas</option><option value="pos-vendas"' + (r.setor === 'pos-vendas' ? ' selected' : '') + '>Pós-Vendas</option></select></div>'
          + '<div class="form-group" style="margin:0"><label>Data</label><input type="date" id="rs-data" class="form-control" value="' + Utils.esc(r.data || Utils.today()) + '"></div>'
          + '<div class="form-group" style="margin:0"><label>Status</label><select id="rs-status" class="form-control">' + stOpts + '</select></div>'
          + '</div>'
          + '<div class="form-group"><label>Assunto *</label><input id="rs-assunto" class="form-control" value="' + Utils.esc(r.assunto || '') + '" placeholder="Assunto da conversa"></div>'
          + '<div class="section-divider-label">Vínculo</div>'
          + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'
          + '<div class="form-group" style="margin:0"><label>Tipo</label><select id="rs-vtipo" class="form-control"><option value="">Sem vínculo</option><option value="plano"' + (r.vinculoTipo === 'plano' ? ' selected' : '') + '>Plano de Ação</option><option value="macroplano"' + (r.vinculoTipo === 'macroplano' ? ' selected' : '') + '>Macroplano</option></select></div>'
          + '<div class="form-group" style="margin:0"><label>Referência</label><select id="rs-vref" class="form-control">' + (r.vinculoTipo ? opcoesVinculo(r.vinculoTipo) : '<option value="">Selecione o tipo primeiro...</option>') + '</select></div>'
          + '</div>'
          + '<div id="rs-vpreview" class="text-sm text-muted">' + Utils.esc(r.vinculoResumo || '') + '</div>'
          + '<div class="section-divider-label">Conteúdo</div>'
          + '<div class="form-group"><label>O que falar</label><textarea id="rs-falar" class="form-control" rows="2">' + Utils.esc(r.oqueFalar || '') + '</textarea></div>'
          + '<div class="form-group"><label>O que fazer</label><textarea id="rs-fazer" class="form-control" rows="2">' + Utils.esc(r.oqueFazer || '') + '</textarea></div>'
          + '<div class="form-group"><label>Notas</label><textarea id="rs-notas" class="form-control" rows="4">' + Utils.esc(r.notas || '') + '</textarea></div>'
          + '<div class="section-divider-label">Obsidian Canvas</div>'
          + '<input type="file" id="rs-canvas" class="form-control" accept=".canvas,application/json">'
          + '<div id="rs-canvas-info" class="text-sm text-muted">' + (canvasTemp ? 'Arquivo vinculado: ' + Utils.esc(canvasTemp.nome) + ' · ' + ((canvasTemp.cards || []).length) + ' cartão(ões)' : 'Nenhum .canvas vinculado.') + '</div>'
          + (canvasTemp ? '<button class="btn btn-secondary btn-sm" id="rs-canvas-remover" type="button">Remover canvas</button>' : '')
          + '</div>',
        footer: '<button class="btn btn-secondary" id="rs-cancel">Fechar</button><button class="btn btn-primary" id="rs-save">Salvar</button>'
      });

      setTimeout(function () {
        var vTipo = document.getElementById('rs-vtipo');
        var vRef = document.getElementById('rs-vref');
        var vPrev = document.getElementById('rs-vpreview');
        var fileEl = document.getElementById('rs-canvas');
        if (r.vinculoTipo && r.vinculoRefId && vRef) vRef.value = r.vinculoRefId + ':' + (r.vinculoTitulo || '');
        if (vTipo) vTipo.onchange = function () {
          vRef.innerHTML = opcoesVinculo(vTipo.value);
          vPrev.textContent = '';
        };
        if (vRef) vRef.onchange = function () {
          var parts = vRef.value ? vRef.value.split(':') : ['', ''];
          var resumo = vTipo.value ? resumoVinculo(vTipo.value, parts[0], parts.slice(1).join(':')) : '';
          vPrev.textContent = resumo;
          if (resumo && !document.getElementById('rs-falar').value) document.getElementById('rs-falar').value = resumo;
          if (resumo && !document.getElementById('rs-fazer').value) document.getElementById('rs-fazer').value = 'Definir encaminhamentos a partir do vínculo selecionado.';
        };
        if (fileEl) fileEl.onchange = function () {
          var file = fileEl.files && fileEl.files[0];
          if (!file) return;
          lerCanvasFile(file, function (dados) {
            canvasTemp = dados;
            document.getElementById('rs-canvas-info').textContent = 'Arquivo vinculado: ' + dados.nome + ' · ' + dados.cards.length + ' cartão(ões)';
          });
        };
        var remover = document.getElementById('rs-canvas-remover');
        if (remover) remover.onclick = function () {
          canvasTemp = null;
          document.getElementById('rs-canvas-info').textContent = 'Nenhum .canvas vinculado.';
        };
        document.getElementById('rs-cancel').onclick = function () { UI.Modal.close(); };
        document.getElementById('rs-save').onclick = function () {
          var pessoa = document.getElementById('rs-pessoa').value.trim();
          var assunto = document.getElementById('rs-assunto').value.trim();
          if (!pessoa) { UI.Toast.warning('Informe a pessoa da reunião.'); return; }
          if (!assunto) { UI.Toast.warning('Informe o assunto.'); return; }
          var vParts = vRef && vRef.value ? vRef.value.split(':') : ['', ''];
          var novo = Object.assign({}, r, {
            pessoa: pessoa,
            cargo: document.getElementById('rs-cargo').value.trim(),
            filialId: document.getElementById('rs-filial').value,
            setor: document.getElementById('rs-setor').value,
            data: document.getElementById('rs-data').value,
            status: document.getElementById('rs-status').value,
            assunto: assunto,
            notas: document.getElementById('rs-notas').value,
            oqueFalar: document.getElementById('rs-falar').value,
            oqueFazer: document.getElementById('rs-fazer').value,
            vinculoTipo: vTipo ? vTipo.value : '',
            vinculoRefId: vParts[0] || '',
            vinculoTitulo: vParts.slice(1).join(':'),
            vinculoResumo: vPrev ? vPrev.textContent : '',
            canvasArquivo: canvasTemp,
            atualizadoEm: Utils.isoNow()
          });
          if (isNew) novo.criadoEm = Utils.isoNow();
          saveReuniaoSimples(novo);
          UI.Toast.success(isNew ? 'Reunião simples criada.' : 'Reunião simples atualizada.');
          r = novo;
          isNew = false;
          renderReunioesSimples(container);
        };
      }, 0);
    }

    container.innerHTML =
      '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:14px">'
      + '<div><h2 style="margin:0">Reuniões</h2><p style="margin:4px 0 0;color:var(--text-muted);font-size:.9rem">Use reunião simples para conversas isoladas e reunião-projeto para cronogramas com vários gestores ou filiais.</p></div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" id="btn-modo-simples">Reunião simples</button><button class="btn btn-secondary btn-sm" id="btn-modo-projeto">Reunião-projeto</button><button class="btn btn-primary btn-sm" id="btn-nova-rs">+ Nova simples</button></div>'
      + '</div>'
      + listaHtml();

    container.querySelector('#btn-modo-simples').onclick = function () { renderReunioesSimples(container); };
    container.querySelector('#btn-modo-projeto').onclick = function () { renderProjetos(container); };
    container.querySelector('#btn-nova-rs').onclick = function () { abrirForm(null); };
    container.querySelectorAll('.btn-edit-rs').forEach(function (btn) {
      btn.onclick = function () {
        var r = getReunioesSimples().find(function (x) { return x.id === btn.dataset.id; });
        if (r) abrirForm(r);
      };
    });
    container.querySelectorAll('.btn-del-rs').forEach(function (btn) {
      btn.onclick = function () {
        UI.confirm('Excluir esta reunião simples?').then(function (ok) {
          if (!ok) return;
          deleteReuniaoSimples(btn.dataset.id);
          UI.Toast.success('Reunião simples excluída.');
          renderReunioesSimples(container);
        });
      };
    });
  }

  function renderProjetos(container) {
    var projetos   = getProjetos().filter(function (p) { return p.ativo; });
    var reunioesAll = getReunioesV2();

    var cardsHtml = projetos.map(function (p) {
      var total      = reunioesAll.filter(function (r) { return r.projetoId === p.id; }).length;
      var realizadas = reunioesAll.filter(function (r) { return r.projetoId === p.id && r.status === 'realizada'; }).length;
      return '<div class="card card-projeto" data-id="' + p.id + '" style="cursor:pointer;border-left:4px solid ' + p.cor + ';margin-bottom:12px">' +
        '<div style="display:flex;align-items:center;gap:14px">' +
        '<div style="font-size:2.4rem;line-height:1;flex-shrink:0">' + p.icone + '</div>' +
        '<div style="flex:1;min-width:0">' +
        '<div style="font-size:1.05rem;font-weight:600">' + Utils.esc(p.nome) + '</div>' +
        '<div style="font-size:.85rem;color:var(--text-muted);margin-top:2px">' + Utils.esc(p.descricao) + '</div>' +
        '</div>' +
        '<div style="text-align:right;flex-shrink:0">' +
        '<div style="font-size:1.6rem;font-weight:700;color:' + p.cor + '">' + total + '</div>' +
        '<div style="font-size:.75rem;color:var(--text-muted)">reuniões</div>' +
        (realizadas > 0 ? '<div style="font-size:.75rem;color:var(--success)">' + realizadas + ' realizadas</div>' : '') +
        '</div>' +
        '</div>' +
        '</div>';
    }).join('');

    if (!projetos.length) {
      cardsHtml = UI.emptyState({ icon: '📋', title: 'Nenhum projeto cadastrado', desc: 'Projetos são configurados pelo administrador.' });
    }

    container.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;flex-wrap:wrap;gap:8px">' +
      '<div>' +
      '<h2 style="margin:0">Reuniões-projeto</h2>' +
      '<p style="margin:4px 0 0;color:var(--text-muted);font-size:.9rem">Cronogramas com vários gestores, filiais, vínculos, notas e materiais</p>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-secondary btn-sm" id="btn-modo-simples-proj">Reunião simples</button>' +
      '<button class="btn btn-primary btn-sm" id="btn-modo-projeto-proj">Reunião-projeto</button>' +
      '<button class="btn btn-primary btn-sm" id="btn-novo-proj">+ Novo Projeto</button>' +
      '<button class="btn btn-outline btn-sm" id="btn-gerenciar-proj">⚙ Gerenciar</button>' +
      '</div>' +
      '</div>' +
      cardsHtml;

    container.querySelectorAll('.card-projeto').forEach(function (card) {
      card.onclick = function () { renderReunioesDoProjeto(container, card.dataset.id); };
    });

    container.querySelector('#btn-modo-simples-proj').onclick = function () { renderReunioesSimples(container); };
    container.querySelector('#btn-modo-projeto-proj').onclick = function () { renderProjetos(container); };
    container.querySelector('#btn-novo-proj').onclick = function () {
      abrirModalNovoProjeto(container);
    };
    container.querySelector('#btn-gerenciar-proj').onclick = function () {
      abrirModalGerenciarProjetos(container);
    };
  }

  // ─────────────────────────────────────────────────
  // VIEW 2 — Reuniões do Projeto (4 abas)
  // ─────────────────────────────────────────────────
  function renderReunioesDoProjeto(container, projetoId) {
    var projeto = getProjeto(projetoId);
    if (!projeto) { renderProjetos(container); return; }

    var filiais     = Store.getArray('filiais').filter(function (f) { return f.ativo; });
    var optsFiliais = filiais.map(function (f) {
      return '<option value="' + f.id + '">' + Utils.esc(f.nome) + '</option>';
    }).join('');

    var projetoAba = 'cronograma';

    function saveProj() { saveProjeto(projeto); }

    function tabBtnHtml2(tab, label) {
      var active = projetoAba === tab;
      return '<button class="tab-btn btn btn-ghost btn-sm" data-ptab="' + tab + '" style="' +
        'border-bottom:2px solid ' + (active ? 'var(--primary)' : 'transparent') + ';' +
        'border-radius:4px 4px 0 0;color:' + (active ? 'var(--primary)' : 'var(--text-muted)') + '">' +
        label + '</button>';
    }

    function activateProjetoTab(tab) {
      projetoAba = tab;
      container.querySelectorAll('.tab-btn[data-ptab]').forEach(function (btn) {
        var on = btn.dataset.ptab === tab;
        btn.style.borderBottomColor = on ? 'var(--primary)' : 'transparent';
        btn.style.color = on ? 'var(--primary)' : 'var(--text-muted)';
      });
      var tc = document.getElementById('proj-tab-content');
      if (!tc) return;
      if      (tab === 'cronograma') renderTabCronograma(tc);
      else if (tab === 'pessoas')    renderTabPessoas(tc);
      else if (tab === 'vinculos')   renderTabVincProjeto(tc);
      else if (tab === 'notas')      renderTabNotas(tc);
    }

    function renderShellProjeto() {
      container.innerHTML =
        '<div style="display:flex;align-items:center;gap:10px;margin-bottom:4px;flex-wrap:wrap">' +
        '<button class="btn btn-outline btn-sm" id="btn-voltar-proj">← Projetos</button>' +
        '<span style="font-size:1.5rem">' + projeto.icone + '</span>' +
        '<h2 style="margin:0;flex:1">' + Utils.esc(projeto.nome) + '</h2>' +
        '</div>' +
        '<p style="margin:4px 0 12px;color:var(--text-muted);font-size:.9rem">' + Utils.esc(projeto.descricao || '') + '</p>' +
        '<div style="display:flex;gap:4px;margin-bottom:14px;border-bottom:1px solid var(--border)">' +
        tabBtnHtml2('cronograma', '📅 Cronograma') +
        tabBtnHtml2('pessoas',    '👥 Pessoas e Assuntos') +
        tabBtnHtml2('vinculos',   '🔗 Vínculos') +
        tabBtnHtml2('notas',      '📝 Notas') +
        '</div>' +
        '<div id="proj-tab-content"></div>';

      container.querySelector('#btn-voltar-proj').onclick = function () { renderProjetos(container); };
      container.querySelectorAll('.tab-btn[data-ptab]').forEach(function (btn) {
        btn.onclick = function () { activateProjetoTab(btn.dataset.ptab); };
      });

      var tc = document.getElementById('proj-tab-content');
      renderTabCronograma(tc);
    }

    // ── Tab: Cronograma ──────────────────────────────────
    function renderTabCronograma(tc) {
      var reunioes = getReunioesV2().filter(function (r) { return r.projetoId === projetoId; });

      var listaHtml = '';
      if (!reunioes.length) {
        listaHtml = UI.emptyState({ icon: '🗓', title: 'Nenhuma reunião cadastrada', desc: 'Clique em "+ Nova Reunião" para criar.' });
      } else {
        listaHtml = reunioes.map(function (r) {
          var encsAbertos = Store.getArray('encaminhamentos').filter(function (e) { return e.reuniaoId === r.id && e.status === 'aberto'; }).length;
          var qtdPartic   = (r.participantes || []).length;
          var qtdPauta    = (r.pautaItens || []).length;
          var qtdDisc     = (r.pautaItens || []).filter(function (it) { return it.discutido; }).length;
          return '<div class="card" style="margin-bottom:10px">' +
            '<div style="display:flex;align-items:flex-start;gap:12px">' +
            '<div style="font-size:1.8rem;line-height:1;flex-shrink:0">' + projeto.icone + '</div>' +
            '<div style="flex:1;min-width:0">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">' +
            '<strong>' + Utils.esc(filialNome(r.filialId)) + '</strong>' +
            '<span class="badge ' + statusCSS(r.status) + '">' + statusLabel(r.status) + '</span>' +
            '</div>' +
            '<div style="font-size:.85rem;color:var(--text-muted);margin-top:4px;display:flex;gap:12px;flex-wrap:wrap">' +
            '<span>📅 ' + Utils.formatDate(r.data + 'T12:00:00') + '</span>' +
            (qtdPartic ? '<span>👥 ' + qtdPartic + '</span>' : '') +
            (qtdPauta  ? '<span>📋 ' + qtdDisc + '/' + qtdPauta + '</span>' : '') +
            (encsAbertos ? '<span style="color:var(--warning,#f59e0b)">⚡ ' + encsAbertos + ' encaminhamentos</span>' : '') +
            '</div>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">' +
            '<button class="btn btn-primary btn-sm btn-abrir-r" data-id="' + r.id + '">Abrir</button>' +
            '<button class="btn btn-danger btn-sm btn-del-r" data-id="' + r.id + '" title="Excluir">✕</button>' +
            '</div>' +
            '</div></div>';
        }).join('');
      }

      tc.innerHTML =
        '<div style="display:flex;justify-content:flex-end;margin-bottom:12px">' +
        '<button class="btn btn-primary btn-sm" id="btn-nova-r">+ Nova Reunião</button>' +
        '</div>' +
        '<div id="lista-reunioes">' + listaHtml + '</div>';

      tc.querySelector('#btn-nova-r').onclick = function () {
        UI.Modal.open('Nova Reunião — ' + projeto.nome,
          '<div class="form-group"><label>Filial *</label>' +
          '<select id="nr-filial" class="form-control"><option value="">Selecione...</option>' + optsFiliais + '</select></div>' +
          '<div class="form-group"><label>Data *</label>' +
          '<input type="date" id="nr-data" class="form-control" value="' + Utils.today() + '"></div>' +
          '<div class="form-group"><label>Status</label>' +
          '<select id="nr-status" class="form-control">' +
          '<option value="agendada">Agendada</option><option value="realizada">Realizada</option><option value="cancelada">Cancelada</option>' +
          '</select></div>',
          [
            { label: 'Cancelar', css: 'btn-outline', action: 'close' },
            { label: 'Criar', css: 'btn-primary', action: function () {
              var filialId = document.getElementById('nr-filial').value;
              var data     = document.getElementById('nr-data').value;
              var status   = document.getElementById('nr-status').value;
              if (!filialId) { UI.Toast.warning('Selecione uma filial.'); return; }
              if (!data)     { UI.Toast.warning('Informe a data.'); return; }
              var nova = {
                id: Utils.uid(), projetoId: projetoId, filialId: filialId,
                data: data, status: status,
                participantes: [], pautaItens: [], observacoes: '',
                resumoItens: gerarResumoAuto(filialId),
                criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
              };
              saveReuniaoV2(nova);
              UI.Modal.close();
              UI.Toast.success('Reunião criada!');
              renderDetalheReuniao(container, nova.id, projetoId);
            }}
          ]
        );
      };

      tc.querySelectorAll('.btn-abrir-r').forEach(function (btn) {
        btn.onclick = function (e) { e.stopPropagation(); renderDetalheReuniao(container, btn.dataset.id, projetoId); };
      });
      tc.querySelectorAll('.btn-del-r').forEach(function (btn) {
        btn.onclick = function (e) {
          e.stopPropagation();
          UI.confirm('Excluir esta reunião e seus encaminhamentos?').then(function (ok) {
            if (!ok) return;
            deleteReuniaoV2(btn.dataset.id);
            renderTabCronograma(tc);
            UI.Toast.success('Reunião excluída.');
          });
        };
      });
    }

    // ── Tab: Pessoas e Assuntos ──────────────────────────
    function renderTabPessoas(tc) {
      if (!projeto.pessoas)  projeto.pessoas  = [];
      if (!projeto.assuntos) projeto.assuntos = [];

      function render() {
        var pessoasHtml = projeto.pessoas.length === 0
          ? '<div style="color:var(--text-muted);font-style:italic;padding:8px 0">Nenhum participante recorrente.</div>'
          : projeto.pessoas.map(function (p, i) {
            return '<div style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:6px;margin-bottom:6px;background:var(--surface)">' +
              '<span>👤</span>' +
              '<div style="flex:1"><div style="font-weight:500">' + Utils.esc(p.nome) + '</div>' +
              (p.cargo ? '<div style="font-size:.8rem;color:var(--text-muted)">' + Utils.esc(p.cargo) + '</div>' : '') +
              '</div>' +
              '<button class="btn btn-danger btn-sm btn-rm-pes" data-idx="' + i + '">✕</button>' +
              '</div>';
          }).join('');

        var assuntosHtml = projeto.assuntos.length === 0
          ? '<div style="color:var(--text-muted);font-style:italic;padding:8px 0">Nenhum assunto recorrente.</div>'
          : projeto.assuntos.map(function (a, i) {
            return '<div style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:6px;margin-bottom:6px;background:var(--surface)">' +
              '<span>📌</span>' +
              '<div style="flex:1"><div style="font-weight:500">' + Utils.esc(a.texto) + '</div>' +
              (a.recorrente ? '<span class="badge badge-info" style="font-size:.7rem">Recorrente</span>' : '') +
              '</div>' +
              '<button class="btn btn-danger btn-sm btn-rm-ass" data-idx="' + i + '">✕</button>' +
              '</div>';
          }).join('');

        tc.innerHTML =
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">' +
          '<div><div class="section-divider-label">Participantes Recorrentes</div>' +
          '<div id="pessoas-list">' + pessoasHtml + '</div>' +
          '<div style="display:flex;gap:6px;margin-top:10px">' +
          '<input type="text" id="inp-pes-nome" class="form-control" placeholder="Nome..." style="flex:2">' +
          '<input type="text" id="inp-pes-cargo" class="form-control" placeholder="Cargo..." style="flex:2">' +
          '<button class="btn btn-primary btn-sm" id="btn-add-pes">+</button>' +
          '</div></div>' +

          '<div><div class="section-divider-label">Assuntos Recorrentes</div>' +
          '<div id="assuntos-list">' + assuntosHtml + '</div>' +
          '<div style="display:flex;gap:6px;align-items:center;margin-top:10px">' +
          '<input type="text" id="inp-ass-txt" class="form-control" placeholder="Assunto..." style="flex:1">' +
          '<label style="display:flex;align-items:center;gap:4px;white-space:nowrap;font-size:.85rem"><input type="checkbox" id="chk-ass-rec"> Recorrente</label>' +
          '<button class="btn btn-primary btn-sm" id="btn-add-ass">+</button>' +
          '</div></div>' +
          '</div>';

        tc.querySelectorAll('.btn-rm-pes').forEach(function (btn) {
          btn.onclick = function () { projeto.pessoas.splice(parseInt(btn.dataset.idx, 10), 1); saveProj(); render(); };
        });
        tc.querySelectorAll('.btn-rm-ass').forEach(function (btn) {
          btn.onclick = function () { projeto.assuntos.splice(parseInt(btn.dataset.idx, 10), 1); saveProj(); render(); };
        });
        tc.querySelector('#btn-add-pes').onclick = function () {
          var nome = tc.querySelector('#inp-pes-nome').value.trim();
          if (!nome) return;
          projeto.pessoas.push({ id: Utils.uid(), nome: nome, cargo: tc.querySelector('#inp-pes-cargo').value.trim() });
          saveProj(); render();
        };
        tc.querySelector('#btn-add-ass').onclick = function () {
          var txt = tc.querySelector('#inp-ass-txt').value.trim();
          if (!txt) return;
          projeto.assuntos.push({ id: Utils.uid(), texto: txt, recorrente: tc.querySelector('#chk-ass-rec').checked });
          saveProj(); render();
        };
      }
      render();
    }

    // ── Tab: Vínculos do Projeto ─────────────────────────
    function renderTabVincProjeto(tc) {
      if (!projeto.vinculos) projeto.vinculos = [];

      function getRefOpts(tipo) {
        if (tipo === 'plano') {
          return '<option value="">Selecione o plano...</option>' +
            Store.getArray('planos').map(function (p) {
              return '<option value="' + p.id + ':' + Utils.esc(p.oque) + '">' + Utils.esc((p.oque || '').substring(0, 60) || '(sem descrição)') + '</option>';
            }).join('');
        }
        if (tipo === 'macroplano') {
          return '<option value="">Selecione o macroplano...</option>' +
            Store.getArray('macroPlanos').map(function (m) {
              return '<option value="' + m.id + ':' + Utils.esc(m.titulo || 'Macroplano') + '">' + Utils.esc((m.titulo || 'Macroplano').substring(0, 75)) + '</option>';
            }).join('');
        }
        if (tipo === 'indicador') {
          return '<option value="">Selecione o indicador...</option>' +
            Store.getArray('indicadores').map(function (i) {
              return '<option value="' + i.id + ':' + Utils.esc(i.nome) + '">' + Utils.esc(i.nome) + '</option>';
            }).join('');
        }
        if (tipo === 'mgp') {
          var questoes = Store.getArray('mgpQuestoes');
          var funds    = Store.getArray('mgpFundamentos');
          return '<option value="">Selecione a questão...</option>' +
            questoes.map(function (q) {
              var f = funds.find(function (x) { return x.id === q.fundamentoId; });
              var label = (f ? f.nome + ' — ' : '') + q.texto.substring(0, 55);
              return '<option value="' + q.id + ':' + Utils.esc(q.texto) + '">' + Utils.esc(label) + '</option>';
            }).join('');
        }
        if (tipo === 'padrao') {
          return '<option value="">Selecione o padrão...</option>' +
            Store.getArray('padraoItens').map(function (i) {
              return '<option value="' + i.id + ':' + Utils.esc(i.nome) + '">' + Utils.esc(i.nome) + '</option>';
            }).join('');
        }
        return '<option value="">Selecione o tipo primeiro...</option>';
      }

      function render() {
        var vincHtml = projeto.vinculos.length === 0
          ? '<div style="color:var(--text-muted);font-style:italic;padding:10px 0">Nenhum vínculo adicionado.</div>'
          : projeto.vinculos.map(function (v, i) {
            return '<div class="vinc-row">' +
              '<span class="vinc-badge vinc-' + v.tipo + '">' + v.tipo + '</span>' +
              '<div style="flex:1;min-width:0"><div style="font-weight:500;font-size:.9rem">' + Utils.esc(v.titulo) + '</div>' +
              (v.obs ? '<div style="font-size:.8rem;color:var(--text-muted)">' + Utils.esc(v.obs) + '</div>' : '') +
              '</div>' +
              '<button class="btn btn-danger btn-sm btn-rm-vinc" data-idx="' + i + '">✕</button>' +
              '</div>';
          }).join('');

        tc.innerHTML =
          '<div id="vinc-list">' + vincHtml + '</div>' +
          '<div class="card" style="margin-top:12px">' +
          '<div class="section-divider-label">Adicionar Vínculo</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:8px">' +
          '<div class="form-group" style="margin:0"><label>Tipo</label>' +
          '<select id="vinc-tipo" class="form-control"><option value="">Tipo de vínculo...</option>' +
          '<option value="plano">Plano de Ação</option><option value="macroplano">Macroplano</option><option value="indicador">Indicador</option>' +
          '<option value="mgp">MGP</option><option value="padrao">Padrão</option>' +
          '</select></div>' +
          '<div class="form-group" style="margin:0"><label>Referência</label>' +
          '<select id="vinc-ref" class="form-control"><option value="">Selecione o tipo primeiro...</option></select></div>' +
          '</div>' +
          '<div class="form-group" style="margin:0 0 8px"><label>Observação</label>' +
          '<input type="text" id="vinc-obs" class="form-control" placeholder="Nota sobre este vínculo..."></div>' +
          '<button class="btn btn-primary btn-sm" id="btn-add-vinc">+ Adicionar</button>' +
          '</div>';

        tc.querySelector('#vinc-tipo').onchange = function () {
          tc.querySelector('#vinc-ref').innerHTML = getRefOpts(this.value);
          tc.querySelector('#vinc-obs').value = '';
        };
        tc.querySelector('#vinc-ref').onchange = function () {
          var tipo = tc.querySelector('#vinc-tipo').value;
          var ref = tc.querySelector('#vinc-ref').value;
          var parts = ref ? ref.split(':') : ['', ''];
          if (tipo === 'plano' || tipo === 'macroplano') {
            tc.querySelector('#vinc-obs').value = resumoVinculo(tipo, parts[0], parts.slice(1).join(':'));
          }
        };
        tc.querySelector('#btn-add-vinc').onclick = function () {
          var tipo = tc.querySelector('#vinc-tipo').value;
          var ref  = tc.querySelector('#vinc-ref').value;
          if (!tipo || !ref) { UI.Toast.warning('Selecione tipo e referência.'); return; }
          var parts = ref.split(':');
          projeto.vinculos.push({ id: Utils.uid(), tipo: tipo, refId: parts[0], titulo: parts.slice(1).join(':'), obs: tc.querySelector('#vinc-obs').value.trim() });
          saveProj(); render();
        };
        tc.querySelectorAll('.btn-rm-vinc').forEach(function (btn) {
          btn.onclick = function () { projeto.vinculos.splice(parseInt(btn.dataset.idx, 10), 1); saveProj(); render(); };
        });
      }
      render();
    }

    // ── Tab: Notas ────────────────────────────────────────
    function renderTabNotas(tc) {
      if (!projeto.notas)  projeto.notas  = '';
      if (!projeto.canvas) projeto.canvas = [];
      if (!projeto.canvasArquivo) projeto.canvasArquivo = null;

      var notasAba = 'texto';
      var preview  = false;

      function parseMarkdown(text) {
        return text
          .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
          .replace(/^### (.+)$/gm,'<h3 style="margin:.4em 0 .2em">$1</h3>')
          .replace(/^## (.+)$/gm, '<h2 style="margin:.6em 0 .25em">$1</h2>')
          .replace(/^# (.+)$/gm,  '<h1 style="margin:.8em 0 .3em">$1</h1>')
          .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
          .replace(/\*(.+?)\*/g,   '<em>$1</em>')
          .replace(/`(.+?)`/g,     '<code style="background:var(--surface-alt,#1f2937);padding:1px 5px;border-radius:3px;font-family:monospace;font-size:.9em">$1</code>')
          .replace(/^> (.+)$/gm,   '<blockquote style="border-left:3px solid var(--border);margin:4px 0;padding:3px 10px;color:var(--text-muted)">$1</blockquote>')
          .replace(/^[-*] (.+)$/gm,'<li style="margin:2px 0;list-style:disc inside">$1</li>')
          .replace(/\n/g,'<br>');
      }

      function renderNotasContent() {
        var wc = document.getElementById('notas-content');
        if (!wc) return;

        if (notasAba === 'texto') {
          if (preview) {
            wc.innerHTML =
              '<div class="card" style="min-height:200px;line-height:1.7">' + parseMarkdown(projeto.notas || '') + '</div>' +
              '<button class="btn btn-outline btn-sm" id="btn-toggle-prev" style="margin-top:8px">✎ Editar</button>';
            wc.querySelector('#btn-toggle-prev').onclick = function () { preview = false; renderNotasContent(); };
          } else {
            wc.innerHTML =
              '<textarea id="notas-editor" class="form-control" rows="14" placeholder="Escreva suas notas em Markdown..." style="font-family:monospace;font-size:.9rem">' + Utils.esc(projeto.notas || '') + '</textarea>' +
              '<div style="display:flex;gap:8px;margin-top:8px">' +
              '<button class="btn btn-primary btn-sm" id="btn-salvar-notas">Salvar</button>' +
              '<button class="btn btn-outline btn-sm" id="btn-toggle-prev">👁 Preview</button>' +
              '</div>';
            wc.querySelector('#btn-salvar-notas').onclick = function () {
              projeto.notas = wc.querySelector('#notas-editor').value;
              saveProj(); UI.Toast.success('Notas salvas.');
            };
            wc.querySelector('#btn-toggle-prev').onclick = function () {
              projeto.notas = wc.querySelector('#notas-editor').value;
              saveProj(); preview = true; renderNotasContent();
            };
          }
        } else {
          var arquivo = projeto.canvasArquivo;
          var arquivoHtml = '<div class="card" style="margin-bottom:12px">'
            + '<div class="section-divider-label">Arquivo .canvas do Obsidian</div>'
            + '<input type="file" id="proj-canvas-file" class="form-control" accept=".canvas,application/json">'
            + '<div id="proj-canvas-info" class="text-sm text-muted" style="margin-top:8px">' + (arquivo ? 'Arquivo vinculado: ' + Utils.esc(arquivo.nome) + ' · ' + ((arquivo.cards || []).length) + ' cartão(ões) lido(s)' : 'Nenhum arquivo .canvas vinculado.') + '</div>'
            + (arquivo ? '<button class="btn btn-secondary btn-sm" id="proj-canvas-remover" style="margin-top:8px">Remover arquivo</button>' : '')
            + (arquivo && (arquivo.cards || []).length ? '<div style="margin-top:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px">' + arquivo.cards.map(function (card) {
              return '<div style="padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--surface-alt);font-size:.82rem;line-height:1.4">' + Utils.esc((card.texto || '').substring(0, 180) || '(cartão sem texto)') + '</div>';
            }).join('') + '</div>' : '')
            + '</div>';
          var canvasHtml = projeto.canvas.length === 0
            ? '<div style="color:var(--text-muted);font-style:italic;padding:12px 0">Nenhum cartão. Clique em "+ Cartão" para adicionar.</div>'
            : '<div class="canvas-grid">' +
              projeto.canvas.map(function (card, i) {
                return '<div class="canvas-card" style="background:' + (card.cor || '#1e293b') + '">' +
                  '<textarea class="canvas-textarea" data-idx="' + i + '" rows="5">' + Utils.esc(card.texto) + '</textarea>' +
                  '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px">' +
                  '<input type="color" class="canvas-cor" data-idx="' + i + '" value="' + (card.cor || '#1e293b') + '" style="width:28px;height:28px;padding:1px;border:none;background:none;cursor:pointer;border-radius:4px">' +
                  '<button class="btn btn-danger btn-sm btn-rm-card" data-idx="' + i + '">✕</button>' +
                  '</div></div>';
              }).join('') + '</div>';

          wc.innerHTML = arquivoHtml + canvasHtml +
            '<button class="btn btn-primary btn-sm" id="btn-add-card" style="margin-top:10px">+ Cartão</button>';

          var projCanvasFile = wc.querySelector('#proj-canvas-file');
          if (projCanvasFile) projCanvasFile.onchange = function () {
            var file = projCanvasFile.files && projCanvasFile.files[0];
            if (!file) return;
            lerCanvasFile(file, function (dados) {
              projeto.canvasArquivo = dados;
              if (dados.cards.length) {
                dados.cards.forEach(function (card) {
                  projeto.canvas.push({ id: Utils.uid(), texto: card.texto || '', cor: '#1e293b' });
                });
              }
              saveProj();
              UI.Toast.success('Canvas vinculado ao projeto.');
              renderNotasContent();
            });
          };
          var projCanvasRemover = wc.querySelector('#proj-canvas-remover');
          if (projCanvasRemover) projCanvasRemover.onclick = function () {
            projeto.canvasArquivo = null;
            saveProj();
            renderNotasContent();
          };

          wc.querySelectorAll('.canvas-textarea').forEach(function (ta) {
            ta.onblur = function () { projeto.canvas[parseInt(ta.dataset.idx, 10)].texto = ta.value; saveProj(); };
          });
          wc.querySelectorAll('.canvas-cor').forEach(function (inp) {
            inp.oninput = function () {
              projeto.canvas[parseInt(inp.dataset.idx, 10)].cor = inp.value;
              inp.closest('.canvas-card').style.background = inp.value;
              saveProj();
            };
          });
          wc.querySelectorAll('.btn-rm-card').forEach(function (btn) {
            btn.onclick = function () { projeto.canvas.splice(parseInt(btn.dataset.idx, 10), 1); saveProj(); renderNotasContent(); };
          });
          wc.querySelector('#btn-add-card').onclick = function () {
            projeto.canvas.push({ id: Utils.uid(), texto: '', cor: '#1e293b' });
            saveProj(); renderNotasContent();
          };
        }
      }

      tc.innerHTML =
        '<div style="display:flex;gap:4px;margin-bottom:12px;border-bottom:1px solid var(--border)">' +
        '<button class="tab-btn btn btn-ghost btn-sm" data-ntab="texto" style="border-bottom:2px solid var(--primary);border-radius:4px 4px 0 0;color:var(--primary)">✎ Texto</button>' +
        '<button class="tab-btn btn btn-ghost btn-sm" data-ntab="canvas" style="border-bottom:2px solid transparent;border-radius:4px 4px 0 0;color:var(--text-muted)">🗂 Canvas</button>' +
        '</div>' +
        '<div id="notas-content"></div>';

      tc.querySelectorAll('.tab-btn[data-ntab]').forEach(function (btn) {
        btn.onclick = function () {
          notasAba = btn.dataset.ntab;
          tc.querySelectorAll('.tab-btn[data-ntab]').forEach(function (b) {
            var on = b.dataset.ntab === notasAba;
            b.style.borderBottomColor = on ? 'var(--primary)' : 'transparent';
            b.style.color = on ? 'var(--primary)' : 'var(--text-muted)';
          });
          renderNotasContent();
        };
      });

      renderNotasContent();
    }

    renderShellProjeto();
  }

  // ─────────────────────────────────────────────────
  // VIEW 3 — Detalhe da Reunião (4 abas)
  // ─────────────────────────────────────────────────
  function renderDetalheReuniao(container, reuniaoId, projetoId) {
    var r = getReuniaoV2(reuniaoId);
    if (!r) { renderReunioesDoProjeto(container, projetoId); return; }
    var projeto   = getProjeto(projetoId);
    var activeTab = 'pauta';

    function reload() { r = getReuniaoV2(reuniaoId); }

    function tabBtnHtml(tab, label) {
      var active = activeTab === tab;
      return '<button class="tab-btn btn btn-ghost btn-sm" data-tab="' + tab + '" style="' +
        'border-bottom:2px solid ' + (active ? 'var(--primary)' : 'transparent') + ';' +
        'border-radius:4px 4px 0 0;color:' + (active ? 'var(--primary)' : 'var(--text-muted)') + '">' +
        label + '</button>';
    }

    function activateTab(tab) {
      activeTab = tab;
      container.querySelectorAll('.tab-btn').forEach(function (btn) {
        var on = btn.dataset.tab === tab;
        btn.style.borderBottomColor = on ? 'var(--primary)' : 'transparent';
        btn.style.color = on ? 'var(--primary)' : 'var(--text-muted)';
      });
      renderTab(tab);
    }

    function renderTab(tab) {
      reload();
      var tc = document.getElementById('tab-content');
      if (!tc) return;
      if      (tab === 'pauta')            renderTabPauta(tc);
      else if (tab === 'participantes')    renderTabParticipantes(tc);
      else if (tab === 'encaminhamentos')  renderTabEncaminhamentos(tc);
      else if (tab === 'resumo')           renderTabResumo(tc);
    }

    function renderShell() {
      var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
      var optsFiliais = filiais.map(function (f) {
        return '<option value="' + f.id + '"' + (f.id === r.filialId ? ' selected' : '') + '>' + Utils.esc(f.nome) + '</option>';
      }).join('');
      var optsStatus = ['agendada', 'realizada', 'cancelada'].map(function (s) {
        return '<option value="' + s + '"' + (r.status === s ? ' selected' : '') + '>' + statusLabel(s) + '</option>';
      }).join('');

      container.innerHTML =
        // Cabeçalho superior
        '<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap">' +
        '<button class="btn btn-outline btn-sm" id="btn-voltar-lista">← ' + (projeto ? Utils.esc(projeto.nome) : 'Voltar') + '</button>' +
        '<span style="font-size:1.4rem">' + (projeto ? projeto.icone : '🗓') + '</span>' +
        '<strong style="flex:1;font-size:1.05rem">' + Utils.esc(filialNome(r.filialId)) + '</strong>' +
        '<span class="badge ' + statusCSS(r.status) + '">' + statusLabel(r.status) + '</span>' +
        '<button class="btn btn-outline btn-sm" id="btn-export-md-top" title="Exportar Markdown">⬇ MD</button>' +
        '</div>' +

        // Campos editáveis
        '<div class="card" style="margin-bottom:14px">' +
        '<div class="grid-3" style="gap:12px">' +
        '<div class="form-group" style="margin:0"><label>Filial</label>' +
        '<select id="rdet-filial" class="form-control"><option value="">—</option>' + optsFiliais + '</select></div>' +
        '<div class="form-group" style="margin:0"><label>Data</label>' +
        '<input type="date" id="rdet-data" class="form-control" value="' + Utils.esc(r.data || '') + '"></div>' +
        '<div class="form-group" style="margin:0"><label>Status</label>' +
        '<select id="rdet-status" class="form-control">' + optsStatus + '</select></div>' +
        '</div>' +
        '<button class="btn btn-primary btn-sm" id="btn-salvar-cab" style="margin-top:10px">Salvar</button>' +
        '</div>' +

        // Abas
        '<div style="display:flex;gap:4px;margin-bottom:14px;border-bottom:1px solid var(--border)">' +
        tabBtnHtml('pauta', '📋 Pauta') +
        tabBtnHtml('participantes', '👥 Participantes') +
        tabBtnHtml('encaminhamentos', '⚡ Encaminhamentos') +
        tabBtnHtml('resumo', '📄 Resumo') +
        '</div>' +
        '<div id="tab-content"></div>';

      container.querySelector('#btn-voltar-lista').onclick = function () { renderReunioesDoProjeto(container, projetoId); };
      container.querySelector('#btn-export-md-top').onclick = function () { exportarMarkdown(r); UI.Toast.success('Markdown exportado!'); };
      container.querySelector('#btn-salvar-cab').onclick = function () {
        r.filialId = document.getElementById('rdet-filial').value || r.filialId;
        r.data     = document.getElementById('rdet-data').value;
        r.status   = document.getElementById('rdet-status').value;
        r.atualizadoEm = Utils.isoNow();
        saveReuniaoV2(r);
        UI.Toast.success('Cabeçalho salvo.');
        renderShell();
        renderTab(activeTab);
      };
      container.querySelectorAll('.tab-btn').forEach(function (btn) {
        btn.onclick = function () { activateTab(btn.dataset.tab); };
      });

      renderTab(activeTab);
    }

    // ── Tab: Pauta ────────────────────────────────
    function renderTabPauta(tc) {
      var itens = r.pautaItens || [];
      var discCount = itens.filter(function (it) { return it.discutido; }).length;

      var itensHtml = itens.length === 0
        ? '<div style="color:var(--text-muted);font-style:italic;padding:12px 0">Nenhum item na pauta.</div>'
        : itens.map(function (it, i) {
          return '<div style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:6px;margin-bottom:6px;background:' + (it.discutido ? 'var(--surface-alt)' : 'var(--surface)') + '">' +
            '<input type="checkbox" class="chk-disc" data-idx="' + i + '"' + (it.discutido ? ' checked' : '') + ' style="flex-shrink:0;width:16px;height:16px;cursor:pointer">' +
            '<span style="flex:1;' + (it.discutido ? 'text-decoration:line-through;color:var(--text-muted)' : '') + '">' + Utils.esc(it.texto) + '</span>' +
            '<button class="btn btn-ghost btn-sm btn-up-it" data-idx="' + i + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button class="btn btn-ghost btn-sm btn-dn-it" data-idx="' + i + '"' + (i === itens.length - 1 ? ' disabled' : '') + '>↓</button>' +
            '<button class="btn btn-danger btn-sm btn-rm-it" data-idx="' + i + '" title="Remover">✕</button>' +
            '</div>';
        }).join('');

      tc.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">' +
        '<span style="font-size:.85rem;color:var(--text-muted)">' + discCount + '/' + itens.length + ' discutidos</span>' +
        '<div style="display:flex;gap:6px">' +
        '<button class="btn btn-ghost btn-sm" id="btn-marcar-todos">✓ Todos</button>' +
        '<button class="btn btn-ghost btn-sm" id="btn-desmarcar-todos">○ Limpar</button>' +
        '</div></div>' +
        '<div id="pauta-list">' + itensHtml + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:12px">' +
        '<input type="text" id="novo-pauta-txt" class="form-control" placeholder="Novo item da pauta..." style="flex:1">' +
        '<button class="btn btn-primary btn-sm" id="btn-add-pauta">+ Adicionar</button>' +
        '</div>';

      tc.querySelectorAll('.chk-disc').forEach(function (chk) {
        chk.onchange = function () {
          r.pautaItens[parseInt(chk.dataset.idx, 10)].discutido = chk.checked;
          r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); renderTabPauta(tc);
        };
      });
      tc.querySelectorAll('.btn-rm-it').forEach(function (btn) {
        btn.onclick = function () {
          r.pautaItens.splice(parseInt(btn.dataset.idx, 10), 1);
          r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); renderTabPauta(tc);
        };
      });
      tc.querySelectorAll('.btn-up-it').forEach(function (btn) {
        btn.onclick = function () {
          var i = parseInt(btn.dataset.idx, 10); if (i === 0) return;
          var tmp = r.pautaItens[i - 1]; r.pautaItens[i - 1] = r.pautaItens[i]; r.pautaItens[i] = tmp;
          r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); renderTabPauta(tc);
        };
      });
      tc.querySelectorAll('.btn-dn-it').forEach(function (btn) {
        btn.onclick = function () {
          var i = parseInt(btn.dataset.idx, 10); if (i >= r.pautaItens.length - 1) return;
          var tmp = r.pautaItens[i + 1]; r.pautaItens[i + 1] = r.pautaItens[i]; r.pautaItens[i] = tmp;
          r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); renderTabPauta(tc);
        };
      });
      tc.querySelector('#btn-marcar-todos').onclick = function () {
        r.pautaItens.forEach(function (it) { it.discutido = true; });
        r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); renderTabPauta(tc);
      };
      tc.querySelector('#btn-desmarcar-todos').onclick = function () {
        r.pautaItens.forEach(function (it) { it.discutido = false; });
        r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); renderTabPauta(tc);
      };
      function addPauta() {
        var inp = document.getElementById('novo-pauta-txt');
        var txt = inp.value.trim();
        if (!txt) { UI.Toast.warning('Digite o item da pauta.'); return; }
        r.pautaItens.push({ id: Utils.uid(), texto: txt, discutido: false });
        r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); inp.value = ''; renderTabPauta(tc);
      }
      tc.querySelector('#btn-add-pauta').onclick = addPauta;
      tc.querySelector('#novo-pauta-txt').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); addPauta(); } };
    }

    // ── Tab: Participantes ────────────────────────
    function renderTabParticipantes(tc) {
      var partic = r.participantes || [];
      var listHtml = partic.length === 0
        ? '<div style="color:var(--text-muted);font-style:italic;padding:12px 0">Nenhum participante adicionado.</div>'
        : partic.map(function (nome, i) {
          return '<div style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid var(--border);border-radius:6px;margin-bottom:6px;background:var(--surface)">' +
            '<span style="font-size:1.1rem">👤</span>' +
            '<span style="flex:1">' + Utils.esc(nome) + '</span>' +
            '<button class="btn btn-danger btn-sm btn-rm-p" data-idx="' + i + '" title="Remover">✕</button>' +
            '</div>';
        }).join('');

      tc.innerHTML =
        '<div style="margin-bottom:12px">' + listHtml + '</div>' +
        '<div style="display:flex;gap:8px">' +
        '<input type="text" id="novo-partic-txt" class="form-control" placeholder="Nome do participante..." style="flex:1">' +
        '<button class="btn btn-primary btn-sm" id="btn-add-p">+ Adicionar</button>' +
        '</div>';

      tc.querySelectorAll('.btn-rm-p').forEach(function (btn) {
        btn.onclick = function () {
          r.participantes.splice(parseInt(btn.dataset.idx, 10), 1);
          r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); renderTabParticipantes(tc);
        };
      });
      function addPartic() {
        var inp  = document.getElementById('novo-partic-txt');
        var nome = inp.value.trim();
        if (!nome) { UI.Toast.warning('Digite o nome.'); return; }
        if (!r.participantes) r.participantes = [];
        r.participantes.push(nome);
        r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); inp.value = ''; renderTabParticipantes(tc);
      }
      tc.querySelector('#btn-add-p').onclick = addPartic;
      tc.querySelector('#novo-partic-txt').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); addPartic(); } };
    }

    // ── Tab: Encaminhamentos ──────────────────────
    function renderTabEncaminhamentos(tc) {
      var encs = getEncaminhamentos(reuniaoId);
      var listHtml = encs.length === 0
        ? '<div style="color:var(--text-muted);font-style:italic;padding:12px 0">Nenhum encaminhamento registrado.</div>'
        : encs.map(function (e) {
          var vencido = e.prazo && e.status !== 'concluido' && e.prazo < Utils.today();
          return '<div style="padding:10px;border:1px solid var(--border);border-radius:6px;margin-bottom:8px;background:var(--surface);' + (vencido ? 'border-left:3px solid var(--danger)' : '') + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px">' +
            '<span style="flex:1;font-weight:500">' + Utils.esc(e.descricao) + '</span>' +
            '<div style="display:flex;gap:4px;flex-shrink:0">' +
            '<span class="badge ' + encCSS(e.status) + '">' + encLabel(e.status) + '</span>' +
            (e.status !== 'concluido' ? '<button class="btn btn-outline btn-sm btn-conc-e" data-id="' + e.id + '" title="Concluir">✓</button>' : '') +
            '<button class="btn btn-danger btn-sm btn-rm-e" data-id="' + e.id + '" title="Excluir">✕</button>' +
            '</div></div>' +
            '<div style="font-size:.8rem;color:var(--text-muted);display:flex;gap:12px;flex-wrap:wrap">' +
            (e.responsavel ? '<span>👤 ' + Utils.esc(e.responsavel) + '</span>' : '') +
            (e.prazo ? '<span' + (vencido ? ' style="color:var(--danger);font-weight:600"' : '') + '>📅 ' + e.prazo + (vencido ? ' ⚠ Vencido' : '') + '</span>' : '') +
            '</div></div>';
        }).join('');

      tc.innerHTML =
        '<div id="encs-list">' + listHtml + '</div>' +
        '<button class="btn btn-primary btn-sm" id="btn-novo-enc" style="margin-top:8px">+ Novo Encaminhamento</button>';

      tc.querySelectorAll('.btn-conc-e').forEach(function (btn) {
        btn.onclick = function () {
          var enc = Store.getArray('encaminhamentos').find(function (e) { return e.id === btn.dataset.id; });
          if (!enc) return;
          enc.status = 'concluido'; enc.atualizadoEm = Utils.isoNow();
          saveEncaminhamento(enc); renderTabEncaminhamentos(tc); UI.Toast.success('Encaminhamento concluído.');
        };
      });
      tc.querySelectorAll('.btn-rm-e').forEach(function (btn) {
        btn.onclick = function () {
          UI.confirm('Excluir este encaminhamento?').then(function (ok) {
            if (!ok) return;
            deleteEncaminhamento(btn.dataset.id); renderTabEncaminhamentos(tc); UI.Toast.success('Excluído.');
          });
        };
      });
      tc.querySelector('#btn-novo-enc').onclick = function () {
        UI.Modal.open('Novo Encaminhamento',
          '<div class="form-group"><label>Descrição *</label>' +
          '<input type="text" id="enc-desc" class="form-control" placeholder="O que deve ser feito..."></div>' +
          '<div class="form-group"><label>Responsável</label>' +
          '<input type="text" id="enc-resp" class="form-control" placeholder="Nome..."></div>' +
          '<div class="form-group"><label>Prazo</label>' +
          '<input type="date" id="enc-prazo" class="form-control"></div>',
          [
            { label: 'Cancelar', css: 'btn-outline', action: 'close' },
            { label: 'Adicionar', css: 'btn-primary', action: function () {
              var desc = document.getElementById('enc-desc').value.trim();
              if (!desc) { UI.Toast.warning('Informe a descrição.'); return; }
              saveEncaminhamento({
                id: Utils.uid(), reuniaoId: reuniaoId, descricao: desc,
                responsavel: document.getElementById('enc-resp').value.trim(),
                prazo: document.getElementById('enc-prazo').value,
                status: 'aberto', criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
              });
              UI.Modal.close(); renderTabEncaminhamentos(tc); UI.Toast.success('Encaminhamento adicionado.');
            }}
          ]
        );
      };
    }

    // ── Tab: Resumo ───────────────────────────────
    function renderTabResumo(tc) {
      var grupos   = { alerta: '🔔 Alertas', indicador: '📊 Indicadores Abaixo da Meta', plano: '📝 Planos em Aberto' };
      var catOrder = ['alerta', 'indicador', 'plano'];
      var resumoHtml = '';
      var itens = r.resumoItens || [];
      if (itens.length) {
        catOrder.forEach(function (cat) {
          var ci = itens.filter(function (i) { return i.categoria === cat; });
          if (!ci.length) return;
          resumoHtml += '<div style="margin-bottom:12px"><strong style="font-size:.8rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">' + grupos[cat] + '</strong>' +
            ci.map(function (it) {
              return '<div style="padding:6px 10px;margin-top:4px;background:var(--surface-alt);border-radius:6px;font-size:.9rem">' + Utils.esc(it.texto) + '</div>';
            }).join('') + '</div>';
        });
      } else {
        resumoHtml = '<div style="color:var(--text-muted);font-style:italic;font-size:.9rem">Nenhum alerta ou pendência encontrado.</div>';
      }

      tc.innerHTML =
        '<div class="card" style="margin-bottom:14px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
        '<strong style="font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Resumo Automático</strong>' +
        '<button class="btn btn-outline btn-sm" id="btn-regen">↺ Regerar</button>' +
        '</div>' + resumoHtml + '</div>' +

        '<div class="card" style="margin-bottom:14px">' +
        '<strong style="font-size:.85rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:.05em">Observações</strong>' +
        '<textarea id="rdet-obs" class="form-control" rows="4" style="margin-top:8px" placeholder="Anotações gerais...">' + Utils.esc(r.observacoes || '') + '</textarea>' +
        '<button class="btn btn-primary btn-sm" id="btn-salvar-obs" style="margin-top:8px">Salvar</button>' +
        '</div>' +
        UI.auroraBtn({ label: '⬇ Exportar Markdown', id: 'btn-export-md-tab', variant: 'aurora-blue' });

      tc.querySelector('#btn-regen').onclick = function () {
        r.resumoItens = gerarResumoAuto(r.filialId);
        r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); renderTabResumo(tc); UI.Toast.info('Resumo atualizado.');
      };
      tc.querySelector('#btn-salvar-obs').onclick = function () {
        r.observacoes = document.getElementById('rdet-obs').value;
        r.atualizadoEm = Utils.isoNow(); saveReuniaoV2(r); UI.Toast.success('Observações salvas.');
      };
      tc.querySelector('#btn-export-md-tab').onclick = function () {
        exportarMarkdown(r); UI.Toast.success('Markdown exportado!');
      };
    }

    renderShell();
  }

  // ── registro da página ────────────────────────────
  window.Pages['reuniao'] = {
    render: function (container) {
      renderReunioesSimples(container);
    }
  };
})();
