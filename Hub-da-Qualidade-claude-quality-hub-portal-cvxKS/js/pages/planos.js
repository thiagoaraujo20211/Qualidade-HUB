// =====================================================
// PLANOS DE AÃ‡ÃƒO â€” CÃ­rculo Dourado + Kanban + VÃ­nculos
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['planos'] = {
    render: function (container) {
      var visao = 'lista'; // 'lista' | 'kanban'
      var filtroFilial = '', filtroStatus = '', filtroSegmento = '', filtroSetor = '', filtroOrigem = '', busca = '';
      var E = Utils.esc;

      var STATUS_SEQ = ['aberto', 'em-andamento', 'aguardando', 'concluido'];

      function prazoTag(prazo, status) {
        if (!prazo || status === 'concluido') return prazo ? prazo : 'â€”';
        var hoje = Utils.today();
        if (prazo < hoje) return prazo + ' <span class="badge badge-danger" style="font-size:0.7rem;">Vencido</span>';
        var diff = (new Date(prazo) - new Date(hoje)) / 86400000;
        var diasAlerta = ((Store.getConfig().parametros || {}).diasParaAlertaVencimento) || 7;
        if (diff <= diasAlerta) return prazo + ' <span class="badge badge-warning" style="font-size:0.7rem;">AtenÃ§Ã£o</span>';
        return prazo;
      }

      function getPlanosFiltrados() {
        var planos = Store.getArray('planos');
        if (filtroFilial) planos = planos.filter(function (p) { return p.filialId === filtroFilial; });
        if (filtroStatus) planos = planos.filter(function (p) { return p.status === filtroStatus; });
        if (filtroSegmento) planos = planos.filter(function (p) {
          return p.segmento === filtroSegmento || normalizarItensPlano(p).some(function (i) { return i.segmentoKey === filtroSegmento; });
        });
        if (filtroSetor) planos = planos.filter(function (p) {
          return p.setor === filtroSetor || normalizarItensPlano(p).some(function (i) { return i.setorKey === filtroSetor; });
        });
        if (filtroOrigem) planos = planos.filter(function (p) { return origemPlano(p).value === filtroOrigem; });
        if (busca) {
          var b = busca.toLowerCase();
          planos = planos.filter(function (p) {
            var itensTexto = normalizarItensPlano(p).map(function (i) {
              return [i.filial, i.conta, i.indicador, i.resultadoFormatado || i.resultado, i.faixa, i.pontos].join(' ');
            }).join(' ').toLowerCase();
            return (p.oque || '').toLowerCase().indexOf(b) >= 0
              || (p.porque || '').toLowerCase().indexOf(b) >= 0
              || (p.responsavel || '').toLowerCase().indexOf(b) >= 0
              || (p.macroPlanoTitulo || '').toLowerCase().indexOf(b) >= 0
              || ((p.contextoPlano || {}).indicadorNome || '').toLowerCase().indexOf(b) >= 0
              || itensTexto.indexOf(b) >= 0;
          });
        }
        return planos.sort(function (a, b) { return (b.criadoEm || '') > (a.criadoEm || '') ? 1 : -1; });
      }

      function formatValorPlano(valor, unidade) {
        var n = parseFloat(valor);
        if (isNaN(n)) return 'â€”';
        var texto = String(Math.round(n * 100) / 100).replace('.', ',');
        return texto + (unidade ? ' ' + unidade : '');
      }

      function formatNumeroCurto(valor) {
        var n = parseFloat(valor);
        if (isNaN(n)) return 'â€”';
        return Utils.fmt(n, 2).replace(/,0+$/, '').replace(/,([0-9]*?)0+$/, ',$1');
      }

      function labelSetorSeguro(v) {
        if (!v) return '';
        return Utils.labelSetor(v);
      }

      function normalizarItensPlano(p) {
        var c = p.contextoPlano || {};
        var itens = [];
        if (c.itens && c.itens.length) itens = c.itens;
        else if (c.filiais && c.filiais.length) itens = c.filiais;
        else if (c.indicadorId || c.resultadoAtual !== undefined || p.indicadorId) {
          var fil = Store.getArray('filiais').find(function (f) { return f.id === (c.filialId || p.filialId); }) || {};
          itens = [{
            segmento: Utils.labelSegmento(p.segmento || ''),
            segmentoKey: p.segmento || '',
            setor: labelSetorSeguro(p.setor || ''),
            setorKey: p.setor || '',
            filialId: c.filialId || p.filialId || '',
            filial: c.filialNome || fil.nome || '',
            conta: fil.conta || '',
            indicadorId: c.indicadorId || p.indicadorId || '',
            indicador: c.indicadorNome || '',
            competencia: c.competencia || '',
            resultado: c.resultadoAtual,
            resultadoFormatado: formatNumeroCurto(c.resultadoAtual),
            unidade: c.unidade || '',
            meta: c.metaAtual,
            faixa: c.faixaAtual || '',
            pontos: c.pontosAtual,
            evolucao: c.evolucao || '',
            variacaoPontos: c.variacaoPontos || '',
            origem: c.origem || '',
            casa: c.casa || '',
            ranking: c.ranking || '',
            semanal: c.semanal || null,
            acumulado: c.acumulado || null,
            acompanhamento: c.acompanhamentoNome || c.acompanhamento || ''
          }];
        }
        return itens.map(function (i) {
          return {
            segmento: i.segmento || Utils.labelSegmento(i.segmentoKey || p.segmento || ''),
            segmentoKey: i.segmentoKey || p.segmento || '',
            setor: i.setor || labelSetorSeguro(i.setorKey || p.setor || ''),
            setorKey: i.setorKey || p.setor || '',
            filialId: i.filialId || '',
            filial: i.filial || i.nome || '',
            conta: i.conta || '',
            indicadorId: i.indicadorId || '',
            indicador: i.indicador || i.indicadorNome || '',
            competencia: i.competencia || '',
            resultado: i.resultado,
            resultadoFormatado: i.resultadoFormatado || (i.resultado !== '' && i.resultado != null ? formatNumeroCurto(i.resultado) : ''),
            unidade: i.unidade || '',
            meta: i.meta,
            faixa: i.faixa || i.faixaAtual || '',
            pontos: i.pontos,
            evolucao: i.evolucao,
            variacaoPontos: i.variacaoPontos,
            origem: i.origem || (p.contextoPlano || {}).origem || '',
            casa: i.casa || '',
            ranking: i.ranking,
            semanal: i.semanal || null,
            acumulado: i.acumulado || null,
            acompanhamento: i.acompanhamento || ''
          };
        });
      }

      function origemPlano(p) {
        var c = p.contextoPlano || {};
        var o = c.origem || '';
        if (o.indexOf('matriz') >= 0) return { value: 'matriz', label: 'Matriz' };
        if (o.indexOf('indicadores') >= 0) return { value: 'indicadores', label: 'Indicadores' };
        if (o.indexOf('filiais') >= 0) return { value: 'filiais', label: 'Filiais' };
        if (o.indexOf('monitoramento-semanal') >= 0) return { value: 'monitoramento-semanal', label: 'Acompanhamentos' };
        if (p.macroPlanoId) return { value: 'macro', label: 'Macroplano' };
        return { value: 'manual', label: 'Manual' };
      }

      function tipoPlano(p) {
        var c = p.contextoPlano || {};
        var itens = normalizarItensPlano(p);
        if (c.agrupamento === 'consolidado') return 'Massa consolidada';
        if (c.agrupamento === 'indicador' || (!p.filialId && (c.indicadorId || p.indicadorId))) return 'Indicador inteiro';
        if (c.agrupamento === 'filial' || (p.filialId && !p.indicadorId && itens.length > 1)) return 'Plano por filial';
        if ((c.origem || '').indexOf('monitoramento-semanal') >= 0 && itens.length === 1) return 'Acompanhamento filial';
        if (p.filialId && (p.indicadorId || c.indicadorId)) return 'Filial + indicador';
        if (p.macroPlanoId) return 'Macroplano';
        return 'Manual';
      }

      function textoResumoPlano(p, filiais) {
        var itens = normalizarItensPlano(p);
        var origem = origemPlano(p);
        var fil = filiais.find(function (f) { return f.id === p.filialId; });
        if (itens.length > 1) return itens.length + ' item(ns) no recorte - ' + origem.label;
        if (itens.length === 1) {
          return (itens[0].filial || (fil ? fil.nome : '')) + (itens[0].indicador ? ' - ' + itens[0].indicador : '');
        }
        return (fil ? fil.nome + ' - ' : '') + origem.label;
      }

      function kpisPlanos(planos) {
        var hoje = Utils.today();
        return {
          abertos: planos.filter(function (p) { return p.status !== 'concluido'; }).length,
          vencidos: planos.filter(function (p) { return p.status !== 'concluido' && p.prazo && p.prazo < hoje; }).length,
          andamento: planos.filter(function (p) { return p.status === 'em-andamento'; }).length,
          concluidos: planos.filter(function (p) { return p.status === 'concluido'; }).length
        };
      }

      function getUltimoPlano(filialId, indicadorId) {
        var hist = Utils.historicoIndicador(filialId, indicadorId);
        if (hist.length > 0) return hist[hist.length - 1];
        var lancs = Store.getArray('lancamentos')
          .filter(function (l) { return l.filialId === filialId && l.indicadorId === indicadorId; })
          .sort(function (a, b) { return a.competencia > b.competencia ? -1 : 1; });
        return lancs.length > 0 ? lancs[0] : null;
      }

      function getProximaFaixa(ind, resultado) {
        var atual = Utils.calcPontuacao(resultado, ind);
        var pontosAtual = atual && atual.pontos != null ? parseFloat(atual.pontos) : 0;
        var faixas = (ind.faixas || []).filter(function (f) {
          return f && f.minimo != null && f.minimo !== '' && f.pontos != null;
        }).sort(function (a, b) {
          return parseFloat(a.pontos) - parseFloat(b.pontos);
        });
        var i;
        for (i = 0; i < faixas.length; i++) {
          if (parseFloat(faixas[i].pontos) > pontosAtual) return faixas[i];
        }
        return null;
      }

      function buildContextoPlano(c, motivo) {
        var calc = Utils.calcPontuacao(c.ultimo.resultado, c.ind);
        var proxima = getProximaFaixa(c.ind, c.ultimo.resultado);
        return {
          indicadorId: c.ind.id,
          indicadorNome: c.ind.nome,
          resultadoAtual: c.ultimo.resultado,
          metaAtual: c.ind.meta,
          unidade: c.ind.unidade || '',
          faixaAtual: calc.faixa || '',
          pontosAtual: calc.pontos || 0,
          proximaFaixa: proxima ? (proxima.nome || proxima.label || '') : '',
          proximoResultado: proxima ? proxima.minimo : '',
          pontosAlvo: proxima ? proxima.pontos : (calc.pontos || 0),
          motivo: motivo || ''
        };
      }

      function contextoPlanoHtml(p) {
        var c = p.contextoPlano;
        if (!c) return '';
        var itens = normalizarItensPlano(p);
        if (itens.length > 1) {
          return '<div class="plan-context-chips">'
            + '<span class="badge badge-neutral">' + E(tipoPlano(p)) + '</span>'
            + '<span class="badge badge-neutral">' + itens.length + ' item(ns)</span>'
            + (c.indicadorNome ? '<span class="badge badge-neutral">' + E(c.indicadorNome) + '</span>' : '')
            + (c.filialNome ? '<span class="badge badge-neutral">' + E(c.filialNome) + '</span>' : '')
            + '</div>';
        }
        return '<div style="margin-top:5px;display:flex;gap:5px;flex-wrap:wrap;font-size:0.72rem;">'
          + '<span class="badge badge-neutral">' + E(c.indicadorNome || 'Indicador') + '</span>'
          + '<span class="badge badge-neutral">Atual: ' + E(formatValorPlano(c.resultadoAtual, c.unidade)) + '</span>'
          + '<span class="badge badge-neutral">Pts: ' + E(c.pontosAtual) + ' â†’ ' + E(c.pontosAlvo) + '</span>'
          + (c.proximoResultado !== '' ? '<span class="badge badge-neutral">Alvo: ' + E(formatValorPlano(c.proximoResultado, c.unidade)) + '</span>' : '')
          + '</div>';
      }

      function exportarCSVPlano(planos) {
        var rows = planos.map(function (p) {
          var c = p.contextoPlano || {};
          return Object.assign({}, p, {
            indicadorId: c.indicadorId || p.indicadorId || '',
            indicadorNome: c.indicadorNome || '',
            resultadoAtual: c.resultadoAtual,
            metaAtual: c.metaAtual,
            faixaAtual: c.faixaAtual || '',
            proximaFaixa: c.proximaFaixa || '',
            proximoResultado: c.proximoResultado,
            pontosAtual: c.pontosAtual,
            pontosAlvo: c.pontosAlvo
          });
        });
        Utils.exportCSV('planos_estruturado.csv', rows, [
          { key: 'macroPlanoId', label: 'Macroplano ID' },
          { key: 'macroPlanoTitulo', label: 'Macroplano' },
          { key: 'filialId', label: 'Filial' },
          { key: 'segmento', label: 'Segmento' },
          { key: 'setor', label: 'Setor' },
          { key: 'indicadorId', label: 'Indicador ID' },
          { key: 'indicadorNome', label: 'Indicador' },
          { key: 'resultadoAtual', label: 'Resultado atual' },
          { key: 'metaAtual', label: 'Meta atual' },
          { key: 'faixaAtual', label: 'Faixa atual' },
          { key: 'proximaFaixa', label: 'Proxima faixa' },
          { key: 'proximoResultado', label: 'Proximo resultado esperado' },
          { key: 'pontosAtual', label: 'Pontuacao atual' },
          { key: 'pontosAlvo', label: 'Pontuacao alvo' },
          { key: 'porque', label: 'Por que' },
          { key: 'como', label: 'Como' },
          { key: 'oque', label: 'O que' },
          { key: 'responsavel', label: 'Responsavel' },
          { key: 'prazo', label: 'Prazo' },
          { key: 'status', label: 'Status' }
        ]);
      }

      function exportarPDFPlano(planos, filiais) {
        var win = window.open('', '_blank');
        if (!win) { UI.Toast.error('NÃ£o foi possÃ­vel abrir a janela de impressÃ£o.'); return; }
        var html = '<html><head><title>Planos de AÃ§Ã£o</title><style>'
          + 'body{font-family:Arial,sans-serif;padding:24px;color:#111;}'
          + 'h1{font-size:20px;margin:0 0 16px;}'
          + '.plano{border:1px solid #ddd;border-radius:8px;padding:14px;margin-bottom:12px;break-inside:avoid;}'
          + '.meta{font-size:12px;color:#555;margin-bottom:8px;}'
          + '.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;font-size:12px;margin:8px 0;}'
          + '.cell{background:#f4f4f4;padding:7px;border-radius:6px;}'
          + 'p{font-size:13px;line-height:1.4;margin:6px 0;}'
          + '</style></head><body><h1>Planos de AÃ§Ã£o</h1>';
        planos.forEach(function (p) {
          var fil = filiais.find(function (f) { return f.id === p.filialId; });
          var c = p.contextoPlano || {};
          html += '<div class="plano">'
            + '<div class="meta">' + E(p.macroPlanoTitulo || 'Plano avulso') + ' | ' + E(fil ? fil.nome : p.filialId || '') + ' | ' + E(p.status || '') + '</div>'
            + '<h2 style="font-size:16px;margin:0 0 8px;">' + E(p.oque || 'Plano') + '</h2>'
            + '<div class="grid">'
            + '<div class="cell"><strong>Indicador</strong><br>' + E(c.indicadorNome || 'â€”') + '</div>'
            + '<div class="cell"><strong>Atual</strong><br>' + E(formatValorPlano(c.resultadoAtual, c.unidade)) + '</div>'
            + '<div class="cell"><strong>Alvo</strong><br>' + E(formatValorPlano(c.proximoResultado, c.unidade)) + '</div>'
            + '<div class="cell"><strong>Pontos</strong><br>' + E(c.pontosAtual || 0) + ' â†’ ' + E(c.pontosAlvo || 0) + '</div>'
            + '<div class="cell"><strong>Prazo</strong><br>' + E(p.prazo || 'â€”') + '</div>'
            + '<div class="cell"><strong>ResponsÃ¡vel</strong><br>' + E(p.responsavel || 'â€”') + '</div>'
            + '</div>'
            + '<p><strong>Por quÃª:</strong> ' + E(p.porque || 'â€”') + '</p>'
            + '<p><strong>Como:</strong> ' + E(p.como || 'â€”') + '</p>'
            + '</div>';
        });
        html += '</body></html>';
        win.document.open();
        win.document.write(html);
        win.document.close();
        win.focus();
        setTimeout(function () { win.print(); }, 250);
      }

      function draw() {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var todosPlanos = Store.getArray('planos');
        var planos  = getPlanosFiltrados();
        var kpi = kpisPlanos(todosPlanos);

        var fOpts = filiais.map(function (f) {
          return '<option value="' + f.id + '"' + (f.id === filtroFilial ? ' selected' : '') + '>' + E(f.nome) + '</option>';
        }).join('');
        var sOpts = Utils.STATUS_PLANO.map(function (s) {
          return '<option value="' + s.value + '"' + (s.value === filtroStatus ? ' selected' : '') + '>' + s.label + '</option>';
        }).join('');
        var segOpts = Utils.SEGMENTOS.map(function (s) {
          return '<option value="' + s.value + '"' + (s.value === filtroSegmento ? ' selected' : '') + '>' + s.label + '</option>';
        }).join('');
        var setorOpts = Utils.SETORES.map(function (s) {
          return '<option value="' + s.value + '"' + (s.value === filtroSetor ? ' selected' : '') + '>' + s.label + '</option>';
        }).join('');
        var origemOpts = [
          { value: 'matriz', label: 'Matriz' },
          { value: 'indicadores', label: 'Indicadores' },
          { value: 'filiais', label: 'Filiais' },
          { value: 'monitoramento-semanal', label: 'Acompanhamentos' },
          { value: 'macro', label: 'Macroplano' },
          { value: 'manual', label: 'Manual' }
        ].map(function (o) {
          return '<option value="' + o.value + '"' + (o.value === filtroOrigem ? ' selected' : '') + '>' + o.label + '</option>';
        }).join('');

        container.innerHTML = '<div style="display:flex;flex-direction:column;gap:14px;">'
          + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">'
          + '<span class="text-muted text-sm">' + planos.length + ' plano(s)</span>'
          + '<div style="display:flex;gap:8px;align-items:center;">'
          + '<div style="border:1px solid var(--border);border-radius:6px;overflow:hidden;display:inline-flex;">'
          + '<button class="btn btn-sm' + (visao === 'lista' ? ' btn-primary' : ' btn-ghost') + '" id="btn-visao-lista" style="border-radius:0;">â‰¡ Lista</button>'
          + '<button class="btn btn-sm' + (visao === 'kanban' ? ' btn-primary' : ' btn-ghost') + '" id="btn-visao-kanban" style="border-radius:0;">â–¦ Kanban</button>'
          + '</div>'
          + '<button class="btn btn-secondary btn-sm" id="btn-exp">â¬‡ CSV Estruturado</button>'
          + '<button class="btn btn-secondary btn-sm" id="btn-exp-pdf">PDF</button>'
          + '<button class="btn btn-secondary btn-sm" id="btn-gerar-ruins" title="Escanear todos os indicadores e gerar planos para os ruins ou suspeitos">ðŸ”´ Gerar Planos</button>'
          + '<button class="btn btn-primary" id="btn-novo-plano">+ Novo Plano</button>'
          + '</div></div>'
          + '<section class="planos-kpis">'
          + '<div class="plan-kpi"><span>Abertos</span><strong>' + kpi.abertos + '</strong></div>'
          + '<div class="plan-kpi danger"><span>Vencidos</span><strong>' + kpi.vencidos + '</strong></div>'
          + '<div class="plan-kpi info"><span>Em andamento</span><strong>' + kpi.andamento + '</strong></div>'
          + '<div class="plan-kpi success"><span>ConcluÃ­dos</span><strong>' + kpi.concluidos + '</strong></div>'
          + '</section>'
          + '<div class="filter-bar planos-filter-bar">'
          + '<div class="filter-field" style="flex:1;min-width:180px;"><label class="filter-label">Busca</label>'
          + '<input type="search" class="filter-control" id="f-busca" value="' + E(busca) + '" placeholder="Por quÃª, O quÃª, ResponsÃ¡velâ€¦"/></div>'
          + '<div class="filter-field"><label class="filter-label">Filial</label>'
          + '<select class="filter-control" id="f-filial"><option value="">Todas</option>' + fOpts + '</select></div>'
          + '<div class="filter-field"><label class="filter-label">Status</label>'
          + '<select class="filter-control" id="f-status"><option value="">Todos</option>' + sOpts + '</select></div>'
          + '<div class="filter-field"><label class="filter-label">Segmento</label>'
          + '<select class="filter-control" id="f-segmento"><option value="">Todos</option>' + segOpts + '</select></div>'
          + '<div class="filter-field"><label class="filter-label">Setor</label>'
          + '<select class="filter-control" id="f-setor"><option value="">Todos</option>' + setorOpts + '</select></div>'
          + '<div class="filter-field"><label class="filter-label">Origem</label>'
          + '<select class="filter-control" id="f-origem"><option value="">Todas</option>' + origemOpts + '</select></div>'
          + '</div>'
          + (visao === 'kanban' ? renderKanban(planos, filiais) : renderLista(planos, filiais))
          + '</div>';

        container.querySelector('#f-busca').oninput   = function () { busca        = this.value; draw(); };
        container.querySelector('#f-filial').onchange = function () { filtroFilial = this.value; draw(); };
        container.querySelector('#f-status').onchange = function () { filtroStatus = this.value; draw(); };
        container.querySelector('#f-segmento').onchange = function () { filtroSegmento = this.value; draw(); };
        container.querySelector('#f-setor').onchange = function () { filtroSetor = this.value; draw(); };
        container.querySelector('#f-origem').onchange = function () { filtroOrigem = this.value; draw(); };
        container.querySelector('#btn-visao-lista').onclick  = function () { visao = 'lista';  draw(); };
        container.querySelector('#btn-visao-kanban').onclick = function () { visao = 'kanban'; draw(); };
        container.querySelector('#btn-novo-plano').onclick = function () { openForm(null, filiais, draw); };
        container.querySelector('#btn-gerar-ruins').onclick = function () { gerarPlanosRuinsContextual(draw); };
        container.querySelector('#btn-exp').onclick  = function () { exportarCSVPlano(getPlanosFiltrados()); };
        container.querySelector('#btn-exp-pdf').onclick = function () { exportarPDFPlano(getPlanosFiltrados(), filiais); };

        container.querySelectorAll('.btn-view').forEach(function (btn) {
          btn.onclick = function () {
            var p = Store.getArray('planos').find(function (x) { return x.id === btn.dataset.id; });
            if (p) viewPlanoOperacional(p, filiais, draw);
          };
        });
        container.querySelectorAll('.btn-edit').forEach(function (btn) {
          btn.onclick = function () {
            var p = Store.getArray('planos').find(function (x) { return x.id === btn.dataset.id; });
            if (p) openForm(p, filiais, draw);
          };
        });
        container.querySelectorAll('.btn-del').forEach(function (btn) {
          btn.onclick = function () {
            UI.confirm('Excluir este plano?').then(function (ok) {
              if (!ok) return;
              var cid = btn.dataset.id;
              Store.setArray('planos', Store.getArray('planos').filter(function (x) { return x.id !== cid; }));
              Store.setArray('planoVinculos', Store.getArray('planoVinculos').filter(function (x) { return x.planoId !== cid; }));
              UI.Toast.success('Plano excluÃ­do.'); draw();
            });
          };
        });

        container.querySelectorAll('.btn-kanban-next').forEach(function (btn) {
          btn.onclick = function (e) {
            e.stopPropagation();
            var all = Store.getArray('planos');
            var idx = all.findIndex(function (x) { return x.id === btn.dataset.id; });
            if (idx === -1) return;
            var si = STATUS_SEQ.indexOf(all[idx].status);
            if (si < STATUS_SEQ.length - 1) {
              all[idx].status = STATUS_SEQ[si + 1];
              all[idx].atualizadoEm = Utils.isoNow();
              Store.setArray('planos', all); draw();
            }
          };
        });
        container.querySelectorAll('.btn-kanban-edit').forEach(function (btn) {
          btn.onclick = function (e) {
            e.stopPropagation();
            var p = Store.getArray('planos').find(function (x) { return x.id === btn.dataset.id; });
            if (p) openForm(p, filiais, draw);
          };
        });
        container.querySelectorAll('.kanban-card').forEach(function (card) {
          card.onclick = function (e) {
            if (e.target.closest('button')) return;
            var p = Store.getArray('planos').find(function (x) { return x.id === card.dataset.id; });
            if (p) viewPlanoOperacional(p, filiais, draw);
          };
        });

        var cfg = Store.getConfig();
        if (cfg.planoAbrirId) {
          var abrir = Store.getArray('planos').find(function (x) { return x.id === cfg.planoAbrirId; });
          cfg.planoAbrirId = '';
          Store.setConfig(cfg);
          if (abrir) setTimeout(function () { viewPlanoOperacional(abrir, filiais, draw); }, 0);
        }
      }

      function renderLista(planos, filiais) {
        if (!planos.length) return '<div class="card">' + UI.emptyState({ icon: 'ðŸ“', title: 'Nenhum plano encontrado', desc: 'Crie ou ajuste os filtros.' }) + '</div>';
        return '<div class="table-wrap"><table><thead><tr>'
          + '<th>Filial</th><th>Por quÃª</th><th>O quÃª</th><th>ResponsÃ¡vel</th><th>Prazo</th><th>Status</th><th></th>'
          + '</tr></thead><tbody>'
          + planos.map(function (p) {
              var fil = filiais.find(function (f) { return f.id === p.filialId; });
              return '<tr>'
                + '<td style="white-space:nowrap;font-size:0.83rem;">' + E(fil ? fil.nome : 'â€”') + '</td>'
                + '<td style="max-width:180px;"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:0.83rem;" title="' + E(p.porque || '') + '">' + E(p.porque || 'â€”') + '</div></td>'
                + '<td style="max-width:240px;"><div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + E(p.oque || '') + '"><strong style="font-size:0.85rem;">' + E(p.oque || 'â€”') + '</strong></div>'
                + (p.macroPlanoTitulo ? '<div class="text-xs text-muted" style="margin-top:3px;">Macroplano: ' + E(p.macroPlanoTitulo) + '</div>' : '')
                + contextoPlanoHtml(p) + '</td>'
                + '<td style="font-size:0.83rem;">' + E(p.responsavel || 'â€”') + '</td>'
                + '<td style="white-space:nowrap;font-size:0.83rem;">' + prazoTag(p.prazo, p.status) + '</td>'
                + '<td>' + Utils.badgeStatus(p.status) + '</td>'
                + '<td><div style="display:flex;gap:4px;">'
                + '<button class="btn btn-ghost btn-sm btn-view" data-id="' + p.id + '" title="Ver">ðŸ‘</button>'
                + '<button class="btn btn-ghost btn-sm btn-edit" data-id="' + p.id + '" title="Editar">âœ</button>'
                + '<button class="btn btn-ghost btn-sm btn-del text-danger" data-id="' + p.id + '" title="Excluir">ðŸ—‘</button>'
                + '</div></td></tr>';
            }).join('')
          + '</tbody></table></div>';
      }

      function renderKanban(planos, filiais) {
        var cols = [
          { status: 'aberto',       label: 'Aberto',       color: 'var(--warning)' },
          { status: 'em-andamento', label: 'Em Andamento', color: 'var(--primary)' },
          { status: 'aguardando',   label: 'Aguardando',   color: 'var(--text-muted)' },
          { status: 'concluido',    label: 'ConcluÃ­do',    color: 'var(--success)' }
        ];
        var html = '<div class="kanban-board">';
        cols.forEach(function (col) {
          var cards = planos.filter(function (p) { return p.status === col.status; });
          html += '<div class="kanban-col">'
            + '<div class="kanban-col-header" style="border-top:3px solid ' + col.color + ';">'
            + '<span>' + col.label + '</span>'
            + '<span class="badge badge-neutral" style="font-size:0.72rem;">' + cards.length + '</span>'
            + '</div>'
            + '<div class="kanban-col-body">';
          if (!cards.length) {
            html += '<div class="text-xs text-muted" style="text-align:center;padding:20px 0;opacity:0.6;">Nenhum</div>';
          } else {
            var isLast = col.status === 'concluido';
            cards.forEach(function (p) {
              var fil = filiais.find(function (f) { return f.id === p.filialId; });
              html += '<div class="kanban-card" data-id="' + p.id + '">'
                + '<div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:4px;display:flex;align-items:center;gap:5px;">'
                + '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>'
                + E(fil ? fil.nome : 'â€”') + '</div>'
                + '<div style="font-weight:600;font-size:0.85rem;line-height:1.4;color:var(--text);margin-bottom:6px;">' + E(p.oque || 'â€”') + '</div>'
                + (p.macroPlanoTitulo ? '<div class="text-xs text-muted" style="margin-bottom:5px;">Macroplano: ' + E(p.macroPlanoTitulo) + '</div>' : '')
                + contextoPlanoHtml(p)
                + (p.porque ? '<div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + E(p.porque) + '">' + E(p.porque) + '</div>' : '')
                + '<div style="display:flex;flex-direction:column;gap:3px;margin-bottom:6px;">'
                + (p.responsavel ? '<div style="font-size:0.75rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;">'
                  + '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
                  + E(p.responsavel) + '</div>' : '')
                + (p.prazo ? '<div style="font-size:0.75rem;color:var(--text-muted);display:flex;align-items:center;gap:4px;">'
                  + '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'
                  + prazoTag(p.prazo, p.status) + '</div>' : '')
                + '</div>'
                + '<div style="display:flex;justify-content:flex-end;gap:4px;border-top:1px solid var(--border);padding-top:6px;">'
                + (!isLast ? '<button class="btn btn-ghost btn-sm btn-kanban-next" data-id="' + p.id + '" title="AvanÃ§ar status" style="display:flex;align-items:center;gap:3px;font-size:0.75rem;">'
                  + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg> AvanÃ§ar</button>' : '')
                + '<button class="btn btn-ghost btn-sm btn-kanban-edit" data-id="' + p.id + '" title="Editar" style="display:flex;align-items:center;gap:3px;font-size:0.75rem;">'
                + '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> Editar</button>'
                + '</div></div>';
            });
          }
          html += '</div></div>';
        });
        return html + '</div>';
      }

      // â”€â”€ Gerar Planos para Indicadores Ruins â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
      function gerarPlanosRuins(onSave) {
        // Helpers locais (sem dependÃªncia externa alÃ©m de Store/UI/Utils)
        function getUltimoLocal(filialId, indicadorId) {
          var hist = Utils.historicoIndicador(filialId, indicadorId);
          if (hist.length > 0) return hist[hist.length - 1];
          var lancs = Store.getArray('lancamentos')
            .filter(function (l) { return l.filialId === filialId && l.indicadorId === indicadorId; })
            .sort(function (a, b) { return a.competencia > b.competencia ? -1 : 1; });
          return lancs.length > 0 ? lancs[0] : null;
        }

        function classeFaixaLocal(ind, resultado) {
          if (resultado == null) return 'sem-dados';
          return Utils.calcFaixa(ind, resultado);
        }

        function detectarAnomaliaLocal(ind, resultado) {
          if (resultado == null) return null;
          var unidade = (ind.unidade || '').toLowerCase();
          if (resultado < 0) return 'negativo';
          if (unidade === '%' && resultado > 100) return 'acima de 100%';
          var faixas = (ind.faixas || []).filter(function (f) { return f.minimo != null && f.minimo > 0; });
          if (faixas.length > 0) {
            var minFaixa = faixas.reduce(function (m, f) { return Math.min(m, f.minimo); }, Infinity);
            if (resultado < minFaixa * 0.3) return 'outlier extremo';
          }
          return null;
        }

        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var indicadores = Store.getArray('indicadores').filter(function (i) {
          return i.ativo && i.tipo !== 'auxiliar' && i.tipo !== 'pre-requisito';
        });

        if (filiais.length === 0) {
          UI.Toast.warning('Nenhuma filial cadastrada.');
          return;
        }

        var candidatos = [];
        filiais.forEach(function (filial) {
          indicadores.forEach(function (ind) {
            if (!filial.segmentos || filial.segmentos.indexOf(ind.segmento) < 0) return;
            var ultimo = getUltimoLocal(filial.id, ind.id);
            if (!ultimo) return; // sem dados = nÃ£o inclui
            var fc = classeFaixaLocal(ind, ultimo.resultado);
            var anomalia = detectarAnomaliaLocal(ind, ultimo.resultado);
            if (fc === 'faixa-5' || anomalia != null) {
              candidatos.push({ filial: filial, ind: ind, ultimo: ultimo, fc: fc, anomalia: anomalia });
            }
          });
        });

        if (candidatos.length === 0) {
          UI.Toast.success('Nenhum indicador abaixo da meta ou com valor suspeito encontrado.');
          return;
        }

        var rows = candidatos.map(function (c, i) {
          var motivo = c.anomalia
            ? 'âš  Valor suspeito (' + c.anomalia + ')'
            : 'ðŸ”´ Abaixo da meta';
          return '<tr>'
            + '<td style="padding:5px 8px;"><input type="checkbox" class="gpr-check" data-idx="' + i + '" checked/></td>'
            + '<td style="padding:5px 8px;font-size:0.82rem;">' + E(c.filial.nome) + '</td>'
            + '<td style="padding:5px 8px;font-size:0.82rem;">' + E(c.ind.nome) + '</td>'
            + '<td style="padding:5px 8px;font-size:0.82rem;text-align:center;">' + c.ultimo.resultado + ' ' + E(c.ind.unidade) + '</td>'
            + '<td style="padding:5px 8px;font-size:0.75rem;">' + motivo + '</td>'
            + '</tr>';
        }).join('');

        UI.Modal.open({
          title: 'ðŸ”´ Gerar Planos para Indicadores Ruins',
          size: 'modal-lg',
          body: '<div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:10px;">'
            + candidatos.length + ' indicador(es) identificado(s). Selecione os que deseja converter em planos de aÃ§Ã£o em aberto:'
            + '</div>'
            + '<div style="overflow-x:auto;max-height:360px;">'
            + '<table style="width:100%;border-collapse:collapse;">'
            + '<thead><tr style="border-bottom:2px solid var(--border);background:var(--bg-surface-alt);">'
            + '<th style="padding:6px 8px;text-align:left;"><input type="checkbox" id="gpr-all" checked/></th>'
            + '<th style="padding:6px 8px;text-align:left;font-size:0.78rem;">Filial</th>'
            + '<th style="padding:6px 8px;text-align:left;font-size:0.78rem;">Indicador</th>'
            + '<th style="padding:6px 8px;text-align:center;font-size:0.78rem;">Resultado</th>'
            + '<th style="padding:6px 8px;text-align:left;font-size:0.78rem;">Motivo</th>'
            + '</tr></thead>'
            + '<tbody>' + rows + '</tbody></table>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="gpr-cancel">Cancelar</button>'
            + '<button class="btn btn-danger" id="gpr-criar">ðŸ”´ Criar Planos Selecionados</button>'
        });

        setTimeout(function () {
          var allCheck = document.getElementById('gpr-all');
          if (allCheck) allCheck.onchange = function () {
            document.querySelectorAll('.gpr-check').forEach(function (cb) { cb.checked = allCheck.checked; });
          };
          var btnC = document.getElementById('gpr-cancel');
          var btnS = document.getElementById('gpr-criar');
          if (btnC) btnC.onclick = function () { UI.Modal.close(); };
          if (btnS) btnS.onclick = function () {
            var selecionados = [];
            document.querySelectorAll('.gpr-check:checked').forEach(function (cb) {
              selecionados.push(candidatos[parseInt(cb.dataset.idx, 10)]);
            });
            if (!selecionados.length) { UI.Toast.warning('Nenhum item selecionado.'); return; }
            var all = Store.getArray('planos');
            selecionados.forEach(function (c) {
              var porque = c.anomalia
                ? 'Valor suspeito detectado: ' + c.anomalia + ' (resultado: ' + c.ultimo.resultado + ' ' + c.ind.unidade + ')'
                : 'Indicador abaixo da meta: ' + c.ind.nome + ' â€” resultado ' + c.ultimo.resultado + ' ' + c.ind.unidade;
              all.push({
                id: Utils.uid(),
                filialId: c.filial.id,
                segmento: c.ind.segmento,
                porque: porque,
                como: '',
                oque: 'Melhorar desempenho no indicador ' + c.ind.nome,
                responsavel: '',
                responsavelId: null,
                prazo: '',
                status: 'aberto',
                criadoEm: Utils.isoNow(),
                atualizadoEm: Utils.isoNow()
              });
            });
            Store.setArray('planos', all);
            UI.Modal.close();
            UI.Toast.success(selecionados.length + ' plano(s) criado(s) com sucesso.');
            onSave();
          };
        }, 0);
      }

      function gerarPlanosRuinsContextual(onSave) {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var indicadores = Store.getArray('indicadores').filter(function (i) {
          return i.ativo && i.tipo !== 'auxiliar' && i.tipo !== 'pre-requisito';
        });

        if (filiais.length === 0) {
          UI.Toast.warning('Nenhuma filial cadastrada.');
          return;
        }

        function textoSegmento(seg) {
          if (seg === 'caminhoes') return 'CaminhÃµes';
          if (seg === 'onibus') return 'Ã”nibus';
          if (seg === 'vans') return 'Vans';
          return 'Todos';
        }

        function textoSetor(setor) {
          if (setor === 'vendas') return 'Vendas';
          if (setor === 'pos-vendas') return 'PÃ³s-Vendas';
          return 'Todos';
        }

        function detectarAnomaliaPlano(ind, resultado) {
          if (resultado == null) return null;
          var unidade = (ind.unidade || '').toLowerCase();
          if (resultado < 0) return 'negativo';
          if (unidade === '%' && resultado > 100) return 'acima de 100%';
          return null;
        }

        function getCandidatos() {
          var filialSel = document.getElementById('gpr-filial');
          var segSel = document.getElementById('gpr-seg');
          var setorSel = document.getElementById('gpr-setor');
          var filialId = filialSel ? filialSel.value : '';
          var segmento = segSel ? segSel.value : '';
          var setor = setorSel ? setorSel.value : '';
          var lista = [];

          filiais.forEach(function (filial) {
            if (filialId && filial.id !== filialId) return;
            indicadores.forEach(function (ind) {
              if (segmento && ind.segmento !== segmento) return;
              if (setor && ind.setor !== setor) return;
              if (!filial.segmentos || filial.segmentos.indexOf(ind.segmento) < 0) return;
              var ultimo = getUltimoPlano(filial.id, ind.id);
              if (!ultimo) return;
              var fc = Utils.calcFaixa(ind, ultimo.resultado);
              var anomalia = detectarAnomaliaPlano(ind, ultimo.resultado);
              if (fc === 'faixa-5' || anomalia) {
                lista.push({ filial: filial, ind: ind, ultimo: ultimo, fc: fc, anomalia: anomalia });
              }
            });
          });
          return lista;
        }

        function renderCandidatos() {
          var candidatos = getCandidatos();
          var box = document.getElementById('gpr-list');
          var total = document.getElementById('gpr-total');
          if (total) total.innerHTML = candidatos.length + ' indicador(es) identificado(s) para o contexto.';
          if (!box) return;
          if (!candidatos.length) {
            box.innerHTML = '<div class="text-sm text-muted" style="padding:16px;text-align:center;">Nenhum indicador ruim ou suspeito encontrado neste contexto.</div>';
            return;
          }
          box.innerHTML = '<table style="width:100%;border-collapse:collapse;">'
            + '<thead><tr style="border-bottom:2px solid var(--border);background:var(--bg-surface-alt);">'
            + '<th style="padding:6px 8px;text-align:left;"><input type="checkbox" id="gpr-all" checked/></th>'
            + '<th style="padding:6px 8px;text-align:left;font-size:0.78rem;">Filial</th>'
            + '<th style="padding:6px 8px;text-align:left;font-size:0.78rem;">Indicador</th>'
            + '<th style="padding:6px 8px;text-align:center;font-size:0.78rem;">Atual</th>'
            + '<th style="padding:6px 8px;text-align:center;font-size:0.78rem;">PrÃ³ximo alvo</th>'
            + '<th style="padding:6px 8px;text-align:left;font-size:0.78rem;">Motivo</th>'
            + '</tr></thead><tbody>'
            + candidatos.map(function (c, i) {
              var motivo = c.anomalia ? 'Valor suspeito (' + c.anomalia + ')' : 'Abaixo da meta';
              var ctx = buildContextoPlano(c, motivo);
              return '<tr>'
                + '<td style="padding:5px 8px;"><input type="checkbox" class="gpr-check" data-idx="' + i + '" checked/></td>'
                + '<td style="padding:5px 8px;font-size:0.82rem;">' + E(c.filial.nome) + '</td>'
                + '<td style="padding:5px 8px;font-size:0.82rem;">' + E(c.ind.nome) + '<div class="text-xs text-muted">' + textoSegmento(c.ind.segmento) + ' | ' + textoSetor(c.ind.setor) + '</div></td>'
                + '<td style="padding:5px 8px;font-size:0.82rem;text-align:center;">' + E(formatValorPlano(ctx.resultadoAtual, ctx.unidade)) + '<div class="text-xs text-muted">' + E(ctx.pontosAtual) + ' pts</div></td>'
                + '<td style="padding:5px 8px;font-size:0.82rem;text-align:center;">' + E(formatValorPlano(ctx.proximoResultado, ctx.unidade)) + '<div class="text-xs text-muted">' + E(ctx.pontosAlvo) + ' pts</div></td>'
                + '<td style="padding:5px 8px;font-size:0.75rem;">' + E(motivo) + '</td>'
                + '</tr>';
            }).join('')
            + '</tbody></table>';

          var allCheck = document.getElementById('gpr-all');
          if (allCheck) allCheck.onchange = function () {
            document.querySelectorAll('.gpr-check').forEach(function (cb) { cb.checked = allCheck.checked; });
          };
          box.dataset.candidatos = JSON.stringify(candidatos.map(function (c) {
            return { filialId: c.filial.id, indicadorId: c.ind.id };
          }));
        }

        var fOpts = filiais.map(function (f) { return '<option value="' + f.id + '">' + E(f.nome) + '</option>'; }).join('');
        UI.Modal.open({
          title: 'ðŸ”´ Gerar Planos por Contexto',
          size: 'modal-lg',
          body: '<div style="display:flex;flex-direction:column;gap:12px;">'
            + '<div class="text-sm text-muted">Selecione o contexto antes de criar o macroplano. Os planos continuam usando o CÃ­rculo Dourado e entram em aberto.</div>'
            + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">'
            + '<div class="form-group" style="margin:0;"><label class="form-label">Filial</label><select class="form-control" id="gpr-filial"><option value="">Todas</option>' + fOpts + '</select></div>'
            + '<div class="form-group" style="margin:0;"><label class="form-label">Segmento</label><select class="form-control" id="gpr-seg"><option value="">Todos</option><option value="caminhoes">CaminhÃµes</option><option value="onibus">Ã”nibus</option><option value="vans">Vans</option></select></div>'
            + '<div class="form-group" style="margin:0;"><label class="form-label">Setor</label><select class="form-control" id="gpr-setor"><option value="">Todos</option><option value="vendas">Vendas</option><option value="pos-vendas">PÃ³s-Vendas</option></select></div>'
            + '</div>'
            + '<div id="gpr-total" class="text-sm text-muted"></div>'
            + '<div id="gpr-list" style="overflow-x:auto;max-height:360px;border:1px solid var(--border);border-radius:8px;"></div>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="gpr-cancel">Cancelar</button>'
            + '<button class="btn btn-danger" id="gpr-criar">Criar Macroplano e Planos</button>'
        });

        setTimeout(function () {
          ['gpr-filial', 'gpr-seg', 'gpr-setor'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.onchange = renderCandidatos;
          });
          renderCandidatos();

          var btnC = document.getElementById('gpr-cancel');
          var btnS = document.getElementById('gpr-criar');
          if (btnC) btnC.onclick = function () { UI.Modal.close(); };
          if (btnS) btnS.onclick = function () {
            var candidatos = getCandidatos();
            var selecionados = [];
            document.querySelectorAll('.gpr-check:checked').forEach(function (cb) {
              selecionados.push(candidatos[parseInt(cb.dataset.idx, 10)]);
            });
            if (!selecionados.length) { UI.Toast.warning('Nenhum item selecionado.'); return; }

            var filialId = document.getElementById('gpr-filial').value;
            var segmento = document.getElementById('gpr-seg').value;
            var setor = document.getElementById('gpr-setor').value;
            var contexto = (filialId ? (filiais.find(function (f) { return f.id === filialId; }) || {}).nome : 'Todas as filiais')
              + ' | ' + textoSegmento(segmento) + ' | ' + textoSetor(setor);
            var macro = {
              id: Utils.uid(),
              titulo: 'Macroplano - ' + contexto + ' - ' + Utils.today(),
              filialId: filialId,
              segmento: segmento,
              setor: setor,
              tipo: 'indicadores-ruins',
              status: 'aberto',
              totalPlanos: selecionados.length,
              grupos: [],
              criadoEm: Utils.isoNow(),
              atualizadoEm: Utils.isoNow()
            };
            var grupos = {};
            var all = Store.getArray('planos');
            var vinculos = Store.getArray('planoVinculos');
            var criados = [];

            selecionados.forEach(function (c) {
              var motivo = c.anomalia ? 'Valor suspeito (' + c.anomalia + ')' : 'Abaixo da meta';
              var ctx = buildContextoPlano(c, motivo);
              var grupoKey = c.ind.id;
              grupos[grupoKey] = grupos[grupoKey] || { indicadorId: c.ind.id, indicadorNome: c.ind.nome, total: 0 };
              grupos[grupoKey].total++;

              var alvoTexto = ctx.proximoResultado !== '' ? formatValorPlano(ctx.proximoResultado, ctx.unidade) : 'a prÃ³xima faixa';
              var planoId = Utils.uid();
              var plano = {
                id: planoId,
                macroPlanoId: macro.id,
                macroPlanoTitulo: macro.titulo,
                filialId: c.filial.id,
                segmento: c.ind.segmento,
                setor: c.ind.setor || setor,
                indicadorId: c.ind.id,
                contextoPlano: ctx,
                porque: motivo + ': ' + c.ind.nome + ' em ' + formatValorPlano(ctx.resultadoAtual, ctx.unidade) + ', com ' + ctx.pontosAtual + ' ponto(s).',
                como: 'Atuar nas causas do indicador para sair da faixa atual e alcanÃ§ar pelo menos ' + alvoTexto + ', elevando a pontuaÃ§Ã£o alvo para ' + ctx.pontosAlvo + ' ponto(s).',
                oque: 'Melhorar desempenho no indicador ' + c.ind.nome,
                responsavel: '',
                responsavelId: null,
                prazo: '',
                status: 'aberto',
                atividades: [],
                comentarios: [],
                criadoEm: Utils.isoNow(),
                atualizadoEm: Utils.isoNow()
              };
              all.push(plano);
              criados.push(plano);
              vinculos.push({
                id: Utils.uid(),
                planoId: planoId,
                tipo: 'indicador',
                refId: c.ind.id,
                titulo: c.ind.nome,
                porque: plano.porque,
                como: plano.como,
                oque: plano.oque,
                responsavel: '',
                prazo: '',
                status: 'aberto',
                contextoPlano: ctx
              });
            });

            for (var k in grupos) {
              if (Object.prototype.hasOwnProperty.call(grupos, k)) macro.grupos.push(grupos[k]);
            }

            var macros = Store.getArray('macroPlanos');
            macros.push(macro);
            Store.setArray('macroPlanos', macros);
            Store.setArray('planos', all);
            Store.setArray('planoVinculos', vinculos);
            UI.Modal.close();
            UI.Toast.success(selecionados.length + ' plano(s) criados no macroplano.');
            Utils.abrirPlanoCriado(criados);
            onSave();
          };
        }, 0);
      }

      draw();
    }
  };

  // â”€â”€ Detalhe do Plano â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function viewPlano(p, filiais) {
    var E = Utils.esc;
    var fil = filiais.find(function (f) { return f.id === p.filialId; });
    var vinculos = Store.getArray('planoVinculos').filter(function (v) { return v.planoId === p.id; });

    var vinculoBadge = function (tipo) {
      var css = { indicador:'vinculo-indicador', mgp:'vinculo-mgp', padrao:'vinculo-padrao', livre:'vinculo-livre' };
      var lbl = { indicador:'ðŸ“Š Indicador', mgp:'ðŸ“‹ MGP', padrao:'âœ… PadrÃ£o', livre:'ðŸ”— Livre' };
      return '<span class="vinculo-badge ' + (css[tipo] || 'vinculo-livre') + '">' + (lbl[tipo] || tipo) + '</span>';
    };

    var prazoTag = function (prazo, status) {
      if (!prazo || status === 'concluido') return prazo || 'â€”';
      var hoje = Utils.today();
      if (prazo < hoje) return prazo + ' <span class="badge badge-danger" style="font-size:0.7rem;">Vencido</span>';
      var diff = (new Date(prazo) - new Date(hoje)) / 86400000;
      var diasAlerta = ((Store.getConfig().parametros || {}).diasParaAlertaVencimento) || 7;
      if (diff <= diasAlerta) return prazo + ' <span class="badge badge-warning" style="font-size:0.7rem;">AtenÃ§Ã£o</span>';
      return prazo;
    };

    function formatValorPlanoDetalhe(valor, unidade) {
      var n = parseFloat(valor);
      if (isNaN(n)) return 'â€”';
      return String(Math.round(n * 100) / 100).replace('.', ',') + (unidade ? ' ' + unidade : '');
    }

    function contextoDetalheHtml() {
      var c = p.contextoPlano;
      if (!c) return '';
      return '<div style="padding:12px;background:var(--bg-surface-alt);border-radius:8px;">'
        + '<div class="text-xs text-muted" style="font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;">Indicador e meta</div>'
        + '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;font-size:0.82rem;">'
        + '<div><div class="text-xs text-muted">Indicador</div><strong>' + E(c.indicadorNome || 'â€”') + '</strong></div>'
        + '<div><div class="text-xs text-muted">Resultado atual</div><strong>' + E(formatValorPlanoDetalhe(c.resultadoAtual, c.unidade)) + '</strong></div>'
        + '<div><div class="text-xs text-muted">PrÃ³ximo resultado</div><strong>' + E(formatValorPlanoDetalhe(c.proximoResultado, c.unidade)) + '</strong></div>'
        + '<div><div class="text-xs text-muted">Pontos</div><strong>' + E(c.pontosAtual || 0) + ' â†’ ' + E(c.pontosAlvo || 0) + '</strong></div>'
        + '</div></div>';
    }

    var vincsHtml = !vinculos.length ? '<div class="text-sm text-muted">Nenhum vÃ­nculo.</div>'
      : vinculos.map(function (v) {
          return '<div style="padding:10px;background:var(--bg-surface-alt);border-radius:8px;margin-bottom:8px;">'
            + '<div style="margin-bottom:6px;">' + vinculoBadge(v.tipo) + ' <strong style="margin-left:6px;">' + E(v.titulo || '') + '</strong></div>'
            + '<div class="text-xs" style="display:flex;gap:12px;flex-wrap:wrap;color:var(--text-muted);">'
            + (v.oque        ? '<span>O quÃª: ' + E(v.oque) + '</span>' : '')
            + (v.responsavel ? '<span>Resp.: ' + E(v.responsavel) + '</span>' : '')
            + (v.prazo       ? '<span>Prazo: ' + E(v.prazo) + '</span>' : '')
            + (v.status      ? '<span>' + Utils.badgeStatus(v.status) + '</span>' : '')
            + '</div></div>';
        }).join('');

    UI.Modal.open({
      title: 'Detalhe do Plano',
      body: '<div style="display:flex;flex-direction:column;gap:14px;">'
        + '<div style="display:flex;gap:6px;flex-wrap:wrap;">'
        + (fil ? '<span class="badge badge-neutral">' + E(fil.nome) + '</span>' : '')
        + (p.segmento ? Utils.badgeSegmento(p.segmento) : '')
        + (p.macroPlanoTitulo ? '<span class="badge badge-neutral">Macroplano</span>' : '')
        + Utils.badgeStatus(p.status)
        + '</div>'
        + (p.macroPlanoTitulo ? '<div class="text-sm text-muted">' + E(p.macroPlanoTitulo) + '</div>' : '')
        + contextoDetalheHtml()
        + '<div style="padding:12px;background:var(--bg-surface-alt);border-radius:8px;">'
        + '<div class="text-xs text-muted" style="font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Por quÃª?</div>'
        + '<div style="white-space:pre-wrap;font-size:0.9rem;">' + E(p.porque || 'â€”') + '</div>'
        + '</div>'
        + (p.como ? '<div style="padding:12px;background:var(--bg-surface-alt);border-radius:8px;">'
          + '<div class="text-xs text-muted" style="font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Como?</div>'
          + '<div style="white-space:pre-wrap;font-size:0.9rem;">' + E(p.como) + '</div>'
          + '</div>' : '')
        + '<div style="padding:12px;background:var(--bg-surface-alt);border-radius:8px;">'
        + '<div class="text-xs text-muted" style="font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">O quÃª?</div>'
        + '<div style="white-space:pre-wrap;font-size:0.9rem;font-weight:600;">' + E(p.oque || 'â€”') + '</div>'
        + '</div>'
        + '<div style="display:flex;gap:20px;flex-wrap:wrap;font-size:0.85rem;">'
        + '<span>ðŸ‘¤ ' + E(p.responsavel || 'â€”') + '</span>'
        + '<span>ðŸ“… ' + prazoTag(p.prazo, p.status) + '</span>'
        + '</div>'
        + (vinculos.length > 0
          ? '<div><div class="text-xs text-muted" style="font-weight:700;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;">VÃ­nculos</div>' + vincsHtml + '</div>'
          : '')
        + '</div>'
    });
  }

  // â”€â”€ Form: Criar/Editar Plano â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  function viewPlanoOperacional(p, filiais, onChange) {
    var E = Utils.esc;

    function formatCurto(v) {
      var n = parseFloat(v);
      if (isNaN(n)) return 'â€”';
      return Utils.fmt(n, 2).replace(/,0+$/, '').replace(/,([0-9]*?)0+$/, ',$1');
    }

    function labelSetorSeguro(v) {
      if (!v) return '';
      return Utils.labelSetor(v);
    }

    function itensPlano(plano) {
      var c = plano.contextoPlano || {};
      var itens = [];
      if (c.itens && c.itens.length) itens = c.itens;
      else if (c.filiais && c.filiais.length) itens = c.filiais;
      else if (c.indicadorId || c.resultadoAtual !== undefined || plano.indicadorId) {
        var filial = filiais.find(function (f) { return f.id === (c.filialId || plano.filialId); }) || {};
        itens = [{
          segmento: Utils.labelSegmento(plano.segmento || ''),
          segmentoKey: plano.segmento || '',
          setor: labelSetorSeguro(plano.setor || ''),
          setorKey: plano.setor || '',
          filialId: c.filialId || plano.filialId || '',
          filial: c.filialNome || filial.nome || '',
          conta: filial.conta || '',
          indicadorId: c.indicadorId || plano.indicadorId || '',
          indicador: c.indicadorNome || '',
          competencia: c.competencia || '',
          resultado: c.resultadoAtual,
          resultadoFormatado: formatCurto(c.resultadoAtual),
          unidade: c.unidade || '',
          meta: c.metaAtual,
          faixa: c.faixaAtual || '',
          pontos: c.pontosAtual,
          evolucao: c.evolucao || '',
          variacaoPontos: c.variacaoPontos || ''
        }];
      }
      return itens;
    }

    function origemLabel(plano) {
      var o = ((plano.contextoPlano || {}).origem || '').toLowerCase();
      if (o.indexOf('matriz') >= 0) return 'Matriz';
      if (o.indexOf('indicadores') >= 0) return 'Indicadores';
      if (o.indexOf('filiais') >= 0) return 'Filiais';
      if (o.indexOf('monitoramento-semanal') >= 0) return 'Acompanhamentos';
      if (plano.macroPlanoId) return 'Macroplano';
      return 'Manual';
    }

    function tipoLabel(plano) {
      var c = plano.contextoPlano || {};
      var itens = itensPlano(plano);
      if (c.agrupamento === 'consolidado') return 'Massa consolidada';
      if (c.agrupamento === 'indicador' || (!plano.filialId && (c.indicadorId || plano.indicadorId))) return 'Indicador inteiro';
      if (c.agrupamento === 'filial' || (plano.filialId && !plano.indicadorId && itens.length > 1)) return 'Plano por filial';
      if (((c.origem || '').indexOf('monitoramento-semanal') >= 0) && itens.length === 1) return 'Acompanhamento filial';
      if (plano.filialId && (plano.indicadorId || c.indicadorId)) return 'Filial + indicador';
      return 'Manual';
    }

    function atualizarPlano(mutator) {
      var all = Store.getArray('planos');
      var idx = all.findIndex(function (x) { return x.id === p.id; });
      if (idx === -1) return;
      mutator(all[idx]);
      all[idx].atualizadoEm = Utils.isoNow();
      Store.setArray('planos', all);
      p = all[idx];
      if (typeof onChange === 'function') onChange();
    }

    function tabelaItensHtml() {
      var itens = itensPlano(p);
      if (!itens.length) return '<div class="text-sm text-muted">Nenhum dado de recorte salvo neste plano.</div>';
      return '<div class="table-wrap plan-detail-table"><table><thead><tr><th>Filial</th><th>Indicador</th><th>Resultado</th><th>Faixa</th><th>Pontos</th><th>Evolucao</th><th>Competencia</th></tr></thead><tbody>'
        + itens.map(function (i) {
          var resultado = i.resultadoFormatado || (i.resultado !== '' && i.resultado != null ? formatCurto(i.resultado) : '-');
          var evolucao = i.evolucao !== '' && i.evolucao != null ? formatCurto(i.evolucao) : '-';
          var faixa = i.faixa || '-';
          var pontos = i.pontos != null && i.pontos !== '' ? formatCurto(i.pontos) : '0';
          if (i.semanal && i.acumulado) {
            resultado = 'Sem: ' + formatCurto(i.semanal.indice) + ' % | Acum: ' + formatCurto(i.acumulado.indice) + ' %';
            faixa = 'Sem: ' + (i.semanal.faixaLabel || '-') + ' | Acum: ' + (i.acumulado.faixaLabel || '-');
            pontos = formatCurto(i.semanal.pontos || 0) + ' / ' + formatCurto(i.acumulado.pontos || 0);
            evolucao = i.ranking != null && i.ranking !== '' ? ('Ranking #' + i.ranking) : evolucao;
          }
          return '<tr><td><strong>' + E(i.filial || '-') + '</strong><div class="text-xs text-muted">' + E(i.conta || '') + '</div></td>'
            + '<td>' + E(i.indicador || '-') + '<div class="text-xs text-muted">' + E(i.segmento || '') + (i.setor ? ' | ' + E(i.setor) : '') + (i.casa ? ' | ' + E(i.casa) : '') + '</div></td>'
            + '<td><strong>' + E(resultado) + '</strong> <span class="text-xs text-muted">' + E(i.unidade || '') + '</span></td>'
            + '<td>' + E(faixa) + '</td>'
            + '<td><strong>' + E(pontos) + '</strong></td>'
            + '<td>' + E(evolucao) + '</td>'
            + '<td>' + E(i.competencia || '-') + '</td></tr>';
        }).join('')
        + '</tbody></table></div>';
    }

    function atividadesHtml() {
      var atividades = p.atividades || [];
      var html = atividades.length ? atividades.map(function (a, idx) {
        return '<div class="plan-task-row' + (a.status === 'concluido' ? ' done' : '') + '">'
          + '<label><input type="checkbox" class="plan-task-check" data-idx="' + idx + '"' + (a.status === 'concluido' ? ' checked' : '') + '/><span>' + E(a.titulo || '') + '</span></label>'
          + '<div class="plan-task-meta">' + E(a.responsavel || 'Sem responsÃ¡vel') + (a.prazo ? ' Â· ' + E(a.prazo) : '') + '</div>'
          + '<button type="button" class="btn btn-ghost btn-sm plan-task-del text-danger" data-idx="' + idx + '">Excluir</button>'
          + '</div>';
      }).join('') : '<div class="text-sm text-muted">Nenhuma atividade registrada.</div>';
      return html + '<div class="plan-add-row"><input class="form-control" id="pd-task-title" placeholder="Nova atividade..."/><input class="form-control" id="pd-task-resp" placeholder="ResponsÃ¡vel"/><input type="date" class="form-control" id="pd-task-prazo"/><button class="btn btn-primary btn-sm" id="pd-task-add">Adicionar</button></div>';
    }

    function comentariosHtml() {
      var comentarios = p.comentarios || [];
      var html = comentarios.length ? comentarios.map(function (c, idx) {
        return '<div class="plan-comment-row"><div><strong>' + E(c.autor || 'Registro') + '</strong><span class="text-xs text-muted"> ' + E(Utils.formatDate(c.criadoEm)) + '</span></div><p>' + E(c.texto || '') + '</p><button type="button" class="btn btn-ghost btn-sm plan-comment-del text-danger" data-idx="' + idx + '">Excluir</button></div>';
      }).join('') : '<div class="text-sm text-muted">Nenhum comentÃ¡rio registrado.</div>';
      return html + '<div class="plan-add-row plan-comment-add"><textarea class="form-control" id="pd-comment-text" rows="2" placeholder="Adicionar comentÃ¡rio ou anotaÃ§Ã£o..."></textarea><button class="btn btn-primary btn-sm" id="pd-comment-add">Comentar</button></div>';
    }

    function reabrir() {
      viewPlanoOperacional(p, filiais, onChange);
    }

    UI.Modal.open({
      title: 'Plano de AÃ§Ã£o',
      size: 'modal-xl',
      body: '<div class="plan-detail">'
        + '<section class="plan-detail-hero"><div><div class="plan-detail-badges"><span class="badge badge-neutral">' + E(tipoLabel(p)) + '</span><span class="badge badge-neutral">' + E(origemLabel(p)) + '</span>' + Utils.badgeStatus(p.status) + '</div><h2>' + E(p.oque || 'Plano de aÃ§Ã£o') + '</h2><p>' + E(p.porque || 'Sem motivo detalhado.') + '</p></div><div class="plan-detail-meta"><span>ResponsÃ¡vel</span><strong>' + E(p.responsavel || 'â€”') + '</strong><span>Prazo</span><strong>' + E(p.prazo || 'â€”') + '</strong></div></section>'
        + '<section class="plan-detail-section"><div class="plan-detail-section-title">Dados do recorte</div>' + tabelaItensHtml() + '</section>'
        + '<section class="plan-golden-grid"><div><span>Por quÃª</span><p>' + E(p.porque || 'â€”') + '</p></div><div><span>Como</span><p>' + E(p.como || 'â€”') + '</p></div><div><span>O quÃª</span><p>' + E(p.oque || 'â€”') + '</p></div></section>'
        + '<section class="plan-detail-section"><div class="plan-detail-section-title">Atividades</div>' + atividadesHtml() + '</section>'
        + '<section class="plan-detail-section"><div class="plan-detail-section-title">ComentÃ¡rios e anotaÃ§Ãµes</div>' + comentariosHtml() + '</section>'
        + '</div>',
      footer: '<button class="btn btn-secondary" id="pd-edit">Editar</button>'
        + '<button class="btn btn-secondary" id="pd-done">' + (p.status === 'concluido' ? 'Reabrir' : 'Concluir') + '</button>'
        + '<button class="btn btn-danger" id="pd-del">Excluir</button>'
        + '<button class="btn btn-ghost" id="pd-close">Fechar</button>'
    });

    setTimeout(function () {
      document.getElementById('pd-close').onclick = function () { UI.Modal.close(); };
      document.getElementById('pd-edit').onclick = function () {
        UI.Modal.close();
        openForm(p, filiais, onChange || function () {});
      };
      document.getElementById('pd-done').onclick = function () {
        atualizarPlano(function (plano) { plano.status = plano.status === 'concluido' ? 'aberto' : 'concluido'; });
        reabrir();
      };
      document.getElementById('pd-del').onclick = function () {
        UI.confirm('Excluir este plano?').then(function (ok) {
          if (!ok) return;
          Store.setArray('planos', Store.getArray('planos').filter(function (x) { return x.id !== p.id; }));
          Store.setArray('planoVinculos', Store.getArray('planoVinculos').filter(function (x) { return x.planoId !== p.id; }));
          UI.Modal.close();
          UI.Toast.success('Plano excluÃ­do.');
          if (typeof onChange === 'function') onChange();
        });
      };
      document.querySelectorAll('.plan-task-check').forEach(function (chk) {
        chk.onchange = function () {
          atualizarPlano(function (plano) {
            plano.atividades = plano.atividades || [];
            if (plano.atividades[parseInt(chk.dataset.idx, 10)]) plano.atividades[parseInt(chk.dataset.idx, 10)].status = chk.checked ? 'concluido' : 'aberto';
          });
          reabrir();
        };
      });
      document.querySelectorAll('.plan-task-del').forEach(function (btn) {
        btn.onclick = function () {
          atualizarPlano(function (plano) {
            plano.atividades = plano.atividades || [];
            plano.atividades.splice(parseInt(btn.dataset.idx, 10), 1);
          });
          reabrir();
        };
      });
      document.getElementById('pd-task-add').onclick = function () {
        var titulo = document.getElementById('pd-task-title').value.trim();
        if (!titulo) { UI.Toast.warning('Digite a atividade.'); return; }
        atualizarPlano(function (plano) {
          plano.atividades = plano.atividades || [];
          plano.atividades.push({ id: Utils.uid(), titulo: titulo, responsavel: document.getElementById('pd-task-resp').value, prazo: document.getElementById('pd-task-prazo').value, status: 'aberto', criadoEm: Utils.isoNow() });
        });
        reabrir();
      };
      document.querySelectorAll('.plan-comment-del').forEach(function (btn) {
        btn.onclick = function () {
          atualizarPlano(function (plano) {
            plano.comentarios = plano.comentarios || [];
            plano.comentarios.splice(parseInt(btn.dataset.idx, 10), 1);
          });
          reabrir();
        };
      });
      document.getElementById('pd-comment-add').onclick = function () {
        var texto = document.getElementById('pd-comment-text').value.trim();
        if (!texto) { UI.Toast.warning('Digite o comentÃ¡rio.'); return; }
        atualizarPlano(function (plano) {
          plano.comentarios = plano.comentarios || [];
          plano.comentarios.push({ id: Utils.uid(), texto: texto, autor: 'UsuÃ¡rio', criadoEm: Utils.isoNow() });
        });
        reabrir();
      };
    }, 0);
  }

  function openForm(plano, filiais, onSave) {
    var isNew = !plano, E = Utils.esc;
    var p = plano || {
      id: Utils.uid(), filialId: '', segmento: '',
      porque: '', como: '', oque: '',
      responsavel: '', responsavelId: null,
      prazo: '', status: 'aberto',
      atividades: [], comentarios: [],
      criadoEm: Utils.isoNow(), atualizadoEm: Utils.isoNow()
    };

    // Local vÃ­nculo list (editable in memory before saving)
    var localVincs = Store.getArray('planoVinculos').filter(function (v) { return v.planoId === p.id; }).map(function (v) {
      return Object.assign({}, v);
    });

    var fOpts = filiais.map(function (f) {
      return '<option value="' + f.id + '"' + (f.id === p.filialId ? ' selected' : '') + '>' + E(f.nome) + '</option>';
    }).join('');
    var sOpts = Utils.STATUS_PLANO.map(function (s) {
      return '<option value="' + s.value + '"' + (s.value === p.status ? ' selected' : '') + '>' + s.label + '</option>';
    }).join('');

    var indicadores = Store.getArray('indicadores').filter(function (i) { return i.ativo; });
    var mgpQuestoes = Store.getArray('mgpQuestoes').filter(function (q) { return q.ativo; });
    var padraoItens = Store.getArray('padraoItens').filter(function (i) { return i.ativo; });

    function vinculoRowHtml(v, idx) {
      var css = { indicador:'vinculo-indicador', mgp:'vinculo-mgp', padrao:'vinculo-padrao', livre:'vinculo-livre' };
      var lbl = { indicador:'ðŸ“Š Indicador', mgp:'ðŸ“‹ MGP', padrao:'âœ… PadrÃ£o', livre:'ðŸ”— Livre' };
      var stOpts = Utils.STATUS_PLANO.map(function (s) {
        return '<option value="' + s.value + '"' + (s.value === (v.status || 'aberto') ? ' selected' : '') + '>' + s.label + '</option>';
      }).join('');
      return '<div class="vinc-row" data-vidx="' + idx + '" style="padding:10px;background:var(--bg-surface-alt);border-radius:8px;margin-bottom:8px;">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">'
        + '<span class="vinculo-badge ' + (css[v.tipo] || 'vinculo-livre') + '">' + (lbl[v.tipo] || v.tipo) + '</span>'
        + '<span class="text-xs text-muted" style="flex:1;margin:0 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + E(v.titulo || '') + '</span>'
        + '<button type="button" class="btn btn-ghost btn-sm btn-rm-vinc text-danger" data-vidx="' + idx + '">ðŸ—‘</button>'
        + '</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">'
        + '<div class="form-group" style="margin:0;"><label class="form-label" style="font-size:0.7rem;">O quÃª</label><input class="form-control vinc-oque" style="padding:4px 8px;font-size:0.82rem;" data-vidx="' + idx + '" value="' + E(v.oque || '') + '"/></div>'
        + '<div class="form-group" style="margin:0;"><label class="form-label" style="font-size:0.7rem;">ResponsÃ¡vel</label><input class="form-control vinc-resp" style="padding:4px 8px;font-size:0.82rem;" data-vidx="' + idx + '" value="' + E(v.responsavel || '') + '"/></div>'
        + '<div class="form-group" style="margin:0;"><label class="form-label" style="font-size:0.7rem;">Prazo</label><input type="date" class="form-control vinc-prazo" style="padding:4px 8px;font-size:0.82rem;" data-vidx="' + idx + '" value="' + E(v.prazo || '') + '"/></div>'
        + '<div class="form-group" style="margin:0;"><label class="form-label" style="font-size:0.7rem;">Status</label><select class="form-control vinc-status" style="padding:4px 8px;font-size:0.82rem;" data-vidx="' + idx + '">' + stOpts + '</select></div>'
        + '</div></div>';
    }

    function buildVincsHtml() {
      return localVincs.length === 0
        ? '<div class="text-sm text-muted" style="padding:6px 0;">Nenhum vÃ­nculo.</div>'
        : localVincs.map(function (v, i) { return vinculoRowHtml(v, i); }).join('');
    }

    // Build inline add-vÃ­nculo options
    var indOpts = '<option value="">Selecioneâ€¦</option>' + indicadores.map(function (i) { return '<option value="' + i.id + ':' + E(i.nome) + '">' + E(i.nome) + '</option>'; }).join('');
    var mgpOpts = '<option value="">Selecioneâ€¦</option>' + mgpQuestoes.map(function (q) { return '<option value="' + q.id + ':' + E(q.codigo + ' â€” ' + q.titulo) + '">' + E(q.codigo + ' â€” ' + q.titulo) + '</option>'; }).join('');
    var padOpts = '<option value="">Selecioneâ€¦</option>' + padraoItens.map(function (i) { return '<option value="' + i.id + ':' + E(i.nome) + '">' + E(i.nome) + '</option>'; }).join('');

    UI.Modal.open({
      title: isNew ? 'Novo Plano de AÃ§Ã£o' : 'Editar Plano',
      size: 'modal-lg',
      body: '<div style="display:flex;flex-direction:column;gap:12px;">'
        // â”€â”€ CÃ­rculo Dourado
        + '<div class="section-divider-label">CÃ­rculo Dourado</div>'
        + '<div class="form-group"><label class="form-label">Por quÃª? *</label>'
        + '<textarea class="form-control" id="pf-porque" rows="2" placeholder="RazÃ£o / propÃ³sito â€” por que isso Ã© importante?">' + E(p.porque || '') + '</textarea></div>'
        + '<div class="form-group"><label class="form-label">Como?</label>'
        + '<textarea class="form-control" id="pf-como" rows="2" placeholder="EstratÃ©gia / mÃ©todo â€” como serÃ¡ feito?">' + E(p.como || '') + '</textarea></div>'
        + '<div class="form-group"><label class="form-label">O quÃª? *</label>'
        + '<textarea class="form-control" id="pf-oque" rows="2" placeholder="AÃ§Ã£o concreta â€” o que deve ser executado?">' + E(p.oque || '') + '</textarea></div>'
        // â”€â”€ ResponsÃ¡vel
        + '<div class="section-divider-label">ResponsÃ¡vel</div>'
        + '<div class="form-group" style="position:relative;">'
        + '<label class="form-label">ResponsÃ¡vel *</label>'
        + '<input class="form-control" id="pf-resp" autocomplete="off" value="' + E(p.responsavel || '') + '" placeholder="Digite para buscar nos contatosâ€¦"/>'
        + '<input type="hidden" id="pf-resp-id" value="' + E(p.responsavelId || '') + '"/>'
        + '<div id="ac-dropdown" style="display:none;position:absolute;left:0;right:0;top:100%;z-index:300;background:var(--bg-surface);border:1px solid var(--border);border-radius:0 0 8px 8px;box-shadow:var(--shadow-md);max-height:180px;overflow-y:auto;"></div>'
        + '</div>'
        // â”€â”€ Contexto
        + '<div class="section-divider-label">Contexto</div>'
        + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">'
        + '<div class="form-group" style="margin:0;"><label class="form-label">Filial</label><select class="form-control" id="pf-fil"><option value="">â€”</option>' + fOpts + '</select></div>'
        + '<div class="form-group" style="margin:0;"><label class="form-label">Segmento</label><select class="form-control" id="pf-seg"><option value="">â€”</option><option value="caminhoes"' + (p.segmento === 'caminhoes' ? ' selected' : '') + '>CaminhÃµes</option><option value="onibus"' + (p.segmento === 'onibus' ? ' selected' : '') + '>Ã”nibus</option><option value="vans"' + (p.segmento === 'vans' ? ' selected' : '') + '>Vans</option></select></div>'
        + '<div class="form-group" style="margin:0;"><label class="form-label">Prazo</label><input type="date" class="form-control" id="pf-prazo" value="' + E(p.prazo || '') + '"/></div>'
        + '<div class="form-group" style="margin:0;"><label class="form-label">Status</label><select class="form-control" id="pf-status">' + sOpts + '</select></div>'
        + '</div>'
        // â”€â”€ VÃ­nculos
        + '<div class="section-divider-label">VÃ­nculos</div>'
        + '<div id="vinculos-list">' + buildVincsHtml() + '</div>'
        + '<div style="background:var(--bg-surface-alt);padding:10px;border-radius:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">'
        + '<span class="text-xs text-muted" style="margin-right:4px;">Adicionar:</span>'
        + '<select class="form-control" id="vinc-tipo" style="max-width:140px;padding:4px 8px;font-size:0.82rem;">'
        + '<option value="">Tipoâ€¦</option>'
        + '<option value="indicador">ðŸ“Š Indicador</option>'
        + '<option value="mgp">ðŸ“‹ MGP</option>'
        + '<option value="padrao">âœ… PadrÃ£o</option>'
        + '<option value="livre">ðŸ”— Livre</option>'
        + '</select>'
        + '<select class="form-control" id="vinc-ref" style="flex:1;min-width:140px;padding:4px 8px;font-size:0.82rem;display:none;"></select>'
        + '<input class="form-control" id="vinc-livre-txt" style="flex:1;min-width:140px;padding:4px 8px;font-size:0.82rem;display:none;" placeholder="TÃ­tulo livreâ€¦"/>'
        + '<button type="button" class="btn btn-primary btn-sm" id="btn-add-vinc">+ Adicionar</button>'
        + '</div>'
        + '</div>',
      footer: '<button class="btn btn-secondary" id="pf-cancel">Cancelar</button>'
        + '<button class="btn btn-primary" id="pf-save">Salvar</button>'
    });

    setTimeout(function () {
      var respEl    = document.getElementById('pf-resp');
      var respIdEl  = document.getElementById('pf-resp-id');
      var acDrop    = document.getElementById('ac-dropdown');
      var contatos  = Store.getArray('contatos').filter(function (c) { return c.ativo !== false; });

      // Autocomplete
      if (respEl) respEl.oninput = function () {
        var val = this.value.toLowerCase();
        if (val.length < 1) { acDrop.style.display = 'none'; return; }
        var matches = contatos.filter(function (c) {
          return (c.nome || '').toLowerCase().indexOf(val) >= 0 || (c.cargo || '').toLowerCase().indexOf(val) >= 0;
        }).slice(0, 8);
        if (!matches.length) { acDrop.style.display = 'none'; return; }
        acDrop.innerHTML = matches.map(function (c) {
          return '<div class="ac-item" data-nome="' + E(c.nome) + '" data-id="' + c.id + '"'
            + ' style="padding:8px 12px;cursor:pointer;border-bottom:1px solid var(--border);font-size:0.85rem;">'
            + '<strong>' + E(c.nome) + '</strong>'
            + (c.cargo ? '<span class="text-muted" style="margin-left:8px;font-size:0.75rem;">' + E(c.cargo) + '</span>' : '')
            + '</div>';
        }).join('');
        acDrop.style.display = 'block';
        acDrop.querySelectorAll('.ac-item').forEach(function (item) {
          item.onmousedown = function (e) {
            e.preventDefault();
            respEl.value    = item.dataset.nome;
            respIdEl.value  = item.dataset.id;
            acDrop.style.display = 'none';
          };
          item.onmouseover = function () { this.style.background = 'var(--primary-dim)'; };
          item.onmouseout  = function () { this.style.background = ''; };
        });
      };
      if (respEl) respEl.onblur = function () { setTimeout(function () { acDrop.style.display = 'none'; }, 150); };

      // Vinculos list binding
      function bindVincRows() {
        var vl = document.getElementById('vinculos-list');
        if (!vl) return;
        vl.querySelectorAll('.btn-rm-vinc').forEach(function (btn) {
          btn.onclick = function () {
            localVincs.splice(parseInt(btn.dataset.vidx, 10), 1);
            vl.innerHTML = buildVincsHtml(); bindVincRows();
          };
        });
        vl.querySelectorAll('.vinc-oque').forEach(function (el) {
          el.onchange = function () { localVincs[parseInt(el.dataset.vidx)].oque = el.value; };
        });
        vl.querySelectorAll('.vinc-resp').forEach(function (el) {
          el.onchange = function () { localVincs[parseInt(el.dataset.vidx)].responsavel = el.value; };
        });
        vl.querySelectorAll('.vinc-prazo').forEach(function (el) {
          el.onchange = function () { localVincs[parseInt(el.dataset.vidx)].prazo = el.value; };
        });
        vl.querySelectorAll('.vinc-status').forEach(function (el) {
          el.onchange = function () { localVincs[parseInt(el.dataset.vidx)].status = el.value; };
        });
      }

      // VÃ­nculo tipo/ref selectors
      var tipoSel  = document.getElementById('vinc-tipo');
      var refSel   = document.getElementById('vinc-ref');
      var livreTxt = document.getElementById('vinc-livre-txt');

      if (tipoSel) tipoSel.onchange = function () {
        var tipo = this.value;
        refSel.style.display   = (tipo && tipo !== 'livre') ? 'block' : 'none';
        livreTxt.style.display = (tipo === 'livre') ? 'block' : 'none';
        if (tipo === 'indicador') { refSel.innerHTML = indOpts; }
        else if (tipo === 'mgp') { refSel.innerHTML = mgpOpts; }
        else if (tipo === 'padrao') { refSel.innerHTML = padOpts; }
      };

      var btnAddVinc = document.getElementById('btn-add-vinc');
      if (btnAddVinc) btnAddVinc.onclick = function () {
        var tipo = tipoSel ? tipoSel.value : '';
        if (!tipo) { UI.Toast.error('Selecione o tipo de vÃ­nculo.'); return; }
        var titulo = '', refId = null;
        if (tipo === 'livre') {
          titulo = livreTxt ? livreTxt.value.trim() : '';
          if (!titulo) { UI.Toast.error('Digite o tÃ­tulo do vÃ­nculo livre.'); return; }
        } else {
          var selVal = refSel ? refSel.value : '';
          if (!selVal) { UI.Toast.error('Selecione o item.'); return; }
          var parts = selVal.indexOf(':') !== -1 ? selVal.split(':') : [selVal, selVal];
          refId  = parts[0];
          titulo = parts.slice(1).join(':');
        }
        localVincs.push({ id: Utils.uid(), planoId: p.id, tipo: tipo, refId: refId, titulo: titulo, porque: '', como: '', oque: '', responsavel: '', prazo: '', status: 'aberto' });
        var vl = document.getElementById('vinculos-list');
        if (vl) { vl.innerHTML = buildVincsHtml(); bindVincRows(); }
        if (tipoSel) tipoSel.value = '';
        if (refSel) refSel.style.display = 'none';
        if (livreTxt) { livreTxt.style.display = 'none'; livreTxt.value = ''; }
      };

      bindVincRows();

      // Save
      var btnC = document.getElementById('pf-cancel');
      var btnS = document.getElementById('pf-save');
      if (btnC) btnC.onclick = function () { UI.Modal.close(); };
      if (btnS) btnS.onclick = function () {
        var porque = document.getElementById('pf-porque').value.trim();
        var oque   = document.getElementById('pf-oque').value.trim();
        var resp   = document.getElementById('pf-resp').value.trim();
        if (!porque) { UI.Toast.error('"Por quÃª?" Ã© obrigatÃ³rio.'); return; }
        if (!oque)   { UI.Toast.error('"O quÃª?" Ã© obrigatÃ³rio.');   return; }
        if (!resp)   { UI.Toast.error('ResponsÃ¡vel Ã© obrigatÃ³rio.'); return; }

        // Flush current input values into localVincs
        var vl = document.getElementById('vinculos-list');
        if (vl) {
          vl.querySelectorAll('.vinc-oque').forEach(function (el) { localVincs[parseInt(el.dataset.vidx)].oque = el.value; });
          vl.querySelectorAll('.vinc-resp').forEach(function (el) { localVincs[parseInt(el.dataset.vidx)].responsavel = el.value; });
          vl.querySelectorAll('.vinc-prazo').forEach(function (el) { localVincs[parseInt(el.dataset.vidx)].prazo = el.value; });
          vl.querySelectorAll('.vinc-status').forEach(function (el) { localVincs[parseInt(el.dataset.vidx)].status = el.value; });
        }

        var novo = Object.assign({}, p, {
          filialId:     document.getElementById('pf-fil').value,
          segmento:     document.getElementById('pf-seg').value,
          porque:       document.getElementById('pf-porque').value,
          como:         document.getElementById('pf-como').value,
          oque:         oque,
          responsavel:  resp,
          responsavelId: document.getElementById('pf-resp-id').value || null,
          prazo:        document.getElementById('pf-prazo').value,
          status:       document.getElementById('pf-status').value,
          atividades:   p.atividades || [],
          comentarios:  p.comentarios || [],
          atualizadoEm: Utils.isoNow()
        });
        if (isNew) novo.criadoEm = Utils.isoNow();

        var all = Store.getArray('planos');
        if (isNew) { all.push(novo); }
        else {
          var idx = all.findIndex(function (x) { return x.id === p.id; });
          if (idx !== -1) all[idx] = novo;
        }
        Store.setArray('planos', all);

        var allVincs = Store.getArray('planoVinculos').filter(function (v) { return v.planoId !== p.id; });
        localVincs.forEach(function (v) { v.planoId = novo.id; allVincs.push(v); });
        Store.setArray('planoVinculos', allVincs);

        var wasNew = isNew;
        p = novo;
        isNew = false;
        UI.Toast.success(wasNew ? 'Plano criado.' : 'Plano atualizado.');
        onSave();
        if (wasNew) {
          UI.Modal.close();
          Utils.abrirPlanoCriado([novo]);
        }
      };
    }, 0);
  }
})();

