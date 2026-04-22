// =====================================================
// INDICADORES
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['indicadores'] = {
    render: function (container, params) {
      var filtroSeg = '';
      var filtroSetor = '';
      var indSelecionado = null;
      var filialSelecionadaId = '';
      var busca = '';
      var E = Utils.esc;

      params = params || [];
      if (params[0]) {
        indSelecionado = Store.getArray('indicadores').find(function (i) { return i.id === params[0]; }) || null;
        filialSelecionadaId = params[1] || '';
        if (indSelecionado) {
          filtroSeg = indSelecionado.segmento || '';
          filtroSetor = indSelecionado.setor || '';
        }
      }

      function getIndicadoresFiltrados() {
        var inds = Store.getArray('indicadores').filter(function (i) { return i.ativo; });
        if (filtroSeg) inds = inds.filter(function (i) { return i.segmento === filtroSeg; });
        if (filtroSetor) inds = inds.filter(function (i) { return i.setor === filtroSetor; });
        if (busca) {
          var b = busca.toLowerCase();
          inds = inds.filter(function (i) {
            var aliases = (i.aliases || []).join(' ');
            var texto = [
              i.nome || '',
              aliases,
              i.regra || '',
              i.regras || '',
              i.calculo || '',
              i.ondeAcompanhar || '',
              i.responsavel || ''
            ].join(' ').toLowerCase();
            return texto.indexOf(b) >= 0;
          });
        }
        return inds;
      }

      function getFiliaisAtivas() {
        return Store.getArray('filiais').filter(function (f) { return f.ativo; });
      }

      function getFiliaisDoIndicador(ind) {
        return getFiliaisAtivas().filter(function (f) {
          return f.segmentos && f.segmentos.indexOf(ind.segmento) >= 0
            && f.setores && f.setores.indexOf(ind.setor) >= 0;
        });
      }

      function getUltimo(filialId, indicadorId) {
        return Utils.ultimoLancamentoIndicador(filialId, indicadorId);
      }

      function fmtValor(v) {
        if (v == null || v === '' || isNaN(Number(v))) return '-';
        return Utils.fmt(Number(v), 2).replace(/,0+$/, '').replace(/,([0-9]*?)0+$/, ',$1');
      }

      function calcDiff(filialId, indicadorId) {
        return Utils.diffIndicador(filialId, indicadorId);
      }

      function ordenarFaixas(ind) {
        return (ind.faixas || []).slice().sort(function (a, b) { return (b.pontos || 0) - (a.pontos || 0); });
      }

      function textoLimiteFaixa(ind, faixas, idx) {
        var unidade = ind.unidade ? ' ' + E(ind.unidade) : '';
        if (!faixas[idx]) return 'a definir';
        if (idx === faixas.length - 1 && idx > 0 && faixas[idx - 1].minimo != null) {
          return 'abaixo de ' + faixas[idx - 1].minimo + unidade;
        }
        if (faixas[idx].minimo != null) return '>= ' + faixas[idx].minimo + unidade;
        return 'a definir';
      }

      function estadoIndicador(ind, media) {
        if (media == null) return { classe: 'state-neutral', label: 'Sem dados' };
        if (ind.meta == null || Number(ind.meta) === 0) return { classe: 'state-good', label: 'Ativo' };
        if (media >= Number(ind.meta)) return { classe: 'state-good', label: 'Em meta' };
        if (media < Number(ind.meta) * 0.8) return { classe: 'state-danger', label: 'Critico' };
        return { classe: 'state-warning', label: 'Atencao' };
      }

      function mediaIndicador(ind, filiais) {
        var vals = [];
        filiais.forEach(function (f) {
          var ultimo = getUltimo(f.id, ind.id);
          if (ultimo) vals.push(Number(ultimo.resultado || 0));
        });
        if (vals.length === 0) return null;
        return vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
      }

      function resumoIndicador(ind, filiais) {
        var media = mediaIndicador(ind, filiais);
        var pontos = [];
        var diffs = [];
        filiais.forEach(function (f) {
          var ultimo = getUltimo(f.id, ind.id);
          var diff = calcDiff(f.id, ind.id);
          if (ultimo) pontos.push(Number(Utils.calcPontuacao(ultimo.resultado, ind).pontos || 0));
          if (diff !== null) diffs.push(diff);
        });
        return {
          media: media,
          pontos: pontos.length ? pontos.reduce(function (a, b) { return a + b; }, 0) / pontos.length : null,
          dados: pontos.length,
          diff: diffs.length ? diffs.reduce(function (a, b) { return a + b; }, 0) / diffs.length : null
        };
      }

      function isUrl(txt) {
        return /^https?:\/\//i.test(String(txt || '').trim());
      }

      function setaHtml(diff) {
        if (diff === null) return '<span class="seta-eq">-</span>';
        if (diff > 0) return '<span class="seta-up">+' + diff.toFixed(1) + '</span>';
        if (diff < 0) return '<span class="seta-down">' + diff.toFixed(1) + '</span>';
        return '<span class="seta-eq">0</span>';
      }

      function sparkIndicador(filialId, indicadorId) {
        var ev = Utils.evolucaoIndicador(filialId, indicadorId).map(function (e) { return Number(e.resultado || 0); });
        return Utils.sparklineHtml(ev.slice(-8), 26);
      }

      function snapshotIndicador(ind) {
        return getFiliaisDoIndicador(ind).map(function (f) {
          var ultimo = getUltimo(f.id, ind.id);
          var calc = ultimo ? Utils.calcPontuacao(ultimo.resultado, ind) : { faixa: 'sem-faixa', pontos: 0 };
          var diff = calcDiff(f.id, ind.id);
          var diffPontos = Utils.diffPontosIndicador(f.id, ind.id, ind);
          return {
            segmento: Utils.labelSegmento(ind.segmento || ''),
            segmentoKey: ind.segmento || '',
            setor: Utils.labelSetor(ind.setor || ''),
            setorKey: ind.setor || '',
            filialId: f.id,
            filial: f.nome,
            conta: f.conta || '',
            indicadorId: ind.id,
            indicador: ind.nome,
            competencia: ultimo ? Utils.formatCompetencia(ultimo.competencia) : '',
            resultadoBruto: ultimo ? ultimo.resultado : '',
            resultadoFormatado: ultimo ? fmtValor(ultimo.resultado) : '',
            resultado: ultimo ? fmtValor(ultimo.resultado) : '',
            unidade: ind.unidade || '',
            meta: ind.meta,
            faixa: calc.faixa,
            pontos: calc.pontos,
            evolucao: diff === null ? '' : diff,
            variacaoPontos: diffPontos === null ? '' : diffPontos,
            origem: 'indicadores-geral'
          };
        });
      }

      function exportarIndicadorCSV(ind) {
        var rows = snapshotIndicador(ind);
        Utils.exportCSV('indicador-' + ind.nome.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.csv', rows, [
          { key:'filial', label:'Filial' },
          { key:'conta', label:'Conta' },
          { key:'competencia', label:'Competencia' },
          { key:'resultado', label:'Resultado' },
          { key:'unidade', label:'Unidade' },
          { key:'meta', label:'Meta' },
          { key:'faixa', label:'Faixa' },
          { key:'pontos', label:'Pontos' },
          { key:'evolucao', label:'Evolucao Resultado' },
          { key:'variacaoPontos', label:'Variacao Pontos' }
        ]);
      }

      function imprimirIndicador(ind) {
        var rows = snapshotIndicador(ind);
        var win = window.open('', '_blank');
        if (!win) { UI.Toast.error('Nao foi possivel abrir a janela de impressao.'); return; }
        var html = '<html><head><title>' + E(ind.nome) + '</title><style>'
          + 'body{font-family:Arial,sans-serif;padding:24px;color:#111;}'
          + 'h1{font-size:20px;margin:0 0 6px;}p{margin:0 0 16px;color:#555;}'
          + 'table{width:100%;border-collapse:collapse;font-size:12px;}th,td{border:1px solid #ddd;padding:7px;text-align:left;}th{background:#f3f4f6;}'
          + '</style></head><body><h1>' + E(ind.nome) + '</h1><p>' + E(Utils.labelSegmento(ind.segmento)) + ' | ' + E(Utils.labelSetor(ind.setor)) + ' | Meta ' + E(ind.meta) + ' ' + E(ind.unidade || '') + '</p>'
          + '<table><thead><tr><th>Filial</th><th>Conta</th><th>Competencia</th><th>Resultado</th><th>Meta</th><th>Faixa</th><th>Pontos</th><th>Evolucao</th></tr></thead><tbody>'
          + rows.map(function (r) {
              return '<tr><td>' + E(r.filial) + '</td><td>' + E(r.conta) + '</td><td>' + E(r.competencia || '-') + '</td><td>' + E(r.resultado !== '' ? r.resultado + ' ' + r.unidade : '-') + '</td><td>' + E(fmtValor(r.meta)) + ' ' + E(r.unidade) + '</td><td>' + E(r.faixa || '-') + '</td><td>' + E(r.pontos) + '</td><td>' + E(r.evolucao !== '' ? fmtValor(r.evolucao) : '-') + '</td></tr>';
          }).join('')
          + '</tbody></table></body></html>';
        win.document.open();
        win.document.write(html);
        win.document.close();
        win.focus();
        setTimeout(function () { win.print(); }, 250);
      }

      function renderLista() {
        var inds = getIndicadoresFiltrados();
        var segPills = [
          { v: '', l: 'Todos' },
          { v: 'caminhoes', l: 'Caminhoes' },
          { v: 'onibus', l: 'Onibus' },
          { v: 'vans', l: 'Vans' }
        ].map(function (b) {
          return '<button class="pill-btn' + (filtroSeg === b.v ? ' active' : '') + '" data-seg="' + b.v + '">' + b.l + '</button>';
        }).join('');
        var setorPills = [
          { v: '', l: 'Todos' },
          { v: 'vendas', l: 'Vendas' },
          { v: 'pos-vendas', l: 'Pos-Vendas' }
        ].map(function (b) {
          return '<button class="pill-btn' + (filtroSetor === b.v ? ' active' : '') + '" data-setor="' + b.v + '">' + b.l + '</button>';
        }).join('');
        var cards = inds.length === 0
          ? UI.emptyState({ icon: 'Indicadores', title: 'Nenhum indicador', desc: 'Ajuste os filtros.' })
          : inds.map(function (ind) {
              var filiaisInd = getFiliaisDoIndicador(ind);
              var resumo = resumoIndicador(ind, filiaisInd);
              var media = resumo.media;
              var estado = estadoIndicador(ind, media);
              var faixas = ordenarFaixas(ind);
              return '<button type="button" class="ind-card indicator-item indicator-card-rich" data-id="' + ind.id + '">'
                + '<div class="indicator-item-top"><div class="indicator-badge-row">'
                + Utils.badgeSegmento(ind.segmento)
                + '<span class="badge badge-neutral">' + Utils.labelSetor(ind.setor) + '</span>'
                + '</div><span class="indicator-state ' + estado.classe + '">' + estado.label + '</span></div>'
                + '<div class="ind-card-nome">' + E(ind.nome) + '</div>'
                + '<div class="indicator-card-metrics">'
                + '<span><strong>' + (media != null ? Utils.fmt(media, 1) + ' ' + E(ind.unidade || '') : '-') + '</strong><small>Media</small></span>'
                + '<span><strong>' + (resumo.pontos != null ? Utils.fmt(resumo.pontos, 1) : '-') + '</strong><small>Pontos</small></span>'
                + '<span><strong>' + E(ind.meta) + ' ' + E(ind.unidade || '') + '</strong><small>Meta</small></span>'
                + '</div>'
                + '<div class="ind-card-meta">Peso ' + E(ind.peso) + ' | ' + faixas.length + ' faixa(s) | ' + resumo.dados + ' filial(is) com dados</div>'
                + '<div class="indicator-item-footer"><span>Evolucao media</span>' + setaHtml(resumo.diff) + '</div>'
                + '</button>';
            }).join('');
        return '<section class="indicators-list-screen">'
          + '<div class="ind-filter-panel">'
          + '<div class="ind-filter-head"><div><div class="ind-filter-title">Indicadores</div><div class="ind-filter-subtitle">Filtros</div></div><span>' + inds.length + '</span></div>'
          + '<div class="filter-group-block"><div class="filter-group-title">Busca</div><input type="search" class="filter-control" id="ind-busca" placeholder="Nome, alias, regra ou origem..." value="' + E(busca) + '"/></div>'
          + '<div class="filter-group-block"><div class="filter-group-title">Segmento</div><div class="pill-group">' + segPills + '</div></div>'
          + '<div class="filter-group-block"><div class="filter-group-title">Setor</div><div class="pill-group">' + setorPills + '</div></div>'
          + '</div><div class="indicator-list indicator-list-cards">' + cards + '</div></section>';
      }

      function renderDetalhe() {
        var ind = indSelecionado;
        var filiais = getFiliaisDoIndicador(ind);
        var media = mediaIndicador(ind, filiais);
        var estado = estadoIndicador(ind, media);
        var faixasOrd = ordenarFaixas(ind);
        var faixasHtml = faixasOrd.length === 0
          ? '<div class="text-muted text-sm faixa-empty">Nenhuma faixa configurada.</div>'
          : '<div class="faixa-ruler">' + faixasOrd.map(function (f, i) {
              var key = 'faixa-' + Math.min(i + 1, 5);
              return '<button type="button" class="faixa-ruler-item edit-ind-trigger ' + key + '">'
                + '<div class="faixa-ruler-head"><strong>F' + (i + 1) + ' | ' + E(f.label || f.faixa || 'Faixa') + '</strong><span>' + E(f.pontos) + ' pts</span></div>'
                + '<div class="faixa-ruler-value">' + textoLimiteFaixa(ind, faixasOrd, i) + '</div>'
                + '<div class="faixa-ruler-note">' + (i === faixasOrd.length - 1 ? 'Fallback abaixo do limite anterior.' : 'Limite minimo de enquadramento.') + '</div>'
                + '</button>';
            }).join('') + '</div>';
        var filiaisRows = filiais.map(function (f) {
          var ultimo = getUltimo(f.id, ind.id);
          var diff = calcDiff(f.id, ind.id);
          var diffPontos = Utils.diffPontosIndicador(f.id, ind.id, ind);
          var rowSel = filialSelecionadaId === f.id ? ' selected' : '';
          if (!ultimo) {
            return '<tr class="fil-row' + rowSel + '" data-filid="' + f.id + '"><td><div class="filial-cell"><strong>' + E(f.nome) + '</strong><span>Sem lancamento</span></div></td><td class="text-muted">-</td><td class="text-muted" style="text-align:center;">-</td><td class="text-muted">-</td><td class="text-muted text-xs" style="text-align:center;">Sem dados</td><td class="text-muted">-</td><td><button type="button" class="btn btn-secondary btn-sm btn-plan-ind" data-filid="' + f.id + '">+ Plano</button></td></tr>';
          }
          var fc = Utils.calcFaixa(ind, ultimo.resultado);
          var calcLinha = Utils.calcPontuacao(ultimo.resultado, ind);
          var nomeFaixa = calcLinha.faixa && calcLinha.faixa !== 'sem-faixa' && calcLinha.faixa !== 'nao-configurado' ? calcLinha.faixa : '-';
          var pontosLinha = calcLinha.pontos != null ? calcLinha.pontos : ultimo.pontos;
          return '<tr class="fil-row' + rowSel + '" data-filid="' + f.id + '"><td><div class="filial-cell"><strong>' + E(f.nome) + '</strong><span>' + Utils.formatCompetencia(ultimo.competencia) + '</span></div></td><td style="font-weight:750;white-space:nowrap;">' + E(fmtValor(ultimo.resultado)) + ' <span class="text-xs text-muted">' + E(ind.unidade || '') + '</span></td><td style="font-weight:750;text-align:center;">' + E(fmtValor(pontosLinha)) + '</td><td><span class="faixa-pill ' + fc + '">' + E(nomeFaixa) + '</span></td><td style="text-align:center;"><div class="indicator-evolution-cell">' + setaHtml(diff) + '<span class="text-xs text-muted">' + (diffPontos === null ? 'pts -' : (diffPontos > 0 ? '+' : '') + fmtValor(diffPontos) + ' pts') + '</span></div></td><td>' + sparkIndicador(f.id, ind.id) + '</td><td><button type="button" class="btn btn-secondary btn-sm btn-plan-ind" data-filid="' + f.id + '">+ Plano</button></td></tr>';
        }).join('');
        var onde = ind.ondeAcompanhar || '';
        var ondeHtml = isUrl(onde)
          ? '<a class="indicator-origin-link" href="' + E(onde) + '" target="_blank" rel="noopener noreferrer">' + E(onde) + '</a>'
          : E(onde || 'Sem origem cadastrada.');
        return '<section class="indicator-detail-stack">'
          + '<div class="indicator-detail-toolbar"><button class="btn btn-secondary btn-sm" id="btn-voltar-ind">Voltar</button><div class="indicator-detail-actions"><button class="btn btn-primary btn-sm" id="btn-plan-ind-geral">+ Plano do indicador</button><button class="btn btn-secondary btn-sm" id="btn-exp-ind">Excel</button><button class="btn btn-secondary btn-sm" id="btn-print-ind">PDF</button></div></div>'
          + '<article class="panel indicator-hero-panel"><div class="panel-header indicator-hero-header"><div class="indicator-hero-main"><h2 class="indicator-hero-title">' + E(ind.nome) + '</h2><div class="indicator-hero-badges">' + Utils.badgeSegmento(ind.segmento) + '<span class="badge badge-neutral">' + Utils.labelSetor(ind.setor) + '</span><span class="badge badge-neutral">' + E(ind.tipo) + '</span><span class="indicator-state ' + estado.classe + '">' + estado.label + '</span></div><div class="indicator-specs"><button type="button" class="indicator-spec edit-ind-trigger"><strong>Meta</strong><em>' + E(ind.meta) + ' ' + E(ind.unidade || '') + '</em><span>Editar</span></button><button type="button" class="indicator-spec edit-ind-trigger"><strong>Peso</strong><em>' + E(ind.peso) + '</em><span>Editar</span></button><button type="button" class="indicator-spec edit-ind-trigger"><strong>Unidade</strong><em>' + E(ind.unidade || '-') + '</em><span>Editar</span></button><button type="button" class="indicator-spec edit-ind-trigger"><strong>Periodicidade</strong><em>' + E(ind.periodicidade || 'Mensal') + '</em><span>Editar</span></button><button type="button" class="indicator-spec edit-ind-trigger"><strong>Filiais</strong><em>' + filiais.length + '</em><span>' + (media != null ? 'Media ' + Utils.fmt(media, 1) + ' ' + E(ind.unidade || '') : 'Sem dados') + '</span></button></div></div></div></article>'
          + '<section class="indicator-info-grid"><button type="button" class="indicator-info-card edit-ind-trigger"><span>Regra</span><p>' + E(ind.regra || ind.regras || 'Sem regra cadastrada.') + '</p></button><button type="button" class="indicator-info-card edit-ind-trigger"><span>Calculo</span><p>' + E(ind.calculo || 'Sem calculo cadastrado.') + '</p></button><div class="indicator-info-card indicator-origin-card"><span>Onde acompanhar</span><p>' + ondeHtml + '</p><button type="button" class="btn btn-ghost btn-sm edit-ind-trigger">Editar origem</button></div><button type="button" class="indicator-info-card edit-ind-trigger"><span>Responsavel</span><p>' + E(ind.responsavel || 'Sem responsavel cadastrado.') + '</p></button></section>'
          + '<article class="panel indicator-faixas-panel"><div class="panel-header"><div><div class="panel-title">Faixas de Resultado</div><div class="panel-subtitle">Clique em uma faixa para editar limites e pontos.</div></div></div><div class="panel-body">' + faixasHtml + '</div></article>'
          + '<article class="panel indicator-filiais-panel"><div class="panel-header"><div><div class="panel-title">Situacao por Filial</div><div class="panel-subtitle">Resultado, faixa, evolução e plano.</div></div><span class="table-section-meta">' + filiais.length + ' filial(is)</span></div><div class="table-wrap indicator-table-wrap"><table><thead><tr><th>Filial</th><th>Resultado</th><th>Pontos</th><th>Faixa</th><th>Evolucao</th><th>Historico</th><th>Plano</th></tr></thead><tbody>' + filiaisRows + '</tbody></table></div></article></section>';
      }

      function renderContexto() {
        if (indSelecionado) return '';
        return '<section class="page-context page-context-compact indicators-context"><div><div class="page-context-label">Desempenho &gt; Indicadores</div><h1 class="page-context-title">Indicadores</h1><div class="page-context-text">Meta, faixas, regra, calculo e origem.</div></div></section>';
      }

      function render() {
        container.innerHTML = '<div class="indicadores-page ' + (indSelecionado ? 'indicadores-detail-mode' : 'indicadores-list-mode') + '">' + renderContexto() + (indSelecionado ? renderDetalhe() : renderLista()) + '</div>';
        bindAll();
      }

      function bindDetalheEvents() {
        var btnVoltar = container.querySelector('#btn-voltar-ind');
        if (btnVoltar) btnVoltar.onclick = function () { indSelecionado = null; render(); };
        var btnPlanGeral = container.querySelector('#btn-plan-ind-geral');
        var btnExp = container.querySelector('#btn-exp-ind');
        var btnPrint = container.querySelector('#btn-print-ind');
        if (btnPlanGeral) btnPlanGeral.onclick = function () { abrirPlanoIndicador(indSelecionado); };
        if (btnExp) btnExp.onclick = function () { exportarIndicadorCSV(indSelecionado); };
        if (btnPrint) btnPrint.onclick = function () { imprimirIndicador(indSelecionado); };
        container.querySelectorAll('.edit-ind-trigger').forEach(function (btn) {
          btn.onclick = function () { if (indSelecionado) openFormIndicador(indSelecionado); };
        });
        container.querySelectorAll('.fil-row').forEach(function (row) {
          row.style.cursor = 'pointer';
          row.onclick = function () { Router.goto('filiais', row.dataset.filid); };
        });
        container.querySelectorAll('.btn-plan-ind').forEach(function (btn) {
          btn.onclick = function (e) {
            var filial = Store.getArray('filiais').find(function (f) { return f.id === btn.dataset.filid; });
            e.stopPropagation();
            if (!filial || !indSelecionado) return;
            Utils.openPlanoContextual({
              indicador: indSelecionado,
              filial: filial,
              filialId: filial.id,
              origem: 'indicadores',
              motivo: 'Criado pelo indicador'
            }, function () { render(); });
          };
        });
      }

      function bindAll() {
        var buscaInput = container.querySelector('#ind-busca');
        if (buscaInput) buscaInput.oninput = function () {
          busca = buscaInput.value;
          render();
          setTimeout(function () {
            var novoBusca = container.querySelector('#ind-busca');
            if (novoBusca) {
              novoBusca.focus();
              novoBusca.setSelectionRange(novoBusca.value.length, novoBusca.value.length);
            }
          }, 0);
        };
        container.querySelectorAll('[data-seg]').forEach(function (btn) {
          btn.onclick = function () { filtroSeg = btn.dataset.seg; indSelecionado = null; render(); };
        });
        container.querySelectorAll('[data-setor]').forEach(function (btn) {
          btn.onclick = function () { filtroSetor = btn.dataset.setor; indSelecionado = null; render(); };
        });
        container.querySelectorAll('.ind-card').forEach(function (card) {
          card.onclick = function () {
            var all = Store.getArray('indicadores');
            indSelecionado = all.find(function (i) { return i.id === card.dataset.id; }) || null;
            render();
          };
        });
        bindDetalheEvents();
      }

      function abrirPlanoIndicador(ind) {
        var rows = snapshotIndicador(ind);
        var tabela = rows.length === 0
          ? '<div class="empty-state" style="padding:18px;"><div class="empty-title">Sem filiais no contexto</div></div>'
          : '<div class="table-wrap" style="max-height:280px;overflow:auto;"><table><thead><tr><th>Filial</th><th>Resultado</th><th>Faixa</th><th>Pontos</th><th>Evolucao</th></tr></thead><tbody>'
            + rows.map(function (r) {
              return '<tr><td><strong>' + E(r.filial) + '</strong><div class="text-xs text-muted">' + E(r.competencia || '-') + '</div></td><td>' + E(r.resultado !== '' ? r.resultado + ' ' + r.unidade : '-') + '</td><td>' + E(r.faixa || '-') + '</td><td>' + E(fmtValor(r.pontos)) + '</td><td>' + E(r.evolucao !== '' ? fmtValor(r.evolucao) : '-') + '</td></tr>';
            }).join('')
            + '</tbody></table></div>';
        UI.Modal.open({
          title: 'Plano do Indicador',
          size: 'modal-lg',
          body: '<div style="display:flex;flex-direction:column;gap:12px;">'
            + '<div class="card card-sm"><div class="card-title">' + E(ind.nome) + '</div><div class="text-xs text-muted">' + E(Utils.labelSegmento(ind.segmento)) + ' | ' + E(Utils.labelSetor(ind.setor)) + ' | ' + rows.length + ' filial(is)</div></div>'
            + tabela
            + '<div class="form-group"><label class="form-label">O que fazer? *</label><input class="form-control" id="pig-oque" value="Analisar desempenho do indicador ' + E(ind.nome) + '"/></div>'
            + '<div class="form-group"><label class="form-label">Por que?</label><input class="form-control" id="pig-porque" value="Conferencia geral do indicador nas filiais"/></div>'
            + '<div class="form-group"><label class="form-label">Como?</label><textarea class="form-control" id="pig-como" rows="2">Validar lançamentos, origem dos dados, faixas e oportunidades por filial.</textarea></div>'
            + '<div class="grid-2"><div class="form-group"><label class="form-label">Quem?</label><input class="form-control" id="pig-quem" placeholder="Responsavel"/></div><div class="form-group"><label class="form-label">Prazo</label><input type="date" class="form-control" id="pig-prazo" value="' + Utils.today() + '"/></div></div>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="pig-close">Fechar</button><button class="btn btn-primary" id="pig-save">Salvar Plano</button>'
        });
        setTimeout(function () {
          document.getElementById('pig-close').onclick = function () { UI.Modal.close(); };
          document.getElementById('pig-save').onclick = function () {
            var oque = document.getElementById('pig-oque').value.trim();
            if (!oque) { UI.Toast.error('Campo "O que" e obrigatorio.'); return; }
            var plano = {
              id: Utils.uid(),
              filialId: '',
              segmento: ind.segmento,
              setor: ind.setor || '',
              indicadorId: ind.id,
              porque: document.getElementById('pig-porque').value,
              como: document.getElementById('pig-como').value,
              oque: oque,
              quem: document.getElementById('pig-quem').value,
              responsavel: document.getElementById('pig-quem').value,
              prazo: document.getElementById('pig-prazo').value,
              status: 'aberto',
              criadoEm: Utils.isoNow(),
              atualizadoEm: Utils.isoNow(),
              atividades: [],
              comentarios: [],
              contextoPlano: {
                indicadorId: ind.id,
                indicadorNome: ind.nome,
                metaAtual: ind.meta,
                unidade: ind.unidade || '',
                origem: 'indicadores-geral',
                agrupamento: 'indicador',
                motivo: document.getElementById('pig-porque').value,
                filiais: rows,
                itens: rows
              }
            };
            var all = Store.getArray('planos');
            all.push(plano);
            Store.setArray('planos', all);
            UI.Toast.success('Plano do indicador criado.');
            UI.Modal.close();
            Utils.abrirPlanoCriado([plano]);
          };
        }, 0);
      }

      function openFormIndicador(indicador) {
        var i = Object.assign({}, indicador);
        var faixasEdit = (i.faixas || []).slice().map(function (f) { return Object.assign({}, f); });
        var segOpts = Utils.SEGMENTOS.map(function (s) { return '<option value="' + s.value + '"' + (s.value === i.segmento ? ' selected' : '') + '>' + s.label + '</option>'; }).join('');
        var setOpts = Utils.SETORES.map(function (s) { return '<option value="' + s.value + '"' + (s.value === i.setor ? ' selected' : '') + '>' + s.label + '</option>'; }).join('');
        UI.Modal.open({
          title: 'Editar Indicador',
          size: 'modal-lg',
          body: '<div class="modal-tech-form"><div class="form-group" style="grid-column:1/-1;"><label class="form-label">Nome *</label><input class="form-control" id="ied-nome" value="' + E(i.nome || '') + '"/></div><div class="form-group"><label class="form-label">Segmento</label><select class="form-control" id="ied-seg">' + segOpts + '</select></div><div class="form-group"><label class="form-label">Setor</label><select class="form-control" id="ied-set">' + setOpts + '</select></div><div class="form-group"><label class="form-label">Tipo</label><select class="form-control" id="ied-tipo"><option value="real"' + (i.tipo === 'real' ? ' selected' : '') + '>Real</option><option value="pre-requisito"' + (i.tipo === 'pre-requisito' ? ' selected' : '') + '>Pre-Requisito</option><option value="mgp"' + (i.tipo === 'mgp' ? ' selected' : '') + '>MGP</option><option value="auxiliar"' + (i.tipo === 'auxiliar' ? ' selected' : '') + '>Auxiliar</option></select></div><div class="form-group"><label class="form-label">Meta</label><input type="number" class="form-control" id="ied-meta" step="0.01" value="' + (i.meta != null ? i.meta : 0) + '"/></div><div class="form-group"><label class="form-label">Unidade</label><input class="form-control" id="ied-und" value="' + E(i.unidade || '') + '" placeholder="pts, %, R$..."/></div><div class="form-group"><label class="form-label">Percentual?</label><select class="form-control" id="ied-percent"><option value="true"' + ((i.percentual === true || (i.percentual !== false && i.unidade === '%')) ? ' selected' : '') + '>Sim - interpretar como %</option><option value="false"' + ((i.percentual === false || (i.percentual !== true && i.unidade !== '%')) ? ' selected' : '') + '>Nao - numero simples</option></select><div class="text-xs text-muted" style="margin-top:4px;">Use Sim para importar 0,97 como 97%.</div></div><div class="form-group"><label class="form-label">Peso</label><input type="number" class="form-control" id="ied-peso" step="0.1" value="' + (i.peso != null ? i.peso : 1) + '"/></div><div class="form-group"><label class="form-label">Status</label><select class="form-control" id="ied-ativo"><option value="true"' + (i.ativo !== false ? ' selected' : '') + '>Ativo</option><option value="false"' + (i.ativo === false ? ' selected' : '') + '>Inativo</option></select></div><div class="form-group" style="grid-column:1/-1;"><label class="form-label">Aliases (separados por virgula)</label><input class="form-control" id="ied-ali" value="' + E((i.aliases || []).join(', ')) + '"/></div><div class="form-group"><label class="form-label">Responsavel</label><input class="form-control" id="ied-resp" value="' + E(i.responsavel || '') + '"/></div><div class="form-group"><label class="form-label">Periodicidade</label><select class="form-control" id="ied-period"><option value="mensal"' + (i.periodicidade === 'mensal' ? ' selected' : '') + '>Mensal</option><option value="bimestral"' + (i.periodicidade === 'bimestral' ? ' selected' : '') + '>Bimestral</option><option value="trimestral"' + (i.periodicidade === 'trimestral' ? ' selected' : '') + '>Trimestral</option><option value="semestral"' + (i.periodicidade === 'semestral' ? ' selected' : '') + '>Semestral</option><option value="anual"' + (i.periodicidade === 'anual' ? ' selected' : '') + '>Anual</option></select></div><div class="form-group" style="grid-column:1/-1;"><label class="form-label">Regra</label><textarea class="form-control" id="ied-regra" rows="2">' + E(i.regra || i.regras || '') + '</textarea></div><div class="form-group" style="grid-column:1/-1;"><label class="form-label">Calculo</label><textarea class="form-control" id="ied-calculo" rows="2">' + E(i.calculo || '') + '</textarea></div><div class="form-group" style="grid-column:1/-1;"><label class="form-label">Onde Acompanhar</label><textarea class="form-control" id="ied-onde" rows="2">' + E(i.ondeAcompanhar || '') + '</textarea></div><div class="form-group" style="grid-column:1/-1;"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;"><label class="form-label" style="margin:0;">Faixas de Resultado <span class="text-muted text-xs">(max. 5)</span></label><button type="button" class="btn btn-ghost btn-sm" id="ied-add-faixa">+ Faixa</button></div><div id="ied-faixas-wrap"></div></div></div>',
          footer: '<button class="btn btn-secondary" id="ied-cancel">Fechar</button><button class="btn btn-primary" id="ied-save">Salvar</button>'
        });
        function colFaixasDoDOM() {
          return faixasEdit.map(function (f, idx) {
            var lbl = (document.getElementById('ied-f-lbl-' + idx) || {}).value || '';
            var minEl = document.getElementById('ied-f-min-' + idx);
            var minVal = (minEl && minEl.value !== '') ? Number(minEl.value) : null;
            var pts = Number((document.getElementById('ied-f-pts-' + idx) || { value: 0 }).value || 0);
            return { faixa: f.faixa || ('faixa-' + (idx + 1)), label: lbl, minimo: minVal, pontos: pts };
          });
        }
        function syncAddBtn() {
          var btn = document.getElementById('ied-add-faixa');
          if (!btn) return;
          btn.disabled = faixasEdit.length >= 5;
          btn.style.opacity = btn.disabled ? '0.35' : '';
        }
        function renderFaixas() {
          var wrap = document.getElementById('ied-faixas-wrap');
          if (!wrap) return;
          if (faixasEdit.length === 0) { wrap.innerHTML = '<div class="text-xs text-muted" style="padding:6px 0;">Nenhuma faixa configurada.</div>'; syncAddBtn(); return; }
          wrap.innerHTML = '<table style="width:100%;font-size:0.82rem;border-collapse:collapse;"><thead><tr style="font-size:0.73rem;color:var(--text-muted);border-bottom:1px solid var(--border);"><th style="padding:4px 6px;text-align:left;">Rotulo</th><th style="padding:4px 6px;width:24%;text-align:left;">Indice (>=)</th><th style="padding:4px 6px;width:24%;text-align:left;">Pontuacao</th><th style="width:36px;"></th></tr></thead><tbody>' + faixasEdit.map(function (f, idx) { return '<tr><td style="padding:3px 4px;"><input class="form-control" style="padding:4px 8px;font-size:0.82rem;" id="ied-f-lbl-' + idx + '" value="' + E(f.label || f.faixa || '') + '" placeholder="Ex: Meta"/></td><td style="padding:3px 4px;"><input type="number" step="0.01" class="form-control" style="padding:4px 8px;font-size:0.82rem;" id="ied-f-min-' + idx + '" value="' + (f.minimo != null ? f.minimo : '') + '" placeholder="-"/></td><td style="padding:3px 4px;"><input type="number" step="0.5" min="0" class="form-control" style="padding:4px 8px;font-size:0.82rem;" id="ied-f-pts-' + idx + '" value="' + (f.pontos || 0) + '"/></td><td style="padding:3px 4px;text-align:center;"><button type="button" class="btn btn-ghost btn-sm text-danger ied-del-faixa" data-fidx="' + idx + '">Excluir</button></td></tr>'; }).join('') + '</tbody></table>';
          wrap.querySelectorAll('.ied-del-faixa').forEach(function (btn) { btn.onclick = function () { faixasEdit = colFaixasDoDOM(); faixasEdit.splice(Number(btn.dataset.fidx), 1); renderFaixas(); }; });
          syncAddBtn();
        }
        renderFaixas();
        document.getElementById('ied-add-faixa').onclick = function () { if (faixasEdit.length >= 5) return; faixasEdit = colFaixasDoDOM(); faixasEdit.push({ faixa: 'faixa-' + (faixasEdit.length + 1), label: '', minimo: null, pontos: 0 }); renderFaixas(); };
        document.getElementById('ied-cancel').onclick = function () { UI.Modal.close(); };
        document.getElementById('ied-save').onclick = function () {
          var nome = document.getElementById('ied-nome').value.trim();
          if (!nome) { UI.Toast.error('Nome e obrigatorio.'); return; }
          var percentual = document.getElementById('ied-percent').value === 'true';
          var unidade = document.getElementById('ied-und').value;
          if (percentual && !unidade) unidade = '%';
          var novo = Object.assign({}, i, { nome: nome, segmento: document.getElementById('ied-seg').value, setor: document.getElementById('ied-set').value, tipo: document.getElementById('ied-tipo').value, meta: Number(document.getElementById('ied-meta').value), unidade: unidade, percentual: percentual, peso: Number(document.getElementById('ied-peso').value), ativo: document.getElementById('ied-ativo').value === 'true', aliases: document.getElementById('ied-ali').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean), responsavel: document.getElementById('ied-resp').value, periodicidade: document.getElementById('ied-period').value, regra: document.getElementById('ied-regra').value, calculo: document.getElementById('ied-calculo').value, ondeAcompanhar: document.getElementById('ied-onde').value, faixas: colFaixasDoDOM() });
          var all = Store.getArray('indicadores');
          var idx = all.findIndex(function (x) { return x.id === i.id; });
          if (idx >= 0) all[idx] = novo;
          Store.setArray('indicadores', all);
          indSelecionado = novo;
          i = novo;
          UI.Toast.success('Indicador atualizado.');
          render();
        };
      }

      render();
    }
  };
})();
