// =====================================================
// MATRIZ GERAL — por segmento, filtros, popup
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['matriz'] = {
    render: function (container) {
      var filtroSegs = {caminhoes: true, onibus: true, vans: true};
      var filtroSetor = '';
      var filtroIndicadores = {};
      var filtroFiliais = {};
      var filtrosVisuais = {all: true, critical: false, warning: false, withPlan: false, noPlan: false};
      var E = Utils.esc;
      function fmtValor(v) {
        if (v == null || isNaN(Number(v))) return 'â€”';
        v = Number(v);
        var d = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
        return Utils.fmt(v, d).replace(/,0+$/, '').replace(/,([0-9]*?)0+$/, ',$1');
      }
      function fmtPontos(v) {
        if (v == null || isNaN(Number(v))) return '0';
        return Utils.fmt(v, Math.abs(Number(v)) % 1 === 0 ? 0 : 1);
      }
      function irParaIndicador(ind, filial) {
        if (!ind) return;
        if (filial) Router.goto('indicadores', ind.id, filial.id);
        else Router.goto('indicadores', ind.id);
      }
      function nomeFilialMatriz(f) {
        return f.conta ? f.conta + ' · ' + f.nome : f.nome;
      }
      function nomeFilialHeader(f) {
        var nome = f.nome || '';
        var lower = String(nome).toLowerCase();
        if (lower.indexOf('são miguel do oeste') >= 0 || lower.indexOf('sao miguel do oeste') >= 0) return 'SMO';
        return nome;
      }
      function textoBuscaIndicador(ind) {
        return [ind.nome || '', (ind.aliases || []).join(' '), ind.regra || '', ind.regras || '', ind.calculo || ''].join(' ').toLowerCase();
      }
      function temSelecao(map) {
        return Object.keys(map).filter(function (k) { return map[k]; }).length > 0;
      }
      function totalSelecao(map) {
        return Object.keys(map).filter(function (k) { return map[k]; }).length;
      }
      function indicadorPassaFiltro(ind) {
        if (!temSelecao(filtroIndicadores)) return true;
        return !!filtroIndicadores[ind.id];
      }
      function filialPassaFiltro(f) {
        if (!temSelecao(filtroFiliais)) return true;
        return !!filtroFiliais[f.id];
      }
      var VISUAL_DEF = [
        {v:'all',l:'Todas'},
        {v:'critical',l:'Criticos'},
        {v:'warning',l:'Atencao'},
        {v:'withPlan',l:'Com plano'},
        {v:'noPlan',l:'Sem plano'}
      ];
      var SEGS_DEF = [{v:'caminhoes',l:'Caminhões'},{v:'onibus',l:'Ônibus'},{v:'vans',l:'Vans'}];

      // Último registro com fallback em lançamentos
      function getUltimo(filialId, indicadorId) {
        return Utils.ultimoLancamentoIndicador(filialId, indicadorId);
      }

      // Diferença entre último e penúltimo (null se insuficiente)
      function calcDiff(filialId, indicadorId) {
        return Utils.diffIndicador(filialId, indicadorId);
      }

      // Classe de faixa baseada na posição na lista de faixas ordenadas por pontos
      function classeFaixa(ind, resultado) {
        if (resultado == null) return 'sem-dados';
        return Utils.calcFaixa(ind, resultado);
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
        if (faixas[idx].minimo != null) return '>=' + faixas[idx].minimo + unidade;
        return 'a definir';
      }

      // Detecção de anomalia: retorna tipo de anomalia ou null
      // Nunca descarta o valor original — apenas sinaliza visualmente
      function detectarAnomalia(ind, resultado) {
        if (resultado == null) return null;
        var unidade = (ind.unidade || '').toLowerCase();
        // Valor negativo
        if (resultado < 0) return 'negativo';
        // Percentual acima de 100%
        if (unidade === '%' && resultado > 100) return 'acima de 100%';
        // Outlier extremo: abaixo de 30% do menor limite de faixa válido
        var faixas = (ind.faixas || []).filter(function (f) { return f.minimo != null && f.minimo > 0; });
        if (faixas.length > 0) {
          var minFaixa = faixas.reduce(function (m, f) { return Math.min(m, f.minimo); }, Infinity);
          if (resultado < minFaixa * 0.3) return 'outlier extremo';
        }
        return null;
      }

      // "≥90→10pt  ≥80→7pt" — ignora faixas sem mínimo definido
      function faixasCompactas(ind) {
        var faixas = ordenarFaixas(ind);
        return faixas
          .map(function (f, i) { return textoLimiteFaixa(ind, faixas, i) + ' -> ' + f.pontos + 'pt'; })
          .join('  ');
      }

      function setaHtml(diff) {
        if (diff === null) return '';
        if (diff > 0) return '<span class="seta-up">↑</span>';
        if (diff < 0) return '<span class="seta-down">↓</span>';
        return '<span class="seta-eq">→</span>';
      }

      function classeStatusCard(faixa) {
        if (faixa === 'faixa-1') return 'status-band-1';
        if (faixa === 'faixa-2') return 'status-band-2';
        if (faixa === 'faixa-3') return 'status-band-3';
        if (faixa === 'faixa-4') return 'status-band-4';
        if (faixa === 'faixa-5') return 'status-band-5';
        return 'status-neutral';
      }

      function iconeStatus(faixa, anomalia) {
        if (anomalia) return '&#9888;';
        if (faixa === 'faixa-1') return '&#10003;';
        if (faixa === 'faixa-2') return '&#9888;';
        if (faixa === 'faixa-3') return '&#9679;';
        if (faixa === 'faixa-4') return '&#10005;';
        if (faixa === 'faixa-5') return '&#9679;';
        return '';
      }

      function filtrosVisuaisHtml() {
        return VISUAL_DEF.map(function (f) {
          return '<button type="button" class="matriz-filter-btn' + (filtrosVisuais[f.v] ? ' active' : '') + '" data-mfilter="' + f.v + '">' + f.l + '</button>';
        }).join('');
      }

      function toggleFiltroVisual(filtro) {
        var keys = ['critical', 'warning', 'withPlan', 'noPlan'];
        var i, algum = false;
        if (filtro === 'all') {
          filtrosVisuais = {all: true, critical: false, warning: false, withPlan: false, noPlan: false};
          return;
        }
        filtrosVisuais.all = false;
        filtrosVisuais[filtro] = !filtrosVisuais[filtro];
        for (i = 0; i < keys.length; i++) {
          if (filtrosVisuais[keys[i]]) algum = true;
        }
        if (!algum) filtrosVisuais = {all: true, critical: false, warning: false, withPlan: false, noPlan: false};
      }

      function severidadeCelula(faixa, anomalia) {
        if (anomalia || faixa === 'faixa-4' || faixa === 'faixa-5') return 'critical';
        if (faixa === 'faixa-2' || faixa === 'faixa-3') return 'warning';
        if (faixa === 'faixa-1') return 'good';
        return 'empty';
      }

      function correspondeFiltroVisual(meta) {
        if (filtrosVisuais.all) return true;
        if (filtrosVisuais.critical && meta.severidade === 'critical') return true;
        if (filtrosVisuais.warning && meta.severidade === 'warning') return true;
        if (filtrosVisuais.withPlan && meta.planoState !== 'none') return true;
        if (filtrosVisuais.noPlan && meta.planoState === 'none') return true;
        return false;
      }

      function planoVinculadoAoIndicador(plano, ind, vinculos) {
        if ((plano.indicadorId || '') === ind.id) return true;
        if (plano.contextoPlano && plano.contextoPlano.indicadorId === ind.id) return true;
        return vinculos.some(function (v) {
          return v.planoId === plano.id && v.tipo === 'indicador' && v.refId === ind.id;
        });
      }

      function planoTemItemCelula(plano, ind, filial) {
        var itens = plano.contextoPlano && plano.contextoPlano.itens ? plano.contextoPlano.itens : [];
        return itens.some(function (item) {
          return item.filialId === filial.id && item.indicadorId === ind.id;
        });
      }

      function estadoPlanoCelula(ind, filial, planos, vinculos) {
        var vinculados = planos.filter(function (p) {
          return (p.filialId === filial.id && planoVinculadoAoIndicador(p, ind, vinculos)) || planoTemItemCelula(p, ind, filial);
        });
        var aberto = vinculados.some(function (p) {
          return p.status === 'aberto' || p.status === 'em-andamento' || p.status === 'aguardando';
        });
        if (aberto) return {state:'active', label:'Plano em andamento'};
        if (vinculados.length > 0) return {state:'done', label:'Plano concluido'};
        return {state:'none', label:'Sem plano vinculado'};
      }

      function classePopupStatus(faixa) {
        if (faixa === 'faixa-1') return 'popup-status-success';
        if (faixa === 'faixa-2' || faixa === 'faixa-3') return 'popup-status-warning';
        if (faixa === 'faixa-4' || faixa === 'faixa-5') return 'popup-status-critical';
        return 'popup-status-neutral';
      }

      function textoPopupAlerta(faixa, anomalia, pontos) {
        if (anomalia) return 'Valor suspeito - ' + anomalia;
        if (faixa === 'faixa-4' || faixa === 'faixa-5' || Number(pontos) === 0) return 'Desempenho critico - requer acao imediata';
        if (faixa === 'faixa-2' || faixa === 'faixa-3') return 'Valor em atencao - acompanhar evolucao';
        return '';
      }

      // ── Popup ao clicar na célula ─────────────────────
      function abrirPopup(ind, filial, ultimo, diff) {
        var difStr, difCor;
        if (diff === null) {
          difStr = 'Histórico insuficiente'; difCor = 'var(--text-muted)';
        } else if (diff > 0) {
          difStr = '↑ +' + diff.toFixed(1) + ' pts (vs mês anterior)'; difCor = 'var(--success)';
        } else if (diff < 0) {
          difStr = '↓ ' + diff.toFixed(1) + ' pts (vs mês anterior)'; difCor = 'var(--danger)';
        } else {
          difStr = '→ sem alteração'; difCor = 'var(--text-muted)';
        }

        var faixaKey = ultimo ? classeFaixa(ind, ultimo.resultado) : 'sem-dados';
        var calc = ultimo ? Utils.calcPontuacao(ultimo.resultado, ind) : null;
        var faixaNome = calc && calc.faixa && calc.faixa !== 'sem-faixa' && calc.faixa !== 'nao-configurado' ? calc.faixa : faixaKey.replace('faixa-','Faixa ');
        var faixaPontos = calc && calc.pontos != null ? calc.pontos : (ultimo ? ultimo.pontos : '—');
        var anomalia = ultimo ? detectarAnomalia(ind, ultimo.resultado) : null;
        var popupStatus = classePopupStatus(faixaKey);
        var alertaPopup = textoPopupAlerta(faixaKey, anomalia, faixaPontos);
        var unidadePopup = ind.unidade ? ' ' + E(ind.unidade) : '';
        var regraPontosPopup = Number(faixaPontos) === 0 ? 'Não pontua' : faixaNome;
        UI.Modal.open({
          title: E(ind.nome) + ' — ' + E(filial.nome),
          size: 'modal-matriz',
          body: '<div class="matriz-popup-hero ' + popupStatus + '">'
            + '<div class="matriz-popup-metric">'
            + '<div class="matriz-popup-status">STATUS ' + (ultimo ? Utils.formatCompetencia(ultimo.competencia) : '') + '</div>'
            + '<div class="matriz-popup-value">' + (ultimo ? fmtValor(ultimo.resultado) + unidadePopup : '—') + '</div>'
            + '</div>'
            + '<div class="matriz-popup-points"><strong>' + fmtPontos(faixaPontos) + ' pts</strong><span>' + E(regraPontosPopup) + '</span></div>'
            + (alertaPopup ? '<div class="matriz-popup-alert"><span class="matriz-popup-alert-icon">' + iconeStatus(faixaKey, anomalia) + '</span><span>' + E(alertaPopup) + '</span></div>' : '')
            + '</div>'
            + '<div class="matriz-popup-grid">'
            + '<div class="matriz-popup-detail"><div>Evolucao</div><p style="color:' + difCor + ';">' + E(difStr) + '</p></div>'
            + '<div class="matriz-popup-detail"><div>Calculo</div><p>' + E(ind.calculo || '—') + '</p></div>'
            + '<div class="matriz-popup-detail"><div>Regra</div><p>' + E(ind.regra || ind.regras || '—') + '</p></div>'
            + '<div class="matriz-popup-detail"><div>Onde</div><p>' + E(ind.ondeAcompanhar || '—') + '</p></div>'
            + '</div>',
          footer: '<div class="matriz-popup-footer-left">'
            + '<button class="btn btn-secondary btn-sm matriz-popup-shortcut" id="pop-fil"><span>&#127970;</span> Filial</button>'
            + '<button class="btn btn-secondary btn-sm matriz-popup-shortcut" id="pop-ind"><span>&#128202;</span> Indicador</button>'
            + '</div>'
            + '<button class="btn btn-primary btn-sm matriz-popup-main" id="pop-plan">+ Plano</button>'
        });

        setTimeout(function () {
          var btnFil  = document.getElementById('pop-fil');
          var btnInd  = document.getElementById('pop-ind');
          var btnPlan = document.getElementById('pop-plan');
          if (btnFil)  btnFil.onclick  = function () { UI.Modal.close(); Router.goto('filiais', filial.id); };
          if (btnInd)  btnInd.onclick  = function () { UI.Modal.close(); irParaIndicador(ind, filial); };
          if (btnPlan) btnPlan.onclick = function () { UI.Modal.close(); setTimeout(function () { abrirFormPlano(ind, filial); }, 50); };
        }, 0);
      }

      function abrirFormPlano(ind, filial) {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var planoSalvo = null;
        var fOpts = filiais.map(function (f) {
          return '<option value="' + f.id + '"' + (f.id === filial.id ? ' selected' : '') + '>' + E(f.nome) + '</option>';
        }).join('');

        UI.Modal.open({
          title: 'Novo Plano de Ação',
          body: '<div style="display:flex;flex-direction:column;gap:12px;">'
            + '<div class="form-group"><label class="form-label">Filial *</label>'
            + '<select class="form-control" id="np-fil">' + fOpts + '</select></div>'
            + '<div class="form-group"><label class="form-label">O quê fazer? *</label>'
            + '<input class="form-control" id="np-oque" placeholder="Descreva a ação…"/></div>'
            + '<div class="form-group"><label class="form-label">Por quê?</label>'
            + '<input class="form-control" id="np-porque" value="Indicador ' + E(ind.nome) + ' abaixo da meta"/></div>'
            + '<div class="form-group"><label class="form-label">Como?</label>'
            + '<input class="form-control" id="np-como" placeholder="Método…"/></div>'
            + '<div class="form-group"><label class="form-label">Quem?</label>'
            + '<input class="form-control" id="np-quem" placeholder="Responsável…"/></div>'
            + '<div class="form-group"><label class="form-label">Prazo</label>'
            + '<input type="date" class="form-control" id="np-prazo" value="' + Utils.today() + '"/></div>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="np-cancel">Cancelar</button>'
            + '<button class="btn btn-primary" id="np-save">Salvar Plano</button>'
        });

        setTimeout(function () {
          var btnC = document.getElementById('np-cancel');
          var btnS = document.getElementById('np-save');
          if (btnC) btnC.onclick = function () { UI.Modal.close(); };
          if (btnS) btnS.onclick = function () {
            var oque = document.getElementById('np-oque').value.trim();
            if (!oque) { UI.Toast.error('Campo "O quê" é obrigatório.'); return; }
            var filialPlanoId = document.getElementById('np-fil').value;
            var ultimoPlano = getUltimo(filialPlanoId, ind.id);
            var wasNew = !planoSalvo;
            var plano = Object.assign({}, planoSalvo || {
              id: Utils.uid(),
              segmento: ind.segmento,
              criadoEm: Utils.isoNow()
            }, {
              filialId: filialPlanoId,
              setor: ind.setor || '',
              indicadorId: ind.id,
              oque: oque,
              porque: document.getElementById('np-porque').value,
              como: document.getElementById('np-como').value,
              quem: document.getElementById('np-quem').value,
              responsavel: document.getElementById('np-quem').value,
              prazo: document.getElementById('np-prazo').value,
              status: 'aberto',
              atividades: [],
              comentarios: [],
              contextoPlano: Utils.buildContextoPlano({
                indicador: ind,
                filialId: filialPlanoId,
                ultimo: ultimoPlano,
                origem: 'matriz',
                motivo: 'Criado pela matriz'
              })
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
            draw();
            UI.Toast.success(wasNew ? 'Plano criado!' : 'Plano atualizado!');
            if (wasNew) {
              UI.Modal.close();
              Utils.abrirPlanoCriado([plano]);
            }
          };
        }, 0);
      }

      function getIndicadoresVisiveis(seg) {
        return Store.getArray('indicadores').filter(function (i) {
          return i.ativo && i.segmento === seg && i.tipo !== 'auxiliar'
            && (filtroSetor === '' || i.setor === filtroSetor)
            && indicadorPassaFiltro(i);
        });
      }

      function getFiliaisVisiveis(seg) {
        return Store.getArray('filiais').filter(function (f) {
          return f.ativo && f.segmentos && f.segmentos.indexOf(seg) >= 0 && filialPassaFiltro(f);
        });
      }

      function snapshotMatriz() {
        var segsAtivos = SEGS_DEF.map(function (s) { return s.v; }).filter(function (s) { return filtroSegs[s]; });
        var rows = [];
        segsAtivos.forEach(function (seg) {
          var inds = getIndicadoresVisiveis(seg);
          var fils = getFiliaisVisiveis(seg);
          fils.forEach(function (f) {
            inds.forEach(function (ind) {
              var ultimo = getUltimo(f.id, ind.id);
              var calc = ultimo ? Utils.calcPontuacao(ultimo.resultado, ind) : {faixa:'sem-faixa', pontos:0};
              var diff = calcDiff(f.id, ind.id);
              rows.push({
                segmento: Utils.labelSegmento(seg),
                segmentoKey: seg,
                setor: Utils.labelSetor(ind.setor || ''),
                setorKey: ind.setor || '',
                filialId: f.id,
                filial: f.nome,
                conta: f.conta || '',
                indicadorId: ind.id,
                indicador: ind.nome,
                competencia: ultimo ? Utils.formatCompetencia(ultimo.competencia) : '',
                resultadoFormatado: ultimo ? fmtValor(ultimo.resultado) : '',
                resultado: ultimo ? fmtValor(ultimo.resultado) : '',
                unidade: ind.unidade || '',
                faixa: calc.faixa || '',
                pontos: fmtPontos(calc.pontos),
                evolucao: diff === null ? '' : fmtValor(diff)
              });
            });
          });
        });
        return rows;
      }

      function imprimirMatriz() {
        var rows = snapshotMatriz();
        var win = window.open('', '_blank');
        if (!win) { UI.Toast.error('Nao foi possivel abrir a janela de impressao.'); return; }
        var html = '<html><head><title>Matriz filtrada</title><style>'
          + 'body{font-family:Arial,sans-serif;padding:22px;color:#111;}h1{font-size:20px;margin:0 0 8px;}'
          + 'p{margin:0 0 14px;color:#555;font-size:12px;}table{width:100%;border-collapse:collapse;font-size:10.5px;}'
          + 'th,td{border:1px solid #ddd;padding:5px;text-align:left;}th{background:#f3f4f6;}'
          + '</style></head><body><h1>Matriz Geral</h1><p>Recorte atual: ' + rows.length + ' item(ns)</p>'
          + '<table><thead><tr><th>Segmento</th><th>Setor</th><th>Filial</th><th>Indicador</th><th>Competencia</th><th>Resultado</th><th>Faixa</th><th>Pontos</th><th>Evolucao</th></tr></thead><tbody>'
          + rows.map(function (r) {
            return '<tr><td>' + E(r.segmento) + '</td><td>' + E(r.setor) + '</td><td>' + E(r.filial) + '</td><td>' + E(r.indicador) + '</td><td>' + E(r.competencia || '-') + '</td><td>' + E(r.resultado ? r.resultado + ' ' + r.unidade : '-') + '</td><td>' + E(r.faixa || '-') + '</td><td>' + E(r.pontos) + '</td><td>' + E(r.evolucao || '-') + '</td></tr>';
          }).join('')
          + '</tbody></table></body></html>';
        win.document.open();
        win.document.write(html);
        win.document.close();
        win.focus();
        setTimeout(function () { win.print(); }, 250);
      }

      function abrirPlanoMassa() {
        var rows = snapshotMatriz();
        if (rows.length === 0) { UI.Toast.warning('Sem dados no recorte atual.'); return; }
        UI.Modal.open({
          title: 'Plano em massa da matriz',
          size: 'modal-lg',
          body: '<div style="display:flex;flex-direction:column;gap:12px;">'
            + '<div class="card card-sm"><div class="card-title">Recorte atual</div><div class="text-xs text-muted">' + rows.length + ' item(ns) filtrado(s). Os planos respeitam segmento, setor, filial e indicador.</div></div>'
            + '<div class="form-group"><label class="form-label">Como criar?</label><select class="form-control" id="pm-tipo"><option value="consolidado">Um plano consolidado</option><option value="indicador">Planos separados por indicador</option><option value="filial">Planos separados por filial</option></select></div>'
            + '<div class="form-group"><label class="form-label">O que fazer?</label><input class="form-control" id="pm-oque" value="Acompanhar recorte filtrado da matriz"/></div>'
            + '<div class="form-group"><label class="form-label">Por que?</label><input class="form-control" id="pm-porque" value="Plano gerado a partir da matriz filtrada"/></div>'
            + '<div class="grid-2"><div class="form-group"><label class="form-label">Quem?</label><input class="form-control" id="pm-quem" placeholder="Responsavel"/></div><div class="form-group"><label class="form-label">Prazo</label><input type="date" class="form-control" id="pm-prazo" value="' + Utils.today() + '"/></div></div>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="pm-close">Fechar</button><button class="btn btn-primary" id="pm-save">Criar planos</button>'
        });
        setTimeout(function () {
          document.getElementById('pm-close').onclick = function () { UI.Modal.close(); };
          document.getElementById('pm-save').onclick = function () {
            var tipo = document.getElementById('pm-tipo').value;
            var grupos = {};
            rows.forEach(function (r) {
              var key = tipo === 'consolidado' ? 'consolidado' : (tipo === 'filial' ? [r.filialId, r.segmentoKey, r.setorKey].join('|') : [r.indicadorId, r.segmentoKey, r.setorKey].join('|'));
              grupos[key] = grupos[key] || [];
              grupos[key].push(r);
            });
            var all = Store.getArray('planos');
            var criados = [];
            Object.keys(grupos).forEach(function (key) {
              var itens = grupos[key];
              var base = itens[0];
              var plano = {
                id: Utils.uid(),
                filialId: tipo === 'filial' ? base.filialId : '',
                segmento: base.segmentoKey,
                setor: base.setorKey,
                indicadorId: tipo === 'indicador' ? base.indicadorId : '',
                oque: document.getElementById('pm-oque').value,
                porque: document.getElementById('pm-porque').value,
                como: 'Analisar os itens do recorte filtrado e definir acoes por prioridade.',
                quem: document.getElementById('pm-quem').value,
                responsavel: document.getElementById('pm-quem').value,
                prazo: document.getElementById('pm-prazo').value,
                status: 'aberto',
                atividades: [],
                comentarios: [],
                criadoEm: Utils.isoNow(),
                atualizadoEm: Utils.isoNow(),
                contextoPlano: {
                  origem: 'matriz-massa',
                  motivo: document.getElementById('pm-porque').value,
                  agrupamento: tipo,
                  indicadorId: tipo === 'indicador' ? base.indicadorId : '',
                  indicadorNome: tipo === 'indicador' ? base.indicador : '',
                  filialId: tipo === 'filial' ? base.filialId : '',
                  filialNome: tipo === 'filial' ? base.filial : '',
                  itens: itens
                }
              };
              all.push(plano);
              criados.push(plano);
            });
            Store.setArray('planos', all);
            UI.Modal.close();
            UI.Toast.success(Object.keys(grupos).length + ' plano(s) criado(s).');
            Utils.abrirPlanoCriado(criados);
          };
        }, 0);
      }

      function opcoesIndicadoresFiltro() {
        var segsAtivos = SEGS_DEF.map(function (s) { return s.v; }).filter(function (s) { return filtroSegs[s]; });
        return Store.getArray('indicadores').filter(function (ind) {
          return ind.ativo && ind.tipo !== 'auxiliar'
            && segsAtivos.indexOf(ind.segmento) >= 0
            && (filtroSetor === '' || ind.setor === filtroSetor);
        }).sort(function (a, b) { return a.nome > b.nome ? 1 : -1; });
      }

      function opcoesFiliaisFiltro() {
        var segsAtivos = SEGS_DEF.map(function (s) { return s.v; }).filter(function (s) { return filtroSegs[s]; });
        return Store.getArray('filiais').filter(function (f) {
          if (!f.ativo || !f.segmentos) return false;
          return segsAtivos.some(function (seg) { return f.segmentos.indexOf(seg) >= 0; });
        }).sort(function (a, b) { return a.nome > b.nome ? 1 : -1; });
      }

      function abrirFiltroSelecao(tipo) {
        var isIndicador = tipo === 'indicador';
        var titulo = isIndicador ? 'Selecionar indicadores' : 'Selecionar filiais';
        var opcoes = isIndicador ? opcoesIndicadoresFiltro() : opcoesFiliaisFiltro();
        var map = isIndicador ? filtroIndicadores : filtroFiliais;
        var buscaId = isIndicador ? 'mf-busca-ind' : 'mf-busca-fil';
        var listaId = isIndicador ? 'mf-lista-ind' : 'mf-lista-fil';
        function itemTexto(item) {
          if (isIndicador) return item.nome + ' | ' + Utils.labelSegmento(item.segmento) + ' | ' + Utils.labelSetor(item.setor);
          return item.nome + (item.conta ? ' | ' + item.conta : '');
        }
        function renderItens(txt) {
          var b = String(txt || '').toLowerCase();
          var lista = opcoes.filter(function (item) {
            return itemTexto(item).toLowerCase().indexOf(b) >= 0;
          });
          var el = document.getElementById(listaId);
          if (!el) return;
          el.innerHTML = lista.length === 0
            ? '<div class="text-sm text-muted" style="padding:10px;">Nenhum item encontrado.</div>'
            : lista.map(function (item) {
              return '<label class="matriz-select-option"><input type="checkbox" class="mf-check" value="' + item.id + '"' + (map[item.id] ? ' checked' : '') + '/><span>' + E(itemTexto(item)) + '</span></label>';
            }).join('');
          el.querySelectorAll('.mf-check').forEach(function (chk) {
            chk.onchange = function () {
              if (chk.checked) map[chk.value] = true;
              else delete map[chk.value];
            };
          });
        }
        UI.Modal.open({
          title: titulo,
          size: 'modal-lg',
          body: '<div class="matriz-select-modal">'
            + '<input type="search" class="form-control" id="' + buscaId + '" placeholder="Buscar..."/>'
            + '<div class="matriz-select-actions"><button type="button" class="btn btn-secondary btn-sm" id="mf-all">Selecionar todos</button><button type="button" class="btn btn-secondary btn-sm" id="mf-clear">Limpar</button></div>'
            + '<div class="matriz-select-list" id="' + listaId + '"></div>'
            + '</div>',
          footer: '<button class="btn btn-secondary" id="mf-close">Fechar</button><button class="btn btn-primary" id="mf-apply">Aplicar</button>'
        });
        setTimeout(function () {
          renderItens('');
          document.getElementById(buscaId).oninput = function () { renderItens(this.value); };
          document.getElementById('mf-all').onclick = function () {
            opcoes.forEach(function (item) { map[item.id] = true; });
            renderItens(document.getElementById(buscaId).value);
          };
          document.getElementById('mf-clear').onclick = function () {
            opcoes.forEach(function (item) { delete map[item.id]; });
            renderItens(document.getElementById(buscaId).value);
          };
          document.getElementById('mf-close').onclick = function () { UI.Modal.close(); };
          document.getElementById('mf-apply').onclick = function () { UI.Modal.close(); draw(); };
        }, 0);
      }

      // ── Renderizar uma matriz (segmento × filiais) ────
      function renderMatriz(seg, setor) {
        var indicadores = getIndicadoresVisiveis(seg).filter(function (i) {
          return setor === '' || i.setor === setor;
        });
        // Sem indicadores ativos para este segmento/setor: não renderiza bloco
        if (indicadores.length === 0) return '';

        var filiais = getFiliaisVisiveis(seg);
        var planos = Store.getArray('planos');
        var vinculos = Store.getArray('planoVinculos');

        var setorLabel = setor === '' ? '' : (setor === 'vendas' ? ' — Vendas' : ' — Pós-Vendas');
        var titulo = ({caminhoes:'Caminhões',onibus:'Ônibus',vans:'Vans'})[seg] + setorLabel;

        // ── Sem filiais cadastradas: exibe estrutura de indicadores sem dados ──
        if (filiais.length === 0) {
          var semFiliaisRows = indicadores.map(function (ind) {
            return '<tr>'
              + '<td class="matriz-td-ind">'
              + '<div class="matriz-ind-nome" data-indid="' + ind.id + '">' + E(ind.nome) + '</div>'
              + '</td>'
              + '<td class="matriz-td-val sem-dados"><div class="matriz-empty-card">&mdash;</div></td>'
              + '</tr>';
          }).join('');
          return '<div class="matriz-wrap">'
            + '<div class="matriz-titulo-wrap">'
            + '<div class="matriz-titulo">' + titulo
            + ' <span class="matriz-titulo-count">(' + indicadores.length + ' indicadores)</span></div>'
            + '<button type="button" class="btn btn-ghost btn-sm matriz-toggle" title="Expandir/Recolher" style="margin-left:auto;">&#9662;</button>'
            + '</div>'
            + '<div class="matriz-body">'
            + '<div class="matriz-empty-note">Nenhuma filial cadastrada para este segmento.</div>'
            + '<div class="matriz-table-scroll">'
            + '<table class="matriz-table"><thead><tr>'
            + '<th class="matriz-th-ind">Indicador</th>'
            + '<th class="matriz-th-empty">Sem filiais</th>'
            + '</tr></thead><tbody>' + semFiliaisRows + '</tbody></table>'
            + '</div></div></div>';
        }

        var thead = '<tr>'
          + '<th class="matriz-th-ind">Indicador</th>'
          + filiais.map(function (f) {
              return '<th class="matriz-th-filial" data-filid="' + f.id + '" title="' + E(nomeFilialMatriz(f)) + '">'
                + '<div class="matriz-col-head"><span class="matriz-col-name">' + E(nomeFilialHeader(f)) + '</span>'
                + (f.conta ? '<span class="matriz-filial-conta">' + E(f.conta) + '</span>' : '')
                + '</div></th>';
            }).join('')
          + '</tr>';

        var tbody = indicadores.map(function (ind) {
          var faixasOrd = ordenarFaixas(ind);
          var faixaChips = faixasOrd.map(function (f, i) {
            var key = 'faixa-' + Math.min(i + 1, 5);
            var cor = Utils.corFaixa(key);
            return '<span class="matriz-faixa-chip matriz-faixa-chip-' + key + '" title="' + E(f.label || f.faixa || '') + '" style="background:' + cor.bg + ';color:' + cor.text + ';border-color:' + cor.border + ';">' + textoLimiteFaixa(ind, faixasOrd, i) + '</span>';
          }).join('');
          return '<tr class="matriz-row" data-indid="' + ind.id + '">'
            + '<td class="matriz-td-ind">'
            + '<div class="matriz-ind-nome" data-indid="' + ind.id + '">' + E(ind.nome) + '</div>'
            + (faixaChips ? '<div class="matriz-ind-faixas">' + faixaChips + '</div>' : '')
            + '</td>'
            + filiais.map(function (f) {
                var ultimo = getUltimo(f.id, ind.id);
                var diff   = calcDiff(f.id, ind.id);
                var planoMeta = estadoPlanoCelula(ind, f, planos, vinculos);
                if (!ultimo) {
                  var metaVazia = {severidade:'empty', planoState:planoMeta.state};
                  var dimVazia = correspondeFiltroVisual(metaVazia) ? '' : ' matriz-status-dimmed';
                  return '<td class="matriz-td-val sem-dados" data-indid="' + ind.id + '" data-filid="' + f.id + '" data-plan-state="' + planoMeta.state + '"><div class="matriz-empty-card' + dimVazia + '">&mdash;<span class="matriz-plan-icon ' + planoMeta.state + '" title="' + E(planoMeta.label) + '"></span></div></td>';
                }
                var calcCel  = Utils.calcPontuacao(ultimo.resultado, ind);
                var fc       = classeFaixa(ind, ultimo.resultado);
                var anomalia = detectarAnomalia(ind, ultimo.resultado);
                var metaCel = {severidade:severidadeCelula(fc, anomalia), planoState:planoMeta.state};
                var dimClass = correspondeFiltroVisual(metaCel) ? '' : ' matriz-status-dimmed';
                // Mantém valor original sempre; apenas adiciona flag visual se suspeito
                var statusClass = classeStatusCard(fc);
                var iconTitle = anomalia ? ' title="Valor suspeito: ' + E(anomalia) + '"' : '';
                return '<td class="matriz-td-val ' + fc + (anomalia ? ' anomalia-suspeita' : '') + '" data-indid="' + ind.id + '" data-filid="' + f.id + '" data-plan-state="' + planoMeta.state + '" data-severity="' + metaCel.severidade + '">'
                  + '<div class="matriz-status-card ' + statusClass + dimClass + '">'
                  + '<div class="matriz-kpi-main">'
                  + '<span class="matriz-status-icon"' + iconTitle + '>' + iconeStatus(fc, anomalia) + '</span>'
                  + '<span class="matriz-val-resultado">' + fmtValor(ultimo.resultado) + ' <span class="matriz-val-unidade">' + E(ind.unidade) + '</span></span>'
                  + '</div>'
                  + '<div class="matriz-val-pontos">' + fmtPontos(calcCel.pontos != null ? calcCel.pontos : ultimo.pontos) + ' pts ' + setaHtml(diff) + '</div>'
                  + '<span class="matriz-plan-icon ' + planoMeta.state + '" title="' + E(planoMeta.label) + '"></span>'
                  + '</div>'
                  + '</td>';
              }).join('')
            + '</tr>';
        }).join('');

        return '<div class="matriz-wrap">'
          + '<div class="matriz-titulo-wrap">'
          + '<div class="matriz-titulo-bloco"><div class="matriz-titulo">' + titulo
          + ' <span class="matriz-titulo-count">(' + filiais.length + ' filiai(s))</span></div>'
          + '<div class="matriz-titulo-meta">Status, evolução e planos.</div></div>'
          + '<button type="button" class="btn btn-ghost btn-sm matriz-toggle" title="Expandir/Recolher" style="margin-left:auto;">&#9662;</button>'
          + '</div>'
          + '<div class="matriz-body">'
          + '<div class="matriz-table-scroll">'
          + '<table class="matriz-table"><thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table>'
          + '</div></div></div>';
      }

      // ── CSV Export ────────────────────────────────────
      function exportCSV() {
        var rows = snapshotMatriz();
        if (rows.length === 0) { UI.Toast.warning('Sem dados para exportar.'); return; }
        Utils.exportCSV('matriz-filtrada.csv', rows, [
          {key:'segmento',label:'Segmento'},
          {key:'setor',label:'Setor'},
          {key:'filial',label:'Filial'},
          {key:'conta',label:'Conta'},
          {key:'indicador',label:'Indicador'},
          {key:'competencia',label:'Competencia'},
          {key:'resultado',label:'Resultado'},
          {key:'unidade',label:'Unidade'},
          {key:'faixa',label:'Faixa'},
          {key:'pontos',label:'Pontos'},
          {key:'evolucao',label:'Evolucao'}
        ]);
      }

      function exportCSVAntigo() {
        var segsAtivos = SEGS_DEF.map(function (s) { return s.v; }).filter(function (s) { return filtroSegs[s]; });
        var rows = [];
        segsAtivos.forEach(function (seg) {
          var inds = Store.getArray('indicadores').filter(function (i) {
            return i.ativo && i.segmento === seg && i.tipo !== 'auxiliar'
              && (filtroSetor === '' || i.setor === filtroSetor);
          });
          var fils = Store.getArray('filiais').filter(function (f) {
            return f.ativo && f.segmentos && f.segmentos.indexOf(seg) >= 0;
          });
          inds.forEach(function (ind) {
            var row = {segmento: seg, indicador: ind.nome};
            fils.forEach(function (f) {
              var u = getUltimo(f.id, ind.id);
              row[f.nome] = u ? String(u.resultado) : '—';
            });
            rows.push(row);
          });
        });
        if (rows.length === 0) { UI.Toast.warning('Sem dados para exportar.'); return; }
        var filNomes = Store.getArray('filiais').filter(function (f) { return f.ativo; }).map(function (f) { return f.nome; });
        var cols = [{key:'segmento',label:'Segmento'},{key:'indicador',label:'Indicador'}]
          .concat(filNomes.map(function (n) { return {key:n,label:n}; }));
        Utils.exportCSV('matriz.csv', rows, cols);
      }

      // ── Draw principal ────────────────────────────────
      function draw() {
        var segsAtivos = SEGS_DEF.map(function (s) { return s.v; }).filter(function (s) { return filtroSegs[s]; });

        var segPills = SEGS_DEF.map(function (b) {
          return '<button class="pill-btn' + (filtroSegs[b.v] ? ' active' : '') + '" data-seg="' + b.v + '">' + b.l + '</button>';
        }).join('');

        var setorPills = [
          {v:'',l:'Todos'},{v:'vendas',l:'Vendas'},{v:'pos-vendas',l:'Pós-Vendas'}
        ].map(function (b) {
          return '<button class="pill-btn' + (filtroSetor === b.v ? ' active' : '') + '" data-setor="' + b.v + '">' + b.l + '</button>';
        }).join('');

        var matrizes = segsAtivos.map(function (seg) { return renderMatriz(seg, filtroSetor); }).join('');
        if (!matrizes.trim()) {
          matrizes = UI.emptyState({icon:'⊡', title:'Nenhum indicador ativo', desc:'Nenhum indicador ativo encontrado para os filtros selecionados.'});
        }

        container.innerHTML = '<div class="matriz-page">'
          + '<section class="matriz-page-head"><div><h1>Matriz Geral</h1><p>Indicadores por filial.</p></div><aside class="matriz-page-side"><span class="filter-label">Filtros</span><div>Destaque sem ocultar a grade.</div></aside></section>'
          + '<section class="matriz-toolbar">'
          + '<div class="matriz-toolbar-left">'
          + '<div class="pill-group" style="margin:0;">' + segPills + '</div>'
          + '<div class="pill-group" style="margin:0;">' + setorPills + '</div>'
          + '<div class="matriz-search-filters">'
          + '<label><span>Indicadores</span><button type="button" class="filter-control matriz-select-trigger" id="matriz-f-ind">' + (temSelecao(filtroIndicadores) ? totalSelecao(filtroIndicadores) + ' selecionado(s)' : 'Todos') + '</button></label>'
          + '<label><span>Filiais</span><button type="button" class="filter-control matriz-select-trigger" id="matriz-f-fil">' + (temSelecao(filtroFiliais) ? totalSelecao(filtroFiliais) + ' selecionada(s)' : 'Todas') + '</button></label>'
          + '<button type="button" class="btn btn-secondary btn-sm" id="matriz-f-clear">Limpar selecoes</button>'
          + '</div>'
          + '<div class="matriz-visual-filters">' + filtrosVisuaisHtml() + '</div>'
          + '</div>'
          + '<div class="matriz-actions"><button class="btn btn-secondary btn-sm" id="btn-exp">Excel</button><button class="btn btn-secondary btn-sm" id="btn-pdf">PDF</button><button class="btn btn-primary btn-sm" id="btn-plano-massa">Plano em massa</button></div>'
          + '</section>'
          + matrizes
          + '<div class="matriz-legend"><span class="matriz-legend-item"><span class="matriz-dot critical"></span>Critico</span><span class="matriz-legend-item"><span class="matriz-dot warning"></span>Atencao</span><span class="matriz-legend-item"><span class="matriz-dot good"></span>Em meta</span><span class="matriz-legend-item"><span class="matriz-dot empty"></span>Sem dado</span><span class="matriz-legend-item"><span class="matriz-plan-marker active"></span>Plano em andamento</span><span class="matriz-legend-item"><span class="matriz-plan-marker done"></span>Plano concluido</span><span class="matriz-legend-item"><span class="matriz-plan-marker none"></span>Sem plano</span></div>'
          + '</div>';

        container.querySelector('#btn-exp').onclick = exportCSV;
        container.querySelector('#btn-pdf').onclick = imprimirMatriz;
        container.querySelector('#btn-plano-massa').onclick = abrirPlanoMassa;
        container.querySelector('#matriz-f-ind').onclick = function () { abrirFiltroSelecao('indicador'); };
        container.querySelector('#matriz-f-fil').onclick = function () { abrirFiltroSelecao('filial'); };
        container.querySelector('#matriz-f-clear').onclick = function () {
          filtroIndicadores = {};
          filtroFiliais = {};
          draw();
        };

        // Segment pills — toggle multi-select (ao menos um deve estar ativo)
        container.querySelectorAll('[data-seg]').forEach(function (btn) {
          btn.onclick = function () {
            var s = btn.dataset.seg;
            filtroSegs[s] = !filtroSegs[s];
            var any = SEGS_DEF.some(function (d) { return filtroSegs[d.v]; });
            if (!any) filtroSegs[s] = true;
            draw();
          };
        });

        // Setor pills
        container.querySelectorAll('[data-setor]').forEach(function (btn) {
          btn.onclick = function () { filtroSetor = btn.dataset.setor; draw(); };
        });

        container.querySelectorAll('[data-mfilter]').forEach(function (btn) {
          btn.onclick = function () {
            toggleFiltroVisual(btn.dataset.mfilter);
            draw();
          };
        });

        // Células de resultado → popup
        container.querySelectorAll('.matriz-td-val').forEach(function (td) {
          td.onclick = function () {
            var indId = td.dataset.indid, filId = td.dataset.filid;
            var ind = Store.getArray('indicadores').find(function (i) { return i.id === indId; });
            var fil = Store.getArray('filiais').find(function (f) { return f.id === filId; });
            if (!ind || !fil) return;
            abrirPopup(ind, fil, getUltimo(fil.id, ind.id), calcDiff(fil.id, ind.id));
          };
        });

        function limparHoverMatriz() {
          container.querySelectorAll('.matriz-hover-row,.matriz-hover-col,.matriz-hover-cell').forEach(function (el) {
            el.classList.remove('matriz-hover-row');
            el.classList.remove('matriz-hover-col');
            el.classList.remove('matriz-hover-cell');
          });
        }

        container.querySelectorAll('.matriz-td-val').forEach(function (td) {
          td.onmouseenter = function () {
            limparHoverMatriz();
            var row = td.closest('tr');
            var bloco = td.closest('.matriz-wrap');
            var th = bloco ? bloco.querySelector('.matriz-th-filial[data-filid="' + td.dataset.filid + '"]') : null;
            if (row) row.classList.add('matriz-hover-row');
            if (th) th.classList.add('matriz-hover-col');
            td.classList.add('matriz-hover-cell');
          };
          td.onmouseleave = limparHoverMatriz;
        });

        // Cabeçalho de filial → navegar para filial
        container.querySelectorAll('.matriz-th-filial').forEach(function (th) {
          th.onclick = function () { Router.goto('filiais', th.dataset.filid); };
        });

        // Nome do indicador → navegar para indicadores
        container.querySelectorAll('.matriz-ind-nome').forEach(function (el) {
          el.onclick = function (e) {
            var ind = Store.getArray('indicadores').find(function (i) { return i.id === el.dataset.indid; });
            e.stopPropagation();
            irParaIndicador(ind, null);
          };
        });

        // Expand/collapse por bloco de segmento
        container.querySelectorAll('.matriz-titulo-wrap').forEach(function (wrap) {
          wrap.onclick = function (e) {
            if (e.target.closest('.matriz-toggle')) return;
            var mw = wrap.closest('.matriz-wrap');
            if (mw) mw.classList.toggle('collapsed');
          };
        });
        container.querySelectorAll('.matriz-toggle').forEach(function (btn) {
          btn.onclick = function (e) {
            e.stopPropagation();
            var mw = btn.closest('.matriz-wrap');
            if (mw) mw.classList.toggle('collapsed');
          };
        });
      }

      draw();
    }
  };
})();
