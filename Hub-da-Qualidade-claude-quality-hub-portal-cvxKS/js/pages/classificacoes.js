// =====================================================
// CLASSIFICAÇÕES — ranking por segmento
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['classificacoes'] = {
    render: function (container) {
      var filtroSeg = '';
      var E = Utils.esc;
      var SEGS = [
        {v:'caminhoes', l:'Caminhões', i:'🚛'},
        {v:'onibus',    l:'Ônibus',    i:'🚌'},
        {v:'vans',      l:'Vans',      i:'🚐'}
      ];

      // Último resultado com fallback em lançamentos
      function getUltimo(filialId, indicadorId) {
        var hist = Utils.historicoIndicador(filialId, indicadorId);
        if (hist.length > 0) return hist[hist.length - 1];
        var lancs = Store.getArray('lancamentos')
          .filter(function (l) { return l.filialId === filialId && l.indicadorId === indicadorId; })
          .sort(function (a, b) { return a.competencia > b.competencia ? -1 : 1; });
        return lancs.length > 0 ? lancs[0] : null;
      }

      // Soma de pontos por segmento (exclui pré-requisitos)
      function calcPontos(filialId, segmento) {
        var indicadores = Store.getArray('indicadores').filter(function (ind) {
          return ind.ativo && ind.segmento === segmento && ind.tipo !== 'pre-requisito';
        });
        var total = 0;
        indicadores.forEach(function (ind) {
          var entry = getUltimo(filialId, ind.id);
          if (entry) total += (Utils.calcPontuacao(entry.resultado, ind).pontos || 0);
        });
        return Math.round(total * 10) / 10;
      }

      function calcClass(pontos) {
        var minPts = ((Store.getConfig().parametros || {}).pontuacaoMinimaClassificacao) || 60;
        if (pontos < minPts) return {label:'Fora da Classificação', classe:'class-none', emoji:'✗'};
        if (pontos >= 86) return {label:'Ouro',             classe:'class-ouro',   emoji:'🥇'};
        if (pontos >= 76) return {label:'Prata',            classe:'class-prata',  emoji:'🥈'};
        if (pontos >= 66) return {label:'Bronze',           classe:'class-bronze', emoji:'🥉'};
        return              {label:'Sem Classificação',  classe:'class-none',   emoji:'—'};
      }

      // Card de resumo do segmento
      function renderSummaryCard(seg, filiais) {
        var filiaisSeg = filiais.filter(function (f) {
          return f.segmentos && f.segmentos.indexOf(seg.v) >= 0;
        });
        var counts = {ouro:0, prata:0, bronze:0, none:0};
        filiaisSeg.forEach(function (f) {
          var c = calcClass(calcPontos(f.id, seg.v));
          if (c.classe === 'class-ouro')   counts.ouro++;
          else if (c.classe === 'class-prata')  counts.prata++;
          else if (c.classe === 'class-bronze') counts.bronze++;
          else counts.none++;
        });
        return '<div class="class-summary-card">'
          + '<div style="font-weight:700;font-size:0.9rem;margin-bottom:10px;">' + seg.i + ' ' + seg.l + '</div>'
          + '<div style="font-size:0.82rem;display:flex;flex-direction:column;gap:5px;">'
          + '<div><span class="badge class-ouro"   style="font-size:0.72rem;">🥇 Ouro</span>   <strong>' + counts.ouro + '</strong></div>'
          + '<div><span class="badge class-prata"  style="font-size:0.72rem;">🥈 Prata</span>  <strong>' + counts.prata + '</strong></div>'
          + '<div><span class="badge class-bronze" style="font-size:0.72rem;">🥉 Bronze</span> <strong>' + counts.bronze + '</strong></div>'
          + '<div><span class="badge class-none"   style="font-size:0.72rem;">—  Sem Class.</span> <strong>' + counts.none + '</strong></div>'
          + '</div></div>';
      }

      // Pódio + lista de ranking de um segmento
      function renderRanking(seg, filiais) {
        var filiaisSeg = filiais.filter(function (f) {
          return f.segmentos && f.segmentos.indexOf(seg.v) >= 0;
        });
        if (filiaisSeg.length === 0) return '';

        var ranking = filiaisSeg.map(function (f) {
          var pts = calcPontos(f.id, seg.v);
          return {filial: f, pontos: pts, cls: calcClass(pts)};
        }).sort(function (a, b) { return b.pontos - a.pontos; });

        // Pódio (top 3): order silver | gold | bronze
        var ORDER = [1, 0, 2];
        var MEDAL_ICONS = ['🥇', '🥈', '🥉'];
        var HEIGHTS = ['90px', '120px', '70px'];
        var GOLD_BORDER = 'rgba(245,158,11,0.5)';
        var GOLD_BG = 'rgba(245,158,11,0.1)';
        var GOLD_COLOR = '#f59e0b';

        var podioHtml = '<div style="display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:20px 0 24px;">';
        ORDER.forEach(function (idx) {
          var r = ranking[idx];
          if (!r) { podioHtml += '<div style="flex:1;max-width:190px;"></div>'; return; }
          var isGold = idx === 0;
          var borderColor = isGold ? GOLD_BORDER : 'var(--border)';
          var baseColor = isGold ? GOLD_BG : 'var(--bg-surface-alt)';
          var posColor = isGold ? GOLD_COLOR : 'var(--text-muted)';
          podioHtml += '<div style="flex:1;max-width:190px;display:flex;flex-direction:column;align-items:center;">'
            + '<div style="width:100%;background:var(--bg-surface);border:1px solid ' + borderColor + ';border-radius:12px 12px 0 0;padding:14px 10px 12px;text-align:center;box-sizing:border-box;' + (isGold ? 'box-shadow:0 0 18px rgba(245,158,11,0.15);' : '') + '">'
            + '<div style="font-size:1.5rem;margin-bottom:6px;">' + MEDAL_ICONS[idx] + '</div>'
            + '<div style="font-weight:700;font-size:0.82rem;color:var(--text);margin-bottom:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" class="class-filial-link" data-filid="' + r.filial.id + '">' + E(r.filial.nome) + '</div>'
            + '<div style="font-size:1.05rem;font-weight:800;color:' + (isGold ? GOLD_COLOR : 'var(--text)') + ';margin-bottom:6px;">' + r.pontos + ' pts</div>'
            + '<span class="badge ' + r.cls.classe + '" style="font-size:0.72rem;">' + r.cls.label + '</span>'
            + '</div>'
            + '<div style="width:100%;height:' + HEIGHTS[idx] + ';background:' + baseColor + ';border:1px solid ' + borderColor + ';border-top:none;border-radius:0 0 6px 6px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;">'
            + '<span style="font-size:1.3rem;font-weight:800;color:' + posColor + ';">' + (idx + 1) + '°</span>'
            + '</div>'
            + '</div>';
        });
        podioHtml += '</div>';

        // Demais posições
        var restHtml = '';
        ranking.slice(3).forEach(function (r, i) {
          restHtml += '<div style="display:flex;align-items:center;gap:12px;padding:10px 14px;background:var(--bg-surface);border:1px solid var(--border);border-radius:8px;margin-bottom:6px;">'
            + '<span style="font-weight:700;color:var(--text-muted);min-width:26px;text-align:center;font-size:0.85rem;">' + (i + 4) + '°</span>'
            + '<span class="class-filial-link" style="font-weight:600;flex:1;" data-filid="' + r.filial.id + '">' + E(r.filial.nome) + '</span>'
            + '<span style="font-weight:700;font-size:0.88rem;">' + r.pontos + ' pts</span>'
            + '<span class="badge ' + r.cls.classe + '" style="font-size:0.72rem;">' + r.cls.emoji + ' ' + r.cls.label + '</span>'
            + '</div>';
        });

        return '<div class="card" style="padding:0;">'
          + '<div style="padding:14px 18px 10px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px;">'
          + '<span style="font-size:1.1rem;">' + seg.i + '</span>'
          + '<span style="font-weight:700;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">' + seg.l + '</span>'
          + '<span class="text-xs text-muted" style="margin-left:auto;">' + ranking.length + ' filiai(s)</span>'
          + '</div>'
          + '<div style="padding:0 16px 16px;">'
          + podioHtml
          + (restHtml ? '<div>' + restHtml + '</div>' : '')
          + '</div></div>';
      }

      function renderRankingPodio(seg, filiais) {
        var filiaisSeg = filiais.filter(function (f) {
          return f.segmentos && f.segmentos.indexOf(seg.v) >= 0;
        });
        if (filiaisSeg.length === 0) return '';

        var ranking = filiaisSeg.map(function (f) {
          var pts = calcPontos(f.id, seg.v);
          return {filial: f, pontos: pts, cls: calcClass(pts)};
        }).sort(function (a, b) { return b.pontos - a.pontos; });

        var grupos = [
          {k:'class-ouro', label:'Ouro', emoji:'Ouro', css:'class-ouro', altura:'130px', borda:'rgba(245,158,11,0.5)', bg:'rgba(245,158,11,0.1)'},
          {k:'class-prata', label:'Prata', emoji:'Prata', css:'class-prata', altura:'105px', borda:'rgba(148,163,184,0.55)', bg:'rgba(148,163,184,0.1)'},
          {k:'class-bronze', label:'Bronze', emoji:'Bronze', css:'class-bronze', altura:'82px', borda:'rgba(180,83,9,0.45)', bg:'rgba(180,83,9,0.1)'},
          {k:'class-none', label:'Nao classificados', emoji:'Sem classificacao', css:'class-none', altura:'64px', borda:'var(--border)', bg:'var(--bg-surface-alt)'}
        ];

        function renderFiliaisGrupo(lista) {
          if (lista.length === 0) {
            return '<div style="font-size:0.78rem;color:var(--text-muted);font-style:italic;text-align:center;padding:8px;">Nenhuma filial</div>';
          }
          return lista.map(function (r, idx) {
            return '<button type="button" class="class-filial-link" data-filid="' + r.filial.id + '" style="width:100%;display:flex;align-items:center;gap:8px;text-align:left;background:var(--bg-surface);border:1px solid var(--border);border-radius:8px;padding:8px 10px;margin-bottom:6px;cursor:pointer;">'
              + '<span style="font-size:0.72rem;font-weight:800;color:var(--text-muted);min-width:22px;">' + (idx + 1) + '&deg;</span>'
              + '<span style="flex:1;min-width:0;font-size:0.82rem;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + E(r.filial.nome) + '</span>'
              + '<span style="font-size:0.78rem;font-weight:800;white-space:nowrap;">' + r.pontos + ' pts</span>'
              + '</button>';
          }).join('');
        }

        var podioHtml = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:18px 0 6px;align-items:end;">';
        grupos.forEach(function (g) {
          var lista = ranking.filter(function (r) { return r.cls.classe === g.k; });
          podioHtml += '<div style="display:flex;flex-direction:column;justify-content:flex-end;min-height:260px;">'
            + '<div style="background:var(--bg-surface);border:1px solid ' + g.borda + ';border-radius:8px 8px 0 0;padding:12px 12px 10px;text-align:center;">'
            + '<div style="font-size:0.72rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:4px;">' + g.emoji + '</div>'
            + '<span class="badge ' + g.css + '" style="font-size:0.72rem;">' + g.label + '</span>'
            + '<div style="font-size:0.78rem;color:var(--text-muted);margin-top:6px;">' + lista.length + ' filial(is)</div>'
            + '</div>'
            + '<div style="height:' + g.altura + ';background:' + g.bg + ';border:1px solid ' + g.borda + ';border-top:none;display:flex;align-items:center;justify-content:center;font-size:1.05rem;font-weight:800;color:var(--text-muted);">'
            + g.label
            + '</div>'
            + '<div style="background:var(--bg-surface-alt);border:1px solid var(--border);border-top:none;border-radius:0 0 8px 8px;padding:8px;min-height:86px;">'
            + renderFiliaisGrupo(lista)
            + '</div>'
            + '</div>';
        });
        podioHtml += '</div>';

        return '<div class="card" style="padding:0;">'
          + '<div style="padding:14px 18px 10px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px;">'
          + '<span style="font-size:1.1rem;">' + seg.i + '</span>'
          + '<span style="font-weight:700;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">' + seg.l + '</span>'
          + '<span class="text-xs text-muted" style="margin-left:auto;">' + ranking.length + ' filiai(s)</span>'
          + '</div>'
          + '<div style="padding:0 16px 16px;">' + podioHtml + '</div>'
          + '</div>';
      }

      function draw() {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var segsMostrar = filtroSeg
          ? SEGS.filter(function (s) { return s.v === filtroSeg; })
          : SEGS;

        var pills = [{v:'',l:'Todos'}].concat(SEGS).map(function (b) {
          return '<button class="pill-btn' + (filtroSeg === b.v ? ' active' : '') + '" data-seg="' + b.v + '">'
            + (b.i ? b.i + ' ' : '') + b.l + '</button>';
        }).join('');

        var summaryCards = SEGS.map(function (s) { return renderSummaryCard(s, filiais); }).join('');
        var rankings = segsMostrar.map(function (s) { return renderRankingPodio(s, filiais); }).join('');

        container.innerHTML = '<div style="display:flex;flex-direction:column;gap:20px;">'
          + '<div>'
          + '<div class="pill-group">' + pills + '</div>'
          + '<div class="text-xs text-muted">Ouro ≥86 pts · Prata ≥76 pts · Bronze ≥66 pts · máx. 60 pts PV + 40 pts V por segmento</div>'
          + '</div>'
          + '<div class="class-summary-grid">' + summaryCards + '</div>'
          + rankings
          + '</div>';

        container.querySelectorAll('[data-seg]').forEach(function (btn) {
          btn.onclick = function () { filtroSeg = btn.dataset.seg; draw(); };
        });
        container.querySelectorAll('.class-filial-link').forEach(function (el) {
          el.onclick = function () { Router.goto('filiais', el.dataset.filid); };
        });
      }

      draw();
    }
  };
})();
