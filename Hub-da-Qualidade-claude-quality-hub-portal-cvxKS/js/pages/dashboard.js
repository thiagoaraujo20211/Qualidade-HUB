// =====================================================
// DASHBOARD
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages[''] = window.Pages['dashboard'] = {
    render: function (container) {
      var cfg  = Store.getConfig();
      var filiais    = Store.getArray('filiais').filter(function (f) { return f.ativo; });
      var indicadores= Store.getArray('indicadores');
      var lancs      = Store.getArray('lancamentos');
      var planos     = Store.getArray('planos');
      var alertas    = Store.getArray('alertas');
      var abertos    = planos.filter(function (p) { return p.status === 'aberto' || p.status === 'em-andamento'; });
      var naoVistos  = alertas.filter(function (a) { return !a.visto; });
      var recentes   = alertas.slice().sort(function (a,b) { return b.criadoEm > a.criadoEm ? 1 : -1; }).slice(0,5);

      var E = Utils.esc, fd = Utils.formatDate;

      function indicadorEhPercentual(ind) {
        return !!(ind && (ind.percentual === true || (ind.percentual !== false && ind.unidade === '%')));
      }

      function detectarAnomalia(ind, resultado) {
        if (!ind || resultado == null || isNaN(Number(resultado))) return '';
        resultado = Number(resultado);
        if (resultado < 0) return 'valor negativo';
        if (indicadorEhPercentual(ind) && resultado > 100) return 'percentual acima de 100%';
        if (indicadorEhPercentual(ind) && resultado > 150) return 'percentual fora do padrao';
        var faixas = (ind.faixas || []).filter(function (f) { return f.minimo != null && f.minimo > 0; });
        if (faixas.length > 0) {
          var minFaixa = faixas.reduce(function (m, f) { return Math.min(m, f.minimo); }, Infinity);
          if (resultado < minFaixa * 0.3) return 'valor inconsistente';
        }
        return '';
      }

      function ultimosLancamentos() {
        var map = {};
        lancs.forEach(function (l) {
          var key = l.filialId + '|' + l.indicadorId;
          if (!map[key] || (l.competencia || '') > (map[key].competencia || '')) map[key] = l;
        });
        return Object.keys(map).map(function (k) { return map[k]; });
      }

      function montarAlertasOperacionais() {
        var lista = [];
        alertas.forEach(function (a) {
          var fil = filiais.find(function (f) { return f.id === a.filialId; });
          lista.push({
            id: 'store-' + a.id,
            nivel: a.nivel || 'informativo',
            mensagem: a.mensagem || 'Alerta',
            detalhe: (fil ? fil.nome : 'Sistema') + ' · ' + fd(a.criadoEm),
            href: a.filialId ? '#/filiais/' + a.filialId : '#/alertas',
            indicadorId: a.indicadorId || '',
            filialId: a.filialId || '',
            visto: !!a.visto,
            ordem: a.criadoEm || ''
          });
        });
        ultimosLancamentos().forEach(function (l) {
          var ind = indicadores.find(function (i) { return i.id === l.indicadorId; });
          var fil = filiais.find(function (f) { return f.id === l.filialId; });
          if (!ind || !fil) return;
          if (ind.meta != null && Number(ind.meta) !== 0 && Number(l.resultado) < Number(ind.meta)) {
            lista.push({
              id: 'meta-' + l.id,
              nivel: 'atencao',
              mensagem: ind.nome + ' abaixo da meta',
              detalhe: fil.nome + ' · ' + Utils.formatCompetencia(l.competencia) + ' · ' + Utils.fmt(l.resultado, 1) + ' de ' + Utils.fmt(ind.meta, 1) + ' ' + (ind.unidade || ''),
              href: '#/indicadores/' + ind.id + '/' + fil.id,
              indicadorId: ind.id,
              filialId: fil.id,
              visto: false,
              ordem: l.competencia || ''
            });
          }
          var anomalia = detectarAnomalia(ind, l.resultado);
          if (anomalia) {
            lista.push({
              id: 'anom-' + l.id,
              nivel: 'critico',
              mensagem: ind.nome + ': ' + anomalia,
              detalhe: fil.nome + ' · ' + Utils.formatCompetencia(l.competencia) + ' · valor ' + Utils.fmt(l.resultado, 1) + ' ' + (ind.unidade || ''),
              href: '#/indicadores/' + ind.id + '/' + fil.id,
              indicadorId: ind.id,
              filialId: fil.id,
              visto: false,
              ordem: l.competencia || ''
            });
          }
        });
        planos.forEach(function (p) {
          if (!(p.status === 'aberto' || p.status === 'em-andamento')) return;
          if (!p.prazo) return;
          var hoje = Utils.today();
          var limite = new Date(hoje);
          limite.setDate(limite.getDate() + 7);
          var limiteIso = limite.toISOString().slice(0, 10);
          if (p.prazo <= limiteIso) {
            var fil = filiais.find(function (f) { return f.id === p.filialId; });
            lista.push({
              id: 'plano-' + p.id,
              nivel: p.prazo < hoje ? 'critico' : 'atencao',
              mensagem: p.prazo < hoje ? 'Plano vencido' : 'Plano proximo do vencimento',
              detalhe: (fil ? fil.nome : 'Filial') + ' · prazo ' + fd(p.prazo) + ' · ' + (p.oque || 'Plano de acao'),
              href: '#/planos',
              indicadorId: '',
              filialId: p.filialId || '',
              visto: false,
              ordem: p.prazo
            });
          }
        });
        return lista.sort(function (a, b) {
          var pn = { critico: 0, atencao: 1, informativo: 2 };
          if (pn[a.nivel] !== pn[b.nivel]) return pn[a.nivel] - pn[b.nivel];
          return (b.ordem || '') > (a.ordem || '') ? 1 : -1;
        });
      }

      var alertasHtml = recentes.length === 0
        ? '<div class="empty-state" style="padding:24px;"><div class="empty-icon" style="font-size:28px;">✅</div><div class="empty-title" style="font-size:13px;">Nenhum alerta</div></div>'
        : recentes.map(function (a) {
            var fil = filiais.find(function (f) { return f.id === a.filialId; });
            var dot = a.nivel === 'critico' ? 'red' : a.nivel === 'atencao' ? 'yellow' : 'green';
            return '<div class="card card-sm alerta-' + a.nivel + '" style="margin-bottom:6px;">'
              + '<div class="flex items-center gap-2">'
              + '<span class="status-dot ' + dot + '"></span>'
              + '<span style="font-size:12px;font-weight:500;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + E(a.mensagem) + '</span>'
              + (!a.visto ? '<span class="badge badge-danger" style="font-size:9px;flex-shrink:0;">Novo</span>' : '')
              + '</div>'
              + '<div class="text-xs text-muted mt-1">' + E(fil ? fil.nome : '—') + ' · ' + fd(a.criadoEm) + '</div>'
              + '</div>';
          }).join('');

      var alertasOperacionais = montarAlertasOperacionais();
      var alertasPendentes = alertasOperacionais.filter(function (a) { return !a.visto; }).length;
      var alertasCriticos = alertasOperacionais.filter(function (a) { return a.nivel === 'critico'; }).length;
      alertasHtml = alertasOperacionais.length === 0
        ? '<div class="empty-state dash-empty-state"><div class="empty-icon">OK</div><div class="empty-title">Nenhum alerta</div></div>'
        : alertasOperacionais.map(function (a) {
            var prioridade = a.nivel === 'critico' ? 'Crítico' : a.nivel === 'atencao' ? 'Atenção' : 'Info';
            var prioridadeClass = a.nivel === 'critico' ? 'alert-priority-critical' : a.nivel === 'atencao' ? 'alert-priority-warning' : 'alert-priority-info';
            var itemClass = a.nivel === 'critico' ? ' critical' : a.nivel === 'atencao' ? ' warning' : ' info';
            var detalhePartes = String(a.detalhe || '').split(' · ');
            var contexto = detalhePartes.slice(0, 2).join(' · ') || 'Sistema';
            var filialHref = a.filialId ? '#/filiais/' + a.filialId : '#/alertas';
            var indicadorHref = a.indicadorId && a.filialId ? '#/indicadores/' + a.indicadorId + '/' + a.filialId : '';
            var origemHref = a.href && a.href !== filialHref && a.href !== indicadorHref ? a.href : '';
            return '<div class="dash-alert-item alerta-' + a.nivel + itemClass + '">'
              + '<div class="dash-alert-main">'
              + '<div class="dash-alert-head">'
              + '<span class="dash-alert-priority ' + prioridadeClass + '">' + prioridade + '</span>'
              + '<span class="dash-alert-context">' + E(contexto) + '</span>'
              + '</div>'
              + '<div class="dash-alert-title">' + E(a.mensagem) + '</div>'
              + '<div class="dash-alert-meta">' + E(a.detalhe) + '</div>'
              + '<div class="dash-alert-actions">'
              + '<a href="' + filialHref + '" class="dash-alert-action">Filial</a>'
              + (indicadorHref ? '<a href="' + indicadorHref + '" class="dash-alert-action dash-alert-action-primary">Indicador</a>' : '')
              + (origemHref ? '<a href="' + origemHref + '" class="dash-alert-action">Origem</a>' : '')
              + '</div>'
              + '</div>'
              + '<div class="dash-alert-side">' + (!a.visto ? '<span class="dash-badge-novo">Novo</span>' : '') + '<span class="dash-alert-arrow">→</span></div>'
              + '</div>';
          }).join('');

      var tabelaHtml = filiais.map(function (f) {
        var lf = lancs.filter(function (l) { return l.filialId === f.id; });
        var at = lf.filter(function (l) { return l.atingiuMeta; }).length;
        var af = alertasOperacionais.filter(function (a) { return a.filialId === f.id && !a.visto; }).length;
        var pf = planos.filter(function (p) { return p.filialId === f.id && (p.status === 'aberto' || p.status === 'em-andamento'); }).length;
        var pct = lf.length > 0 ? Math.round(at / lf.length * 100) : 0;
        return '<tr>'
          + '<td><div class="dash-filial-cell"><strong>' + E(f.nome) + '</strong><span>Leitura operacional</span></div></td>'
          + '<td><span class="dash-table-metric">' + lf.length + '</span></td>'
          + '<td>' + (lf.length > 0 ? '<div class="dash-progress-cell"><div class="dash-progress-track"><div class="dash-progress-fill" style="width:' + pct + '%;"></div></div><span>' + at + '/' + lf.length + ' (' + pct + '%)</span></div>' : '<span class="text-muted">—</span>') + '</td>'
          + '<td>' + (af > 0 ? '<div class="dash-table-alert-cell"><span class="dash-count-badge">' + af + '</span><span class="dash-table-alert-note">' + (af >= 10 ? 'Crítico' : 'Ativo') + '</span></div>' : '<span class="dash-table-status dash-table-status-empty">—</span>') + '</td>'
          + '<td>' + (pf > 0 ? '<span class="dash-table-status dash-table-status-open">' + pf + ' abertos</span>' : '<span class="dash-table-status dash-table-status-empty">—</span>') + '</td>'
          + '<td><a href="#/filiais/' + f.id + '" class="dash-table-link">Ver →</a></td>'
          + '</tr>';
      }).join('');

      if (filiais.length === 0 && indicadores.length === 0 && lancs.length === 0) {
        container.innerHTML = UI.emptyState({ icon: '👋', title: 'Bem-vindo ao Hub da Qualidade', desc: 'Comece cadastrando filiais, indicadores e outros dados em <a href="#/configuracoes" class="text-link">⚙ Configurações</a>.' });
        return;
      }

      container.innerHTML = '<div class="dashboard-modern">'

        + '<div class="dashboard-headerbar">'
        + '<div class="dashboard-hero-copy">'
        + '<div class="dashboard-section-eyebrow">Dashboard</div>'
        + '<h1 class="dashboard-page-title">Visão Operacional</h1>'
        + '<div class="dashboard-page-subtitle">Alertas, planos e filiais em acompanhamento.</div>'
        + '<div class="dashboard-header-meta">'
        + '<span class="dashboard-meta-pill">Operação</span>'
        + '<span class="dashboard-meta-pill">' + filiais.length + ' filiais</span>'
        + '</div></div>'
        + '<aside class="dashboard-focus-card">'
        + '<div class="dashboard-focus-label">Prioridade</div>'
        + '<div class="dashboard-focus-title">' + (alertasPendentes > 0 ? 'Alertas em aberto' : 'Sem alertas pendentes') + '</div>'
        + '<div class="dashboard-focus-text">' + alertasPendentes + ' ocorrência(s), ' + alertasCriticos + ' crítica(s).</div>'
        + '</aside></div>'

        // Stat cards
        + '<div class="dash-kpi-grid">'
        + '<div class="dash-kpi-card"><div class="dash-kpi-info"><div class="dash-kpi-topline"><div class="dash-kpi-label">Filiais Ativas</div><span class="dash-kpi-state state-neutral">Monitoramento</span></div><div class="dash-value-row"><div class="dash-kpi-value">' + filiais.length + '</div><span class="dash-trend dash-trend-neutral">Estável</span></div><div class="dash-kpi-sub">Ativas</div></div><div class="dash-kpi-icon">&#127970;</div><div class="dash-kpi-footer">Em acompanhamento</div></div>'
        + '<div class="dash-kpi-card"><div class="dash-kpi-info"><div class="dash-kpi-topline"><div class="dash-kpi-label">Indicadores</div><span class="dash-kpi-state state-good">Ativos</span></div><div class="dash-value-row"><div class="dash-kpi-value">' + indicadores.filter(function(i){return i.ativo;}).length + '</div><span class="dash-trend dash-trend-positive">OK</span></div><div class="dash-kpi-sub">' + lancs.length + ' lançamentos</div></div><div class="dash-kpi-icon">&#128202;</div><div class="dash-kpi-footer">Base consolidada</div></div>'
        + '<div class="dash-kpi-card"><div class="dash-kpi-info"><div class="dash-kpi-topline"><div class="dash-kpi-label">Planos Abertos</div><span class="dash-kpi-state state-good">Controlado</span></div><div class="dash-value-row"><div class="dash-kpi-value">' + abertos.length + '</div><span class="dash-trend dash-trend-positive">' + abertos.length + '/' + planos.length + '</span></div><div class="dash-kpi-sub">' + (abertos.length === 0 ? 'Nenhum plano pendente no recorte atual' : 'Plano(s) exigindo acompanhamento') + '</div></div><div class="dash-kpi-icon">&#128221;</div><div class="dash-kpi-footer">' + (abertos.length === 0 ? 'Sem ação corretiva em aberto' : 'Ações corretivas em aberto') + '</div></div>'
        + '<div class="dash-kpi-card dash-kpi-alert"><div class="dash-kpi-info"><div class="dash-kpi-topline"><div class="dash-kpi-label">Alertas Operacionais</div><span class="dash-kpi-state state-danger">Prioridade alta</span></div><div class="dash-value-row"><div class="dash-kpi-value">' + alertasPendentes + '</div><span class="dash-trend dash-trend-negative">' + alertasCriticos + ' críticos</span></div><div class="dash-kpi-sub">' + alertasCriticos + ' alertas críticos</div></div><div class="dash-kpi-icon">&#128276;</div><div class="dash-kpi-footer">Concentração de desvios operacionais</div></div>'
        + '</div>'

        // Alertas + atalhos
        + '<div class="dash-middle-grid">'

        // Alertas
        + '<div class="dash-panel dash-alert-panel">'
        + '<div class="dash-panel-header"><div><div class="dash-panel-title">Alertas Recentes</div><div class="dash-panel-subtitle">' + alertasOperacionais.length + ' alerta(s)</div></div><div class="dash-panel-header-actions"><div class="dashboard-highlight">Prioridade</div><a href="#/alertas" class="dash-panel-link">Ver alertas →</a></div></div>'
        + '<div class="dash-alert-list"><div class="dash-alert-toolbar"><span>Mais recentes</span><span>Clicáveis</span></div>' + alertasHtml + '</div>'
        + '</div>'

        // Atalhos + obs
        + '<div class="dash-side-stack">'
        + '<div class="dash-panel dash-quick-panel">'
        + '<div class="dash-panel-title">Ações Rápidas</div><div class="dash-panel-subtitle">Atalhos</div>'
        + '<div class="dash-quick-toolbar"><span>Prioridade</span><span>Rotinas</span></div>'
        + '<div class="dash-quick-grid">'
        + '<a href="#/indicadores" class="dash-quick-link dash-quick-link-primary"><span class="dash-quick-icon">&#128202;</span><span class="dash-quick-copy"><strong>Indicadores</strong><small>Análise e acompanhamento</small></span></a>'
        + '<a href="#/filiais" class="dash-quick-link dash-quick-link-primary"><span class="dash-quick-icon">&#127970;</span><span class="dash-quick-copy"><strong>Filiais</strong><small>Visão por unidade</small></span></a>'
        + '<a href="#/matriz" class="dash-quick-link"><span class="dash-quick-icon">&#9635;</span><span class="dash-quick-copy"><strong>Matriz</strong><small>Leitura consolidada</small></span></a>'
        + '<a href="#/planos" class="dash-quick-link"><span class="dash-quick-icon">&#128221;</span><span class="dash-quick-copy"><strong>Planos</strong><small>Acompanhamento de ações</small></span></a>'
        + '<a href="#/reuniao" class="dash-quick-link"><span class="dash-quick-icon">&#128197;</span><span class="dash-quick-copy"><strong>Reunião</strong><small>Registro e cronograma</small></span></a>'
        + '<a href="#/importacoes" class="dash-quick-link"><span class="dash-quick-icon">&#11014;</span><span class="dash-quick-copy"><strong>Importar</strong><small>Entrada de arquivos</small></span></a>'
        + '</div>'
        + '<div class="dash-notes-wrap"><div class="dash-notes-label"><span>Anotações rápidas</span><span>Rascunho</span></div>'
        + '<textarea id="obs-dash" class="dash-notes" rows="4" placeholder="Digite suas anotações rápidas aqui...">' + E(cfg.dashboardObs || '') + '</textarea>'
        + '</div>'
        + '</div></div>'
        + '</div>'

        // Tabela por filial
        + '<div class="dash-panel dash-table-panel">'
        + '<div class="dash-panel-header"><div><div class="dash-panel-title">Visão Geral por Filial</div><div class="dash-panel-subtitle">Por unidade</div></div><div class="dash-panel-header-actions"><div class="dash-table-section-meta">' + filiais.length + ' filial(is)</div><a href="#/indicadores" class="dash-panel-link">Ver indicadores →</a></div></div>'
        + '<div class="dash-table-toolbar"><span>Comparativo</span><span>Alertas em destaque</span></div>'
        + '<div class="table-wrap dash-table-wrap">'
        + '<table><thead><tr><th>Filial</th><th>Lançamentos</th><th>Metas Atingidas</th><th>Alertas</th><th>Planos Abertos</th><th>Ação</th></tr></thead>'
        + '<tbody>' + tabelaHtml + '</tbody></table></div></div>'
        + '</div>';

      // Salva observação
      var obs = container.querySelector('#obs-dash');
      if (obs) obs.addEventListener('input', function () {
        var c = Store.getConfig(); c.dashboardObs = obs.value; Store.setConfig(c);
      });
    }
  };
})();
