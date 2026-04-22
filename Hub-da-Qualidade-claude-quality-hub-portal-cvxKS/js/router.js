// =====================================================
// ROUTER - hash SPA (window.Router)
// =====================================================
(function () {
  var PAGE_TITLES = {
    '':              'Dashboard',
    'dashboard':     'Dashboard',
    'indicadores':   'Indicadores',
    'filiais':       'Filiais',
    'matriz':        'Matriz Geral',
    'classificacoes':'Classificacoes',
    'mgp':           'MGP',
    'padroes':       'Padroes',
    'conferencia':   'Conferencia de Padroes',
    'auditorias':    'Auditorias Internas',
    'planos':        'Planos de Acao',
    'monitoramento-semanal': 'Acompanhamentos',
    'reuniao':       'Projetos de Reuniao',
    'lancamentos':   'Lancamentos',
    'contatos':      'Contatos',
    'alertas':       'Alertas',
    'importacoes':   'Importacoes',
    'configuracoes': 'Configuracoes'
  };

  function parseHash() {
    var h = (window.location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/');
    return { route: parts[0] || '', params: parts.slice(1) };
  }

  function navigate() {
    var p = parseHash();
    var route = p.route, params = p.params;

    var app = document.getElementById('app');
    if (!app) return;

    document.title = (PAGE_TITLES[route] || 'Hub da Qualidade') + ' - Hub da Qualidade';

    document.querySelectorAll('.nav-dropdown-item, .mobile-nav-item, .nav-link[data-route]').forEach(function (el) {
      el.classList.toggle('active', el.dataset.route === route);
    });

    document.querySelectorAll('.nav-dropdown-trigger').forEach(function (btn) {
      var group = btn.closest('.nav-group');
      var dropdown = group ? group.querySelector('.nav-dropdown') : null;
      if (!dropdown) return;
      btn.classList.toggle('active', !!dropdown.querySelector('.active'));
    });

    document.querySelectorAll('.nav-group').forEach(function (g) { g.classList.remove('open'); });

    if (window.App && window.App._closeDrawer) window.App._closeDrawer();

    app.scrollTop = 0;
    window.scrollTo(0, 0);

    app.innerHTML = '<div class="page-loading"><div class="spinner"></div> Carregando...</div>';

    var pages = window.Pages || {};
    var page = pages[route];
    if (!page) {
      app.innerHTML = '<div class="empty-state"><div class="empty-icon">?</div>'
        + '<div class="empty-title">Pagina nao encontrada</div>'
        + '<div class="empty-desc">A rota <strong>#/' + route + '</strong> nao existe.</div>'
        + '<div class="empty-action"><a href="#/" class="btn btn-primary">Ir para o Dashboard</a></div></div>';
      return;
    }
    try {
      page.render(app, params);
    } catch (err) {
      console.error('Erro ao renderizar pagina:', err);
      app.innerHTML = '<div class="empty-state"><div class="empty-icon">!</div>'
        + '<div class="empty-title">Erro ao carregar pagina</div>'
        + '<div class="empty-desc">' + Utils.esc(err.message) + '</div></div>';
    }

    if (window.App && window.App.updateFluidMenu) {
      window.App.updateFluidMenu(route);
    }
  }

  window.Router = {
    init: function () {
      window.addEventListener('hashchange', navigate);
      navigate();
    },
    goto: function (route) {
      var parts = Array.prototype.slice.call(arguments);
      window.location.hash = '#/' + parts.filter(Boolean).join('/');
    },
    navigate: navigate
  };
})();
