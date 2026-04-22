// =====================================================
// STORE — localStorage wrapper (global window.Store)
// =====================================================
(function () {
  var KEYS = {
    config:        'hdq:config',
    filiais:       'hdq:filiais',
    indicadores:   'hdq:indicadores',
    lancamentos:   'hdq:lancamentos',
    contatos:      'hdq:contatos',
    mgpFundamentos:'hdq:mgp:fundamentos',
    mgpQuestoes:   'hdq:mgp:questoes',
    mgpRespostas:  'hdq:mgp:respostas',
    padroes:       'hdq:padroes',
    statusPadroes: 'hdq:padroes:status',
    planos:          'hdq:planos',
    reunioes:        'hdq:reunioes',
    alertas:         'hdq:alertas',
    projetosReuniao: 'hdq:projetos-reuniao',
    reunioesV2:      'hdq:reunioes-v2',
    encaminhamentos: 'hdq:encaminhamentos',
    auditorias:        'hdq:auditorias',
    auditoriaItens:    'hdq:auditoria-itens',
    historico:         'hdq:historico',
    mgpAcompanhamento: 'hdq:mgp:acompanhamento',
    padraoGrupos:      'hdq:padrao:grupos',
    padraoItens:       'hdq:padrao:itens',
    padraoConferencia: 'hdq:padrao:conferencia',
    conferencias:      'hdq:conferencias',
    conferenciaItens:  'hdq:conferencia-itens',
    planoVinculos:     'hdq:plano-vinculos',
    mgpRelatorios:     'hdq:mgp:relatorios',
    acompanhamentosImportacoes: 'hdq:acompanhamentos:importacoes',
    acompanhamentosRegistros:   'hdq:acompanhamentos:registros',
    monitoramentoSemanalImportacoes: 'hdq:monitoramento-semanal:importacoes',
    monitoramentoSemanalRegistros:   'hdq:monitoramento-semanal:registros',
  };

  function defaultConfig() {
    var now = new Date();
    var ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    return {
      competenciaAtiva: ym,
      tema: 'escuro',
      nomeEmpresa: 'Hub da Qualidade',
      logoUrl: '',
      dashboardObs: '',
      acompanhamentos: {
        selectedId: 'ac-sistematica-vendas',
        definicoes: [{
          id: 'ac-sistematica-vendas',
          nome: 'Sistematica de Vendas',
          segmento: 'caminhoes',
          setor: 'vendas',
          tipoLayout: 'sistematica-vendas',
          parserTipo: 'sistematica-vendas',
          periodicidadeLabel: 'Semanal + acumulado',
          ordem: 1,
          ativo: true,
          aliasesFilial: { '2A074720': 'Londrina' },
          casasPorConta: {}
        }]
      },
      parametros: { diasParaAlertaVencimento: 7, pontuacaoMinimaClassificacao: 60 }
    };
  }

  window.Store = {
    get: function (key) {
      try { return JSON.parse(localStorage.getItem(KEYS[key])); } catch (e) { return null; }
    },
    set: function (key, value) {
      localStorage.setItem(KEYS[key], JSON.stringify(value));
    },
    getArray: function (key) { return this.get(key) || []; },
    setArray: function (key, arr) { this.set(key, arr); },
    getConfig: function () { return this.get('config') || defaultConfig(); },
    setConfig: function (cfg) { this.set('config', cfg); },
    isSeeded: function () { return localStorage.getItem('hdq:seeded') === '1'; },
    markSeeded: function () { localStorage.setItem('hdq:seeded', '1'); },
    clearAll: function () {
      Object.values(KEYS).forEach(function (k) { localStorage.removeItem(k); });
      localStorage.removeItem('hdq:seeded');
    }
  };
})();
