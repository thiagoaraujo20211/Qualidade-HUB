// =====================================================
// APP — entry point (window.App)
// =====================================================
(function () {
  var SCHEMA_VERSION = '3.2';

  function seedIfNeeded() {
    // Limpa localStorage automaticamente quando a versão do schema muda
    if (localStorage.getItem('hdq:schema') !== SCHEMA_VERSION) {
      Store.clearAll();
      localStorage.removeItem('hdq:seeded');
      localStorage.setItem('hdq:schema', SCHEMA_VERSION);
    }
    if (Store.isSeeded()) return;
    Store.setArray('indicadores',       Data.INDICADORES);
    Store.setArray('lancamentos',       []);
    Store.setArray('filiais',           Data.FILIAIS);
    Store.setArray('contatos',          []);
    Store.setArray('mgpFundamentos',    Data.MGP_FUNDAMENTOS);
    Store.setArray('mgpQuestoes',       Data.MGP_QUESTOES);
    Store.setArray('mgpRespostas',      []);
    Store.setArray('padroes',           []);
    Store.setArray('padraoGrupos',      Data.PADRAO_GRUPOS);
    Store.setArray('padraoItens',       Data.PADRAO_ITENS);
    Store.setArray('planos',            []);
    Store.setArray('reunioes',          []);
    Store.setArray('alertas',           []);
    Store.setArray('historico',         []);
    Store.setArray('projetosReuniao',   Data.PROJETOS_REUNIAO);
    Store.setArray('reunioesV2',        []);
    Store.setArray('encaminhamentos',   []);
    Store.setArray('auditorias',        []);
    Store.setArray('auditoriaItens',    []);
    Store.setArray('mgpAcompanhamento', []);
    Store.setArray('mgpRelatorios',     []);
    Store.setArray('padraoConferencia', []);
    Store.setArray('conferencias',      []);
    Store.setArray('conferenciaItens',  []);
    Store.setArray('planoVinculos',     []);
    Store.setArray('acompanhamentosImportacoes', []);
    Store.setArray('acompanhamentosRegistros',   []);
    Store.setArray('monitoramentoSemanalImportacoes', []);
    Store.setArray('monitoramentoSemanalRegistros',   []);
    Store.markSeeded();
  }

  function refreshAlertaBadge() {
    var alertas = Store.getArray('alertas');
    var n = alertas.filter(function (a) { return !a.visto; }).length;
    var badge = document.getElementById('badge-alertas');
    if (!badge) return;
    if (n > 0) { badge.textContent = n > 99 ? '99+' : n; badge.classList.remove('hidden'); }
    else badge.classList.add('hidden');
  }

  // ── Dark mode ──────────────────────────────────────
  function applyTheme(tema) {
    var btn = document.getElementById('btn-theme');
    if (tema === 'claro') {
      document.body.classList.add('light');
      if (btn) btn.textContent = '🌙';
    } else {
      document.body.classList.remove('light');
      if (btn) btn.textContent = '☀';
    }
  }

  function initTheme() {
    var cfg = Store.getConfig();
    applyTheme(cfg.tema || 'escuro');
    var btn = document.getElementById('btn-theme');
    if (btn) btn.onclick = function () {
      var cfg = Store.getConfig();
      cfg.tema = (cfg.tema === 'escuro') ? 'claro' : 'escuro';
      Store.setConfig(cfg);
      applyTheme(cfg.tema);
    };
  }

  // ── Navbar ─────────────────────────────────────────
  function initNavbar() {
    var cfg   = Store.getConfig();
    var empEl = document.getElementById('navbar-empresa');
    if (empEl) empEl.textContent = cfg.nomeEmpresa || 'Hub da Qualidade';

    // Dropdowns desktop
    document.querySelectorAll('.nav-dropdown-trigger').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var group  = btn.closest('.nav-group');
        var isOpen = group.classList.contains('open');
        document.querySelectorAll('.nav-group').forEach(function (g) { g.classList.remove('open'); });
        if (!isOpen) group.classList.add('open');
      });
    });

    // Fechar dropdown ao clicar fora
    document.addEventListener('click', function () {
      document.querySelectorAll('.nav-group').forEach(function (g) { g.classList.remove('open'); });
    });

    // Mobile drawer
    var drawer   = document.getElementById('mobile-drawer');
    var overlay  = document.getElementById('mobile-overlay');
    var btnOpen  = document.getElementById('btn-mobile-menu');
    var btnClose = document.getElementById('btn-mobile-close');

    function openDrawer() {
      if (drawer)  drawer.classList.add('open');
      if (overlay) overlay.classList.add('visible');
      document.body.style.overflow = 'hidden';
    }
    function closeDrawer() {
      if (drawer)  drawer.classList.remove('open');
      if (overlay) overlay.classList.remove('visible');
      document.body.style.overflow = '';
    }

    if (btnOpen)  btnOpen.addEventListener('click', openDrawer);
    if (btnClose) btnClose.addEventListener('click', closeDrawer);
    if (overlay)  overlay.addEventListener('click', closeDrawer);

    document.querySelectorAll('.mobile-nav-item').forEach(function (el) {
      el.addEventListener('click', closeDrawer);
    });

    window.App._closeDrawer = closeDrawer;
  }

  // ── Fluid Menu FAB contextual ─────────────────────
  var FLUID_MENU_CONFIGS = {
    '':              [],
    'dashboard':     [],
    'indicadores':   [],
    'filiais':       [{ icon: '+',  title: 'Nova Filial',      action: function () { triggerClick('btn-nova'); } }],
    'classificacoes':[],
    'matriz':        [],
    'mgp':           [{ icon: '⚙', title: 'Editar Fundamentos', action: function () { Router.goto('configuracoes'); } }],
    'padroes':       [
      { icon: '+',  title: 'Novo Grupo', action: function () { triggerClick('btn-novo-grupo'); } },
      { icon: '📋', title: 'Novo Item',  action: function () { triggerClick('btn-novo-item-fab'); } }
    ],
    'conferencia':   [{ icon: '+', title: 'Nova Conferência', action: function () { triggerClick('btn-nova-conf'); } }],
    'auditorias':    [{ icon: '+', title: 'Nova Auditoria',   action: function () { triggerClick('btn-nova-aud'); } }],
    'planos':        [{ icon: '+', title: 'Novo Plano',       action: function () { triggerClick('btn-novo-plano'); } }],
    'monitoramento-semanal': [{ icon: '⬆', title: 'Importar Planilha', action: function () { triggerClick('btn-ms-import'); } }],
    'reuniao':       [
      { icon: '+',  title: 'Novo Projeto',    action: function () { triggerClick('btn-novo-proj'); } },
      { icon: '📅', title: 'Agendar Reunião', action: function () { triggerClick('btn-nova-r'); } }
    ],
    'contatos':      [{ icon: '+', title: 'Novo Contato', action: function () { triggerClick('btn-novo-contato'); } }],
    'lancamentos':   [{ icon: '💾', title: 'Salvar Todos', action: function () { triggerClick('btn-salvar-todos'); } }],
    'alertas':       [],
    'importacoes':   [],
    'configuracoes': []
  };

  function triggerClick(id) {
    var el = document.getElementById(id);
    if (el) {
      el.click();
    } else {
      setTimeout(function () {
        var el2 = document.getElementById(id);
        if (el2) el2.click();
      }, 150);
    }
  }

  function initFluidMenu() {
    var menu    = document.getElementById('fluid-menu');
    var trigger = document.getElementById('fluid-menu-trigger');
    if (!menu || !trigger) return;

    function updateFluidBadge() {
      var n = Store.getArray('alertas').filter(function (a) { return !a.visto; }).length;
      var badge = document.getElementById('fluid-badge-alertas');
      if (!badge) return;
      if (n > 0) { badge.textContent = n > 9 ? '9+' : String(n); badge.classList.remove('hidden'); }
      else badge.classList.add('hidden');
    }

    trigger.onclick = function (e) {
      e.stopPropagation();
      menu.dataset.expanded = menu.dataset.expanded === 'true' ? 'false' : 'true';
    };

    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target)) menu.dataset.expanded = 'false';
    });

    function updateFluidMenu(route) {
      var configs = FLUID_MENU_CONFIGS[route] || [];

      menu.querySelectorAll('.fluid-menu-action').forEach(function (el) { el.remove(); });

      if (configs.length === 0) {
        menu.style.display = 'none';
        return;
      }
      menu.style.display = '';

      configs.forEach(function (cfg, idx) {
        var div = document.createElement('div');
        div.className = 'fluid-menu-item fluid-menu-action';
        div.style.setProperty('--fm-idx', String(idx + 1));
        div.title = cfg.title;
        div.innerHTML = '<span style="font-size:1rem">' + cfg.icon + '</span>';
        div.onclick = function (e) {
          e.stopPropagation();
          menu.dataset.expanded = 'false';
          cfg.action();
        };
        menu.appendChild(div);
      });

      menu.dataset.expanded = 'false';
    }

    // Estende refreshAlertaBadge para também atualizar o fluid badge
    var _origRefresh = window.App.refreshAlertaBadge;
    window.App.refreshAlertaBadge = function () {
      _origRefresh();
      updateFluidBadge();
    };

    window.App.updateFluidMenu = updateFluidMenu;
    updateFluidBadge();
    menu.style.display = 'none'; // oculto até o router chamar updateFluidMenu
  }

  function init() {
    seedIfNeeded();
    initTheme();
    initNavbar();
    refreshAlertaBadge();
    Router.init();
    initFluidMenu();
  }

  window.App = { refreshAlertaBadge: refreshAlertaBadge };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
