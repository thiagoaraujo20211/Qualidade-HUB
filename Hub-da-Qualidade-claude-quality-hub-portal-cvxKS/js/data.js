// =====================================================
// DATA — seed data (window.Data) — StarClass 2026
// =====================================================
(function () {

  // ── CAMINHÕES ─────────────────────────────────────
  var INDICADORES_CAMINHOES = [
    {
      id:'cam-1-1', codigo:'1.1', nome:'CXi - Equipe de Vendas',
      segmento:'caminhoes', setor:'vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:1, peso:1.0, meta:0, unidade:'pts',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a percepção do cliente sobre a equipe de vendas. Para caminhões, o questionário está alinhado ao HTS e à Jornada do Cliente.',
      calculo:'CXi = soma dos valores das perguntas ÷ total de perguntas respondidas. Perguntas com emoji são convertidas por (nota × 100) ÷ 5. Perguntas Like/Dislike entram diretamente pelo percentual informado.',
      ondeAcompanhar:'Portal de pesquisas / HTS', responsavel:'',
      observacao:'Índices TBD — configurar em Configurações quando divulgados pela MB.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:null, pontos:6 },
        { faixa:'faixa-2', label:'Média',            minimo:null, pontos:4 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:null, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:null, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:null, pontos:0 }
      ]
    },
    {
      id:'cam-1-2', codigo:'1.2', nome:'CXi - Atendimento ao Cliente',
      segmento:'caminhoes', setor:'vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:2, peso:1.0, meta:0, unidade:'pts',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a experiência do cliente no atendimento de vendas. Segue a mesma lógica do CXi.',
      calculo:'CXi = soma dos valores das perguntas ÷ total de perguntas respondidas, com conversão de emojis e uso direto do percentual para Like/Dislike.',
      ondeAcompanhar:'Portal de pesquisas / HTS', responsavel:'',
      observacao:'Índices TBD — configurar quando divulgados.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:null, pontos:6 },
        { faixa:'faixa-2', label:'Média',            minimo:null, pontos:4 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:null, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:null, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:null, pontos:0 }
      ]
    },
    {
      id:'cam-1-3', codigo:'1.3', nome:'CXi - Peças e Serviços',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:3, peso:1.0, meta:0, unidade:'pts',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a satisfação do cliente em Peças & Serviços. Envio automático após cada passagem, com quarentena de 30 dias.',
      calculo:'CXi = soma dos valores das perguntas ÷ total de perguntas respondidas, com conversão de emojis para 0–100.',
      ondeAcompanhar:'Portal de pesquisas', responsavel:'',
      observacao:'Faixas numéricas não fechadas no material. Configurar quando divulgado.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',       minimo:null, pontos:0 },
        { faixa:'faixa-5', label:'Não pontua', minimo:null, pontos:0 }
      ]
    },
    {
      id:'cam-1-4', codigo:'1.4', nome:'Índice de Aceite de Atendimento - S24H',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:4, peso:1.0, meta:93, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a capacidade da concessão em aceitar os atendimentos ofertados do S24H.',
      calculo:'Quantidade de atendimentos aceitos ÷ quantidade de atendimentos ofertados × 100.',
      ondeAcompanhar:'Portal S24H / DMS', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:93, pontos:8 },
        { faixa:'faixa-2', label:'Média',            minimo:88, pontos:6 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:83, pontos:4 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:78, pontos:2 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,  pontos:0 }
      ]
    },
    {
      id:'cam-1-5', codigo:'1.5', nome:'Índice de Resolução na Estrada - S24H',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:5, peso:1.0, meta:93, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a capacidade de resolver o atendimento no local no S24H.',
      calculo:'Lógica operacional de resolução/reparo no local sobre os atendimentos aceitos.',
      ondeAcompanhar:'Portal S24H', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:93, pontos:4 },
        { faixa:'faixa-2', label:'Média',            minimo:88, pontos:3 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:83, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:78, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,  pontos:0 }
      ]
    },
    {
      id:'cam-2-1v', codigo:'2.1', nome:'Acordo de Metas de Treinamento - Vendas',
      segmento:'caminhoes', setor:'vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:6, peso:1.0, meta:100, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede o cumprimento do acordo de metas de treinamento da área de vendas.',
      calculo:'Treinamentos realizados/inscrições ÷ treinamentos programados/meta.',
      ondeAcompanhar:'Portal de Treinamentos MB', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:100, pontos:4 },
        { faixa:'faixa-2', label:'Média',            minimo:95,  pontos:3 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:90,  pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:85,  pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,   pontos:0 }
      ]
    },
    {
      id:'cam-2-1pv', codigo:'2.1', nome:'Acordo de Metas de Treinamento - Peças e Serviços',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:7, peso:1.0, meta:100, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede o cumprimento do acordo de metas de treinamento da área de pós-vendas.',
      calculo:'Treinamentos realizados/inscrições ÷ treinamentos programados/meta.',
      ondeAcompanhar:'Portal de Treinamentos MB', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:100, pontos:4 },
        { faixa:'faixa-2', label:'Média',            minimo:95,  pontos:3 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:90,  pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:85,  pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,   pontos:0 }
      ]
    },
    {
      id:'cam-2-3', codigo:'2.3', nome:'Sistemática de Vendas',
      segmento:'caminhoes', setor:'vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:8, peso:1.0, meta:0, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a efetividade da sistemática de vendas no relacionamento com o cliente ao longo da jornada de compra.',
      calculo:'Quantidade de pontos realizados ÷ quantidade de pontos possíveis.',
      ondeAcompanhar:'DMS / Relatório de Sistemática', responsavel:'',
      observacao:'Faixas não disponíveis no material. Configurar quando divulgado.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',       minimo:null, pontos:0 },
        { faixa:'faixa-5', label:'Não pontua', minimo:null, pontos:0 }
      ]
    },
    {
      id:'cam-2-6', codigo:'2.6', nome:'Disponibilidade de Peças na Oficina',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:9, peso:1.0, meta:93, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a disponibilidade de itens em estoque na data de abertura da O.S.',
      calculo:'Quantidade de itens com estoque disponível na data de abertura da O.S. ÷ quantidade total de itens da O.S.',
      ondeAcompanhar:'DMS', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:93, pontos:8 },
        { faixa:'faixa-2', label:'Média',            minimo:92, pontos:6 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:91, pontos:4 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:90, pontos:2 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,  pontos:0 }
      ]
    },
    {
      id:'cam-2-7', codigo:'2.7', nome:'Taxa de Aceitação DIMS',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:10, peso:1.0, meta:0, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a aceitação das sugestões de pedido do DIMS.',
      calculo:'Quantidade de pedidos aceitos ÷ quantidade de pedidos sugeridos, considerando apenas itens F + V, desconsiderando itens I.',
      ondeAcompanhar:'DIMS / Portal de Peças', responsavel:'',
      observacao:'Faixas não disponíveis. Configurar quando divulgado.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',       minimo:null, pontos:0 },
        { faixa:'faixa-5', label:'Não pontua', minimo:null, pontos:0 }
      ]
    },
    {
      id:'cam-3-1', codigo:'3.1', nome:'Market Share Veículos',
      segmento:'caminhoes', setor:'vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:11, peso:1.0, meta:100, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a participação de mercado de veículos em Caminhões.',
      calculo:'Indicador vinculado ao acordo/meta de market share da conta concessão.',
      ondeAcompanhar:'Relatório de Market Share MB', responsavel:'',
      observacao:'Faixas 1 e 3 exigem também ser líder de mercado na área operacional.',
      faixas:[
        { faixa:'faixa-1', label:'Meta (≥100% e líder)',     minimo:100, pontos:8 },
        { faixa:'faixa-2', label:'Média (≥100%)',            minimo:100, pontos:6 },
        { faixa:'faixa-3', label:'Mínimo (≥95% e líder)',   minimo:95,  pontos:4 },
        { faixa:'faixa-4', label:'Mínimo aceitável (≥95%)', minimo:95,  pontos:2 },
        { faixa:'faixa-5', label:'Não pontua',              minimo:0,   pontos:0 }
      ]
    },
    {
      id:'cam-3-2', codigo:'3.2', nome:'Market Share Extrapesados (On Road)',
      segmento:'caminhoes', setor:'vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:12, peso:1.0, meta:100, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a participação de mercado de extrapesados rodoviários.',
      calculo:'Indicador vinculado ao acordo/meta de market share de extrapesados da conta concessão.',
      ondeAcompanhar:'Relatório de Market Share MB', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta (≥100% e líder)',  minimo:100, pontos:6 },
        { faixa:'faixa-2', label:'Média (≥100%)',         minimo:100, pontos:4 },
        { faixa:'faixa-3', label:'Mínimo (≥95% e líder)',minimo:95,  pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável',      minimo:95,  pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',            minimo:0,   pontos:0 }
      ]
    },
    {
      id:'cam-3-3', codigo:'3.3', nome:'Envio Propostas Retail - Banco Mercedes-Benz',
      segmento:'caminhoes', setor:'vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:13, peso:1.0, meta:90, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a presença do Banco Mercedes-Benz nas oportunidades de negócio retail.',
      calculo:'Indicador de penetração de propostas/operações vinculadas ao banco nas vendas do concessionário.',
      ondeAcompanhar:'Portal Banco Mercedes-Benz', responsavel:'',
      observacao:'Tabela completa de faixas não disponível. Configurar quando divulgado.',
      faixas:[
        { faixa:'faixa-1', label:'Meta (≥90%)', minimo:90, pontos:2 },
        { faixa:'faixa-5', label:'Não pontua',  minimo:0,  pontos:0 }
      ]
    },
    {
      id:'cam-3-6', codigo:'3.6', nome:'Penetração sobre Potencial (PSP) de Peças',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:14, peso:1.0, meta:0, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede o quanto a concessão captura do potencial de faturamento de peças com base na frota circulante.',
      calculo:'Vendas de peças transmitidas ÷ potencial de faturamento de peças ÷ meta de PSP %.',
      ondeAcompanhar:'DMS / Relatório PSP', responsavel:'',
      observacao:'Faixas não disponíveis. Configurar quando divulgado.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',       minimo:null, pontos:0 },
        { faixa:'faixa-5', label:'Não pontua', minimo:null, pontos:0 }
      ]
    },
    {
      id:'cam-3-7', codigo:'3.7', nome:'Penetração sobre Potencial (PSP) de Serviços',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:15, peso:1.0, meta:0, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede o quanto a concessão captura do potencial de mão de obra com base na frota circulante.',
      calculo:'Mão de obra vendida (horas) ÷ potencial de mão de obra (horas) ÷ meta PSP Serviços.',
      ondeAcompanhar:'DMS / Relatório PSP', responsavel:'',
      observacao:'Faixas não disponíveis. Configurar quando divulgado.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',       minimo:null, pontos:0 },
        { faixa:'faixa-5', label:'Não pontua', minimo:null, pontos:0 }
      ]
    },
    {
      id:'cam-3-8', codigo:'3.8', nome:'Taxa de Penetração Planos de Manutenção Pagantes',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:16, peso:1.0, meta:0, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a relação entre os planos de manutenção pagantes e o total de varejo de caminhões. Meta de referência: 50%.',
      calculo:'Total de Planos de Manutenção Pagantes Ativos ÷ Total de Varejo de Caminhões. Exclui AROCS 4148/4151/4848/4851 e veículos com cortesia fábrica ativa.',
      ondeAcompanhar:'Portal de Planos de Manutenção MB', responsavel:'',
      observacao:'Pontuação por regularidade trimestral e fechamento anual. Faixas não disponíveis.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',       minimo:null, pontos:0 },
        { faixa:'faixa-5', label:'Não pontua', minimo:null, pontos:0 }
      ]
    },
    {
      id:'cam-3-9', codigo:'3.9', nome:'Taxa de Penetração Fleetboard Pagantes',
      segmento:'caminhoes', setor:'pos-vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:17, peso:1.0, meta:0, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a relação entre serviços Fleetboard pagantes ativados e o volume de caminhões vendidos com módulo de telemetria.',
      calculo:'Total de Fleetboard pagantes ativados (Fleetboard, Security e Security Sat) ÷ volume de caminhões vendidos com módulo de telemetria.',
      ondeAcompanhar:'Portal Fleetboard', responsavel:'',
      observacao:'Faixas não disponíveis. Configurar quando divulgado.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',       minimo:null, pontos:0 },
        { faixa:'faixa-5', label:'Não pontua', minimo:null, pontos:0 }
      ]
    }
  ];

  // ── ÔNIBUS, VANS, MGP, PADRÕES — próximas etapas ──
  var INDICADORES_ONIBUS = [
    {
      id:'oni-1-1', codigo:'1.1', nome:'CXi - Equipe de Vendas',
      segmento:'onibus', setor:'vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:1, peso:1.0, meta:0, unidade:'pts',
      periodicidade:'dez/25-nov/26', aliases:[],
      regra:'Resultado das pesquisas com clientes que passaram por experiência de compra de veículos novos/serviços. Apuração individual por conta.',
      calculo:'Média simples das respostas válidas das perguntas que compõem o indicador.',
      ondeAcompanhar:'Portal de pesquisas MB', responsavel:'',
      observacao:'Índices TBD — configurar quando divulgados.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:null, pontos:8 },
        { faixa:'faixa-2', label:'Média',            minimo:null, pontos:6 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:null, pontos:4 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:null, pontos:2 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:null, pontos:0 }
      ]
    },
    {
      id:'oni-1-2', codigo:'1.2', nome:'CXi - Atendimento ao Cliente',
      segmento:'onibus', setor:'vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:2, peso:1.0, meta:0, unidade:'pts',
      periodicidade:'dez/25-nov/26', aliases:[],
      regra:'Percentual de respostas "SIM" às perguntas avaliadas no CXI de atendimento ao cliente. Apuração individual por conta.',
      calculo:'Quantidade de respostas "SIM" ÷ quantidade de perguntas avaliadas.',
      ondeAcompanhar:'Portal de pesquisas MB', responsavel:'',
      observacao:'Índices TBD — configurar quando divulgados.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:null, pontos:8 },
        { faixa:'faixa-2', label:'Média',            minimo:null, pontos:6 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:null, pontos:4 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:null, pontos:2 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:null, pontos:0 }
      ]
    },
    {
      id:'oni-1-3', codigo:'1.3', nome:'CXi - Peças e Serviços',
      segmento:'onibus', setor:'pos-vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:3, peso:1.0, meta:0, unidade:'pts',
      periodicidade:'dez/25-nov/26', aliases:[],
      regra:'Resultado das pesquisas com clientes que passaram por experiência de peças e serviços. Apuração individual por conta.',
      calculo:'Soma dos valores das perguntas ÷ total de perguntas respondidas.',
      ondeAcompanhar:'Portal de pesquisas MB', responsavel:'',
      observacao:'Índices TBD — configurar quando divulgados.',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:null, pontos:6 },
        { faixa:'faixa-2', label:'Média',            minimo:null, pontos:4 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:null, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:null, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:null, pontos:0 }
      ]
    },
    {
      id:'oni-1-4', codigo:'1.4', nome:'Índice de Aceite de Atendimento - S24H',
      segmento:'onibus', setor:'pos-vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:4, peso:1.0, meta:93, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mensura a capacidade da concessão em atender aos chamados do S24H.',
      calculo:'Quantidade de atendimentos aceitos ÷ quantidade de atendimentos ofertados × 100.',
      ondeAcompanhar:'Portal S24H', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:93, pontos:8 },
        { faixa:'faixa-2', label:'Média',            minimo:88, pontos:6 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:83, pontos:4 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:78, pontos:2 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,  pontos:0 }
      ]
    },
    {
      id:'oni-1-5', codigo:'1.5', nome:'Índice de Resolução na Estrada - S24H',
      segmento:'onibus', setor:'pos-vendas', bloco:'Experiência do Cliente',
      tipo:'real', ativo:true, ordem:5, peso:1.0, meta:93, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mensura a eficácia na resolução das panes apresentadas pelos veículos.',
      calculo:'Quantidade de atendimentos finalizados no local ÷ quantidade de atendimentos aceitos.',
      ondeAcompanhar:'Portal S24H', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:93, pontos:4 },
        { faixa:'faixa-2', label:'Média',            minimo:88, pontos:3 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:83, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:78, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,  pontos:0 }
      ]
    },
    {
      id:'oni-2-1v', codigo:'2.1', nome:'Acordo de Metas de Treinamento - Vendas',
      segmento:'onibus', setor:'vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:6, peso:1.0, meta:100, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Cumprimento do acordo de metas de treinamento de vendas. Metas definidas pela área de treinamento.',
      calculo:'Treinamentos realizados/inscrições ÷ treinamentos programados/meta.',
      ondeAcompanhar:'Portal de Treinamentos MB', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:100, pontos:4 },
        { faixa:'faixa-2', label:'Média',            minimo:95,  pontos:3 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:90,  pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:85,  pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,   pontos:0 }
      ]
    },
    {
      id:'oni-2-2', codigo:'2.2', nome:'Participação Licitações Governo',
      segmento:'onibus', setor:'vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:7, peso:1.0, meta:70, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Percentual de consultas MCP válidas em relação à quantidade de licitações divulgadas na AOP. Apuração individual por conta ou por grupo.',
      calculo:'Quantidade de consultas MCP válidas ÷ quantidade de licitações divulgadas na AOP.',
      ondeAcompanhar:'Portal MCP / AOP', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:70, pontos:4 },
        { faixa:'faixa-2', label:'Média',            minimo:50, pontos:3 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:30, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:15, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,  pontos:0 }
      ]
    },
    {
      id:'oni-2-4', codigo:'2.4', nome:'Meta Atendimento Leads',
      segmento:'onibus', setor:'vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:8, peso:1.0, meta:80, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Cumprimento da gestão de clientes — contato dentro de 2 dias úteis.',
      calculo:'Número de clientes efetivamente contatados no prazo de 2 dias úteis ÷ 80% do total dos leads encaminhados.',
      ondeAcompanhar:'CRM / Portal de Leads MB', responsavel:'',
      observacao:'Sem faixas intermediárias — atingiu ou não atingiu.',
      faixas:[
        { faixa:'faixa-1', label:'Meta (≥80%)', minimo:80, pontos:3 },
        { faixa:'faixa-5', label:'Não pontua',  minimo:0,  pontos:0 }
      ]
    },
    {
      id:'oni-2-5', codigo:'2.5', nome:'Mkt/Eventos Vendas',
      segmento:'onibus', setor:'vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:9, peso:1.0, meta:0, unidade:'eventos',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Número de comunicações, campanhas e eventos realizados especificamente para clientes de ônibus. Apuração individual por conta.',
      calculo:'Número de eventos/campanhas realizados conforme modelo de negócio do concessionário.',
      ondeAcompanhar:'Relatório de Marketing MB', responsavel:'',
      observacao:'Critérios conforme modelo de negócio. Configurar quando disponível.',
      faixas:[
        { faixa:'faixa-1', label:'Meta (Conforme Modelo)', minimo:null, pontos:5 },
        { faixa:'faixa-2', label:'Média',                  minimo:null, pontos:3 },
        { faixa:'faixa-3', label:'Mínimo',                 minimo:null, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável',       minimo:null, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',             minimo:null, pontos:0 }
      ]
    },
    {
      id:'oni-2-1pv', codigo:'2.1', nome:'Acordo de Treinamento P&S',
      segmento:'onibus', setor:'pos-vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:10, peso:1.0, meta:100, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Cumprimento do acordo de metas de treinamento técnico de peças e serviços.',
      calculo:'Treinamentos realizados/inscrições ÷ treinamentos programados/meta.',
      ondeAcompanhar:'Portal de Treinamentos MB', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:100, pontos:4 },
        { faixa:'faixa-2', label:'Média',            minimo:95,  pontos:3 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:90,  pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:85,  pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,   pontos:0 }
      ]
    },
    {
      id:'oni-2-6', codigo:'2.6', nome:'Disponibilidade de Peças na Oficina',
      segmento:'onibus', setor:'pos-vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:11, peso:1.0, meta:93, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Índice que representa a quantidade de itens disponíveis em estoque na data de abertura da O.S.',
      calculo:'Quantidade de itens com estoque disponível na data de abertura da O.S. ÷ quantidade total de itens da O.S.',
      ondeAcompanhar:'DMS', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:93, pontos:8 },
        { faixa:'faixa-2', label:'Média',            minimo:92, pontos:6 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:91, pontos:4 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:90, pontos:2 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,  pontos:0 }
      ]
    },
    {
      id:'oni-2-7', codigo:'2.7', nome:'Taxa de Aceitação DIMS',
      segmento:'onibus', setor:'pos-vendas', bloco:'Excelência Operacional',
      tipo:'real', ativo:true, ordem:12, peso:1.0, meta:95, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Utilização plena da ferramenta DIMS, mantendo taxa mínima de aceitação às sugestões de pedidos.',
      calculo:'Quantidade de pedidos aceitos ÷ quantidade de pedidos sugeridos, apenas para itens F + V, desconsiderando itens I.',
      ondeAcompanhar:'DIMS / Portal de Peças', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta',             minimo:95, pontos:6 },
        { faixa:'faixa-2', label:'Média',            minimo:93, pontos:4 },
        { faixa:'faixa-3', label:'Mínimo',           minimo:92, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável', minimo:91, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',       minimo:0,  pontos:0 }
      ]
    },
    {
      id:'oni-3-1', codigo:'3.1', nome:'Market Share Ônibus',
      segmento:'onibus', setor:'vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:13, peso:1.0, meta:102, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mede a participação de mercado de ônibus.',
      calculo:'Regra vinculada ao market share da conta concessão, com referência à AOP/cobertura de mercado.',
      ondeAcompanhar:'Relatório de Market Share MB', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta (≥102%)',             minimo:102, pontos:14 },
        { faixa:'faixa-2', label:'Média (≥96%)',             minimo:96,  pontos:10 },
        { faixa:'faixa-3', label:'Mínimo (≥94%)',            minimo:94,  pontos:7  },
        { faixa:'faixa-4', label:'Mínimo aceitável (≥90%)', minimo:90,  pontos:4  },
        { faixa:'faixa-5', label:'Não pontua',               minimo:0,   pontos:0  }
      ]
    },
    {
      id:'oni-3-4', codigo:'3.4', nome:'Taxa de Penetração Fleetbus',
      segmento:'onibus', setor:'vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:14, peso:1.0, meta:30, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Mensura a performance de vendas de licenças do serviço Fleetbus.',
      calculo:'Relação entre licenças vendidas e volume de ônibus varejados, seguindo as premissas do Fleetbus.',
      ondeAcompanhar:'Portal Fleetbus MB', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta (≥30%)',              minimo:30, pontos:4 },
        { faixa:'faixa-2', label:'Média (≥25%)',             minimo:25, pontos:3 },
        { faixa:'faixa-3', label:'Mínimo (≥20%)',            minimo:20, pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável (≥10%)', minimo:10, pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',               minimo:0,  pontos:0 }
      ]
    },
    {
      id:'oni-3-5', codigo:'3.5', nome:'Penetração Potencial (PSP) de Peças',
      segmento:'onibus', setor:'pos-vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:15, peso:1.0, meta:100, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Representa o quanto o concessionário está capturando do potencial de faturamento de peças.',
      calculo:'Vendas de peças transmitidas ÷ potencial de faturamento de peças ÷ meta de PSP %.',
      ondeAcompanhar:'DMS / Relatório PSP', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta (≥100% da meta PSP)', minimo:100, pontos:10 },
        { faixa:'faixa-2', label:'Média (≥95%)',             minimo:95,  pontos:7  },
        { faixa:'faixa-3', label:'Mínimo (≥93%)',            minimo:93,  pontos:5  },
        { faixa:'faixa-4', label:'Mínimo aceitável (≥90%)', minimo:90,  pontos:3  },
        { faixa:'faixa-5', label:'Não pontua',               minimo:0,   pontos:0  }
      ]
    },
    {
      id:'oni-3-6', codigo:'3.6', nome:'Penetração Potencial (PSP) de Serviços',
      segmento:'onibus', setor:'pos-vendas', bloco:'Performance',
      tipo:'real', ativo:true, ordem:16, peso:1.0, meta:100, unidade:'%',
      periodicidade:'jan-dez/26', aliases:[],
      regra:'Representa o quanto o concessionário está capturando do potencial de mão de obra baseado na frota circulante.',
      calculo:'Vendas de mão de obra (horas) transmitidas ÷ potencial de mão de obra (horas) ÷ meta PSP Serviços.',
      ondeAcompanhar:'DMS / Relatório PSP', responsavel:'',
      faixas:[
        { faixa:'faixa-1', label:'Meta (≥100% da meta PSP MO)', minimo:100, pontos:4 },
        { faixa:'faixa-2', label:'Média (≥95%)',                minimo:95,  pontos:3 },
        { faixa:'faixa-3', label:'Mínimo (≥93%)',               minimo:93,  pontos:2 },
        { faixa:'faixa-4', label:'Mínimo aceitável (≥90%)',    minimo:90,  pontos:1 },
        { faixa:'faixa-5', label:'Não pontua',                  minimo:0,   pontos:0 }
      ]
    }
  ];
  var INDICADORES_VANS = [
    // ── Bloco 1: Experiência do Cliente ──────────────────
    {
      id: 'van-1-1', codigo: 'VAN-1-1', nome: 'CXi Vendas', segmento: 'vans', setor: 'vendas',
      bloco: 'Experiência do Cliente', tipo: 'real', ativo: true, ordem: 1, peso: 1.0,
      meta: 90, unidade: '%', periodicidade: 'mensal', aliases: ['cxi vendas vans'],
      regra: 'Customer Experience Index apurado pela pesquisa MB para o segmento Vans — Vendas.',
      calculo: 'Índice CXi fornecido pela Mercedes-Benz.',
      ondeAcompanhar: 'Portal StarClass / relatório MB', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: 90,   pontos: 8 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: 80,   pontos: 5 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: 0,    pontos: 0 }
      ]
    },
    {
      id: 'van-1-2', codigo: 'VAN-1-2', nome: 'CXi Atendimento', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Experiência do Cliente', tipo: 'real', ativo: true, ordem: 2, peso: 1.0,
      meta: 90, unidade: '%', periodicidade: 'mensal', aliases: ['cxi atendimento vans'],
      regra: 'Customer Experience Index apurado pela pesquisa MB para o segmento Vans — Atendimento P&S.',
      calculo: 'Índice CXi fornecido pela Mercedes-Benz.',
      ondeAcompanhar: 'Portal StarClass / relatório MB', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: 90, pontos: 8 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: 80, pontos: 5 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: 0,  pontos: 0 }
      ]
    },
    {
      id: 'van-1-3', codigo: 'VAN-1-3', nome: 'S24H Aceite', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Experiência do Cliente', tipo: 'real', ativo: true, ordem: 3, peso: 1.0,
      meta: 90, unidade: '%', periodicidade: 'mensal', aliases: ['s24h aceite vans', 'service 24h aceite'],
      regra: 'Percentual de OS abertas com aceite dentro de 24 horas no segmento Vans.',
      calculo: 'OS com aceite ≤ 24h / Total OS × 100.',
      ondeAcompanhar: 'DMS / Relatório S24H', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: 90, pontos: 8 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: 80, pontos: 5 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: 0,  pontos: 0 }
      ]
    },
    {
      id: 'van-1-4', codigo: 'VAN-1-4', nome: 'S24H Resolução', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Experiência do Cliente', tipo: 'real', ativo: true, ordem: 4, peso: 1.0,
      meta: 85, unidade: '%', periodicidade: 'mensal', aliases: ['s24h resolução vans', 'service 24h resolução'],
      regra: 'Percentual de OS resolvidas (encerradas) dentro de 24 horas no segmento Vans.',
      calculo: 'OS encerradas ≤ 24h / Total OS × 100.',
      ondeAcompanhar: 'DMS / Relatório S24H', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: 85, pontos: 8 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: 75, pontos: 5 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: 0,  pontos: 0 }
      ]
    },
    // ── Bloco 2: Excelência Operacional ──────────────────
    {
      id: 'van-2-1v', codigo: 'VAN-2-1V', nome: 'Treinamento Vendas', segmento: 'vans', setor: 'vendas',
      bloco: 'Excelência Operacional', tipo: 'real', ativo: true, ordem: 5, peso: 1.0,
      meta: 100, unidade: '%', periodicidade: 'mensal', aliases: ['treinamento vendas vans'],
      regra: 'Percentual de consultores de vendas Vans com treinamentos MB obrigatórios concluídos no período.',
      calculo: 'Consultores com treinamento concluído / Total consultores × 100.',
      ondeAcompanhar: 'Portal MB Academy / StarClass', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: 100, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: 80,  pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: 0,   pontos: 0 }
      ]
    },
    {
      id: 'van-2-1pv', codigo: 'VAN-2-1PV', nome: 'Treinamento P&S', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Excelência Operacional', tipo: 'real', ativo: true, ordem: 6, peso: 1.0,
      meta: 100, unidade: '%', periodicidade: 'mensal', aliases: ['treinamento pós-vendas vans', 'treinamento ps vans'],
      regra: 'Percentual de técnicos/consultores de serviços Vans com treinamentos MB obrigatórios concluídos.',
      calculo: 'Técnicos com treinamento concluído / Total técnicos × 100.',
      ondeAcompanhar: 'Portal MB Academy / StarClass', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: 100, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: 80,  pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: 0,   pontos: 0 }
      ]
    },
    {
      id: 'van-2-2', codigo: 'VAN-2-2', nome: 'Van Genius', segmento: 'vans', setor: 'vendas',
      bloco: 'Excelência Operacional', tipo: 'real', ativo: true, ordem: 7, peso: 1.0,
      meta: 0, unidade: 'pts', periodicidade: 'mensal', aliases: ['van genius vans'],
      regra: 'Pontuação no programa Van Genius de excelência operacional de vendas Mercedes-Benz Vans.',
      calculo: 'Pontuação apurada pelo Portal Van Genius.',
      ondeAcompanhar: 'Portal Van Genius / StarClass', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 8 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 5 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    {
      id: 'van-2-3', codigo: 'VAN-2-3', nome: 'Disponibilidade Peças', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Excelência Operacional', tipo: 'real', ativo: true, ordem: 8, peso: 1.0,
      meta: 0, unidade: '%', periodicidade: 'mensal', aliases: ['disponibilidade peças vans', 'fill rate vans'],
      regra: 'Percentual de disponibilidade de peças em estoque para o segmento Vans.',
      calculo: 'Peças disponíveis / Peças solicitadas × 100.',
      ondeAcompanhar: 'DMS / Portal MB', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    {
      id: 'van-2-4', codigo: 'VAN-2-4', nome: 'Leads Vans', segmento: 'vans', setor: 'vendas',
      bloco: 'Excelência Operacional', tipo: 'real', ativo: true, ordem: 9, peso: 1.0,
      meta: 0, unidade: '%', periodicidade: 'mensal', aliases: ['leads vans', 'conversão leads vans'],
      regra: 'Taxa de conversão de leads recebidos pelo canal MB em vendas efetivas de Vans.',
      calculo: 'Leads convertidos / Leads recebidos × 100.',
      ondeAcompanhar: 'Portal MB / CRM', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    // ── Bloco 3: Performance Vendas ──────────────────────
    {
      id: 'van-3-1', codigo: 'VAN-3-1', nome: 'Market Share Vans', segmento: 'vans', setor: 'vendas',
      bloco: 'Performance', tipo: 'real', ativo: true, ordem: 10, peso: 1.0,
      meta: 0, unidade: '%', periodicidade: 'mensal', aliases: ['market share vans', 'participação mercado vans'],
      regra: 'Participação de mercado da concessionária no segmento Vans MB na região.',
      calculo: 'Emplacamentos locais MB Vans / Total emplacamentos Vans na região × 100.',
      ondeAcompanhar: 'ANFAVEA / Portal MB', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 8 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 5 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    {
      id: 'van-3-2', codigo: 'VAN-3-2', nome: 'Penetração Financiamento', segmento: 'vans', setor: 'vendas',
      bloco: 'Performance', tipo: 'real', ativo: true, ordem: 11, peso: 1.0,
      meta: 0, unidade: '%', periodicidade: 'mensal', aliases: ['penetração financiamento vans', 'mbf vans'],
      regra: 'Percentual de vendas de Vans financiadas via MB Financial Services.',
      calculo: 'Vans financiadas via MBF / Total Vans vendidas × 100.',
      ondeAcompanhar: 'Portal MBF / StarClass', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    {
      id: 'van-3-3', codigo: 'VAN-3-3', nome: 'PSP Peças Vans', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Performance', tipo: 'real', ativo: true, ordem: 12, peso: 1.0,
      meta: 0, unidade: 'R$', periodicidade: 'mensal', aliases: ['psp peças vans', 'partes serviços peças vans'],
      regra: 'Potencial de serviços de peças MB realizado versus potencial estimado para a frota Vans na região.',
      calculo: 'Faturamento peças MB / Potencial estimado × 100.',
      ondeAcompanhar: 'DMS / Portal MB', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    {
      id: 'van-3-4', codigo: 'VAN-3-4', nome: 'PSP Serviços Vans', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Performance', tipo: 'real', ativo: true, ordem: 13, peso: 1.0,
      meta: 0, unidade: 'R$', periodicidade: 'mensal', aliases: ['psp serviços vans', 'partes serviços vans'],
      regra: 'Potencial de serviços de mão de obra MB realizado versus potencial estimado para a frota Vans.',
      calculo: 'Faturamento mão de obra MB / Potencial estimado × 100.',
      ondeAcompanhar: 'DMS / Portal MB', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    {
      id: 'van-3-5', codigo: 'VAN-3-5', nome: 'Contratos Serviço', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Performance', tipo: 'real', ativo: true, ordem: 14, peso: 1.0,
      meta: 0, unidade: 'un', periodicidade: 'mensal', aliases: ['contratos serviço vans', 'service contracts vans'],
      regra: 'Número de contratos de serviço ativos (MB ServiceCare ou similar) para frota Vans.',
      calculo: 'Total de contratos de serviço ativos no período.',
      ondeAcompanhar: 'Portal MB / DMS', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    {
      id: 'van-3-6', codigo: 'VAN-3-6', nome: 'NPS Vans', segmento: 'vans', setor: 'pos-vendas',
      bloco: 'Performance', tipo: 'real', ativo: true, ordem: 15, peso: 1.0,
      meta: 0, unidade: 'pts', periodicidade: 'mensal', aliases: ['nps vans', 'net promoter score vans'],
      regra: 'Net Promoter Score apurado em pesquisa interna ou MB para o segmento Vans.',
      calculo: '% Promotores − % Detratores.',
      ondeAcompanhar: 'Portal StarClass / relatório MB', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: null, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: null, pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: null, pontos: 0 }
      ]
    },
    // ── Bloco 4: Infraestrutura ──────────────────────────
    {
      id: 'van-4-1', codigo: 'VAN-4-1', nome: 'Conformidade Padrão Instalações', segmento: 'vans', setor: 'vendas',
      bloco: 'Infraestrutura', tipo: 'real', ativo: true, ordem: 16, peso: 1.0,
      meta: 100, unidade: '%', periodicidade: 'mensal', aliases: ['conformidade instalações vans', 'padrão vans'],
      regra: 'Percentual de conformidade com os padrões de instalações e infraestrutura exigidos pela MB para Vans.',
      calculo: 'Itens conformes / Total itens auditados × 100.',
      ondeAcompanhar: 'Auditoria interna / Portal MB', responsavel: '',
      faixas: [
        { faixa: 'faixa-1', label: 'Meta',    minimo: 100, pontos: 6 },
        { faixa: 'faixa-2', label: 'Alerta',  minimo: 80,  pontos: 3 },
        { faixa: 'faixa-3', label: 'Crítico', minimo: 0,   pontos: 0 }
      ]
    }
  ];
  var MGP_FUNDAMENTOS_REAIS = [
    { id: 'mgp-f1', ordem: 1, nome: 'Liderança e Estratégia',         descricao: 'Avalia o comprometimento da liderança com a qualidade, definição de metas e desdobramento estratégico.', peso: 1.0, ativo: true  },
    { id: 'mgp-f2', ordem: 2, nome: 'Foco no Cliente',                descricao: 'Mede a capacidade de entender, atender e superar as expectativas dos clientes.', peso: 1.0, ativo: true  },
    { id: 'mgp-f3', ordem: 3, nome: 'Gestão de Pessoas',              descricao: 'Avalia as práticas de recrutamento, treinamento, desenvolvimento e engajamento da equipe.', peso: 1.0, ativo: true  },
    { id: 'mgp-f4', ordem: 4, nome: 'Processos e Operações',          descricao: 'Verifica a padronização, execução e melhoria contínua dos processos-chave da concessionária.', peso: 1.0, ativo: true  },
    { id: 'mgp-f5', ordem: 5, nome: 'Gestão de Resultados',           descricao: 'Analisa o acompanhamento de indicadores, metas e ações corretivas com base em dados.', peso: 1.0, ativo: true  },
    { id: 'mgp-f6', ordem: 6, nome: 'Infraestrutura e Instalações',   descricao: 'Avalia se a estrutura física, equipamentos e tecnologia estão adequados ao padrão MB.', peso: 1.0, ativo: true  },
    { id: 'mgp-f7', ordem: 7, nome: 'Responsabilidade Socioambiental',descricao: 'Mede as iniciativas de sustentabilidade, conformidade legal e responsabilidade social.', peso: 1.0, ativo: true  },
    { id: 'mgp-f8', ordem: 8, nome: 'Inovação e Transformação Digital',descricao: 'Avalia o uso de tecnologia, digitalização de processos e cultura de inovação.', peso: 1.0, ativo: true  },
    { id: 'mgp-f9', ordem: 9, nome: 'Gestão Financeira',              descricao: 'FUNDAMENTO INATIVO — substituído por Gestão de Resultados.', peso: 1.0, ativo: false }
  ];

  var MGP_QUESTOES_REAIS = [
    // ── Fundamento 1: Liderança e Estratégia ──────────────
    { id: 'mgp-q1-1',  fundamentoId: 'mgp-f1', ordem: 1,  texto: 'A diretoria/gerência define e comunica formalmente as metas de qualidade anuais?', peso: 1.0, ativo: true  },
    { id: 'mgp-q1-2',  fundamentoId: 'mgp-f1', ordem: 2,  texto: 'Existe um comitê ou responsável formal pela gestão da qualidade na concessionária?', peso: 1.0, ativo: true  },
    { id: 'mgp-q1-3',  fundamentoId: 'mgp-f1', ordem: 3,  texto: 'As metas estratégicas são desdobradas para todos os setores e colaboradores?', peso: 1.0, ativo: true  },
    { id: 'mgp-q1-4',  fundamentoId: 'mgp-f1', ordem: 4,  texto: 'A liderança participa ativamente das reuniões de análise crítica de resultados?', peso: 1.0, ativo: true  },
    { id: 'mgp-q1-5',  fundamentoId: 'mgp-f1', ordem: 5,  texto: 'Existe plano de ação formal para desvios identificados nas análises de resultado?', peso: 1.0, ativo: true  },
    { id: 'mgp-q1-6',  fundamentoId: 'mgp-f1', ordem: 6,  texto: 'A concessionária realiza benchmarking com outras revendas ou fontes externas de referência?', peso: 1.0, ativo: true  },
    { id: 'mgp-q1-7',  fundamentoId: 'mgp-f1', ordem: 7,  texto: 'A liderança promove cultura de melhoria contínua e reconhece conquistas da equipe?', peso: 1.0, ativo: true  },
    { id: 'mgp-q1-8',  fundamentoId: 'mgp-f1', ordem: 8,  texto: 'Os resultados dos indicadores são reportados à MB conforme exigido pelo programa StarClass?', peso: 1.0, ativo: true  },
    // ── Fundamento 2: Foco no Cliente ─────────────────────
    { id: 'mgp-q2-1',  fundamentoId: 'mgp-f2', ordem: 1,  texto: 'A concessionária possui processo formal de tratamento de reclamações de clientes?', peso: 1.0, ativo: true  },
    { id: 'mgp-q2-2',  fundamentoId: 'mgp-f2', ordem: 2,  texto: 'Os resultados de pesquisa de satisfação (CXi/NPS) são analisados mensalmente pela gestão?', peso: 1.0, ativo: true  },
    { id: 'mgp-q2-3',  fundamentoId: 'mgp-f2', ordem: 3,  texto: 'Existe plano de ação estruturado para clientes insatisfeitos (detratores)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q2-4',  fundamentoId: 'mgp-f2', ordem: 4,  texto: 'A equipe de front-office é treinada em técnicas de atendimento ao cliente?', peso: 1.0, ativo: true  },
    { id: 'mgp-q2-5',  fundamentoId: 'mgp-f2', ordem: 5,  texto: 'Os canais de comunicação com o cliente (telefone, WhatsApp, e-mail) têm SLA definido e monitorado?', peso: 1.0, ativo: true  },
    { id: 'mgp-q2-6',  fundamentoId: 'mgp-f2', ordem: 6,  texto: 'A concessionária realiza ações proativas de relacionamento com clientes (follow-up, datas especiais)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q2-7',  fundamentoId: 'mgp-f2', ordem: 7,  texto: 'O índice S24H (aceite e resolução) é monitorado e discutido em reunião operacional?', peso: 1.0, ativo: true  },
    { id: 'mgp-q2-8',  fundamentoId: 'mgp-f2', ordem: 8,  texto: 'Existe acompanhamento formal de retorno de clientes (recompra / fidelização)?', peso: 1.0, ativo: true  },
    // ── Fundamento 3: Gestão de Pessoas ───────────────────
    { id: 'mgp-q3-1',  fundamentoId: 'mgp-f3', ordem: 1,  texto: 'A concessionária possui plano de treinamentos MB (MB Academy) atualizado e em execução?', peso: 1.0, ativo: true  },
    { id: 'mgp-q3-2',  fundamentoId: 'mgp-f3', ordem: 2,  texto: 'O índice de treinamentos obrigatórios (vendas e P&S) atinge a meta do período?', peso: 1.0, ativo: true  },
    { id: 'mgp-q3-3',  fundamentoId: 'mgp-f3', ordem: 3,  texto: 'Existe descrição de cargo e perfil de competências para cada função-chave?', peso: 1.0, ativo: true  },
    { id: 'mgp-q3-4',  fundamentoId: 'mgp-f3', ordem: 4,  texto: 'A concessionária realiza avaliação de desempenho periódica dos colaboradores?', peso: 1.0, ativo: true  },
    { id: 'mgp-q3-5',  fundamentoId: 'mgp-f3', ordem: 5,  texto: 'O índice de rotatividade (turnover) é monitorado e há ações para sua redução?', peso: 1.0, ativo: true  },
    { id: 'mgp-q3-6',  fundamentoId: 'mgp-f3', ordem: 6,  texto: 'Existe programa de integração para novos colaboradores?', peso: 1.0, ativo: true  },
    { id: 'mgp-q3-7',  fundamentoId: 'mgp-f3', ordem: 7,  texto: 'A concessionária realiza pesquisa de clima organizacional ou ações de engajamento?', peso: 1.0, ativo: true  },
    { id: 'mgp-q3-8',  fundamentoId: 'mgp-f3', ordem: 8,  texto: 'As certificações MB (ex.: técnicos certificados) estão dentro da validade e são renovadas no prazo?', peso: 1.0, ativo: true  },
    // ── Fundamento 4: Processos e Operações ───────────────
    { id: 'mgp-q4-1',  fundamentoId: 'mgp-f4', ordem: 1,  texto: 'Os processos críticos (abertura de OS, entrega de veículo, etc.) estão documentados e acessíveis?', peso: 1.0, ativo: true  },
    { id: 'mgp-q4-2',  fundamentoId: 'mgp-f4', ordem: 2,  texto: 'A concessionária utiliza checklist padronizado no processo de entrega de veículos novos?', peso: 1.0, ativo: true  },
    { id: 'mgp-q4-3',  fundamentoId: 'mgp-f4', ordem: 3,  texto: 'O processo de diagnóstico e orçamento de serviços segue o padrão MB (tempos, procedimentos)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q4-4',  fundamentoId: 'mgp-f4', ordem: 4,  texto: 'Existe controle de garantias com registro e rastreabilidade de devoluções à MB?', peso: 1.0, ativo: true  },
    { id: 'mgp-q4-5',  fundamentoId: 'mgp-f4', ordem: 5,  texto: 'O processo de conferência de padrões é realizado mensalmente conforme padrão MB?', peso: 1.0, ativo: true  },
    { id: 'mgp-q4-6',  fundamentoId: 'mgp-f4', ordem: 6,  texto: 'A concessionária realiza auditorias internas periódicas de processos?', peso: 1.0, ativo: true  },
    { id: 'mgp-q4-7',  fundamentoId: 'mgp-f4', ordem: 7,  texto: 'Os padrões de segurança do trabalho são seguidos e registrados na operação?', peso: 1.0, ativo: true  },
    { id: 'mgp-q4-8',  fundamentoId: 'mgp-f4', ordem: 8,  texto: 'Os processos de pós-venda incluem follow-up ativo ao cliente após a entrega do veículo?', peso: 1.0, ativo: true  },
    // ── Fundamento 5: Gestão de Resultados ────────────────
    { id: 'mgp-q5-1',  fundamentoId: 'mgp-f5', ordem: 1,  texto: 'Os indicadores do StarClass são lançados tempestivamente (dentro do prazo do programa)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q5-2',  fundamentoId: 'mgp-f5', ordem: 2,  texto: 'Existe reunião mensal de análise de resultados com a gestão?', peso: 1.0, ativo: true  },
    { id: 'mgp-q5-3',  fundamentoId: 'mgp-f5', ordem: 3,  texto: 'Os planos de ação gerados nas reuniões são acompanhados até o encerramento?', peso: 1.0, ativo: true  },
    { id: 'mgp-q5-4',  fundamentoId: 'mgp-f5', ordem: 4,  texto: 'A concessionária usa dashboard ou painel de indicadores de fácil visualização para a equipe?', peso: 1.0, ativo: true  },
    { id: 'mgp-q5-5',  fundamentoId: 'mgp-f5', ordem: 5,  texto: 'Os resultados são comunicados à equipe de forma transparente e periódica?', peso: 1.0, ativo: true  },
    { id: 'mgp-q5-6',  fundamentoId: 'mgp-f5', ordem: 6,  texto: 'O histórico de indicadores é mantido e utilizado para identificar tendências?', peso: 1.0, ativo: true  },
    { id: 'mgp-q5-7',  fundamentoId: 'mgp-f5', ordem: 7,  texto: 'Os desvios de meta são tratados com causas-raiz identificadas (5 Porquês, Ishikawa ou similar)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q5-8',  fundamentoId: 'mgp-f5', ordem: 8,  texto: 'A eficácia das ações corretivas é verificada nos ciclos subsequentes?', peso: 1.0, ativo: true  },
    // ── Fundamento 6: Infraestrutura e Instalações ────────
    { id: 'mgp-q6-1',  fundamentoId: 'mgp-f6', ordem: 1,  texto: 'As instalações da concessionária atendem ao padrão de identidade visual Mercedes-Benz vigente?', peso: 1.0, ativo: true  },
    { id: 'mgp-q6-2',  fundamentoId: 'mgp-f6', ordem: 2,  texto: 'As ferramentas e equipamentos especiais (XENTRY, Star Diagnosis, etc.) estão atualizados e calibrados?', peso: 1.0, ativo: true  },
    { id: 'mgp-q6-3',  fundamentoId: 'mgp-f6', ordem: 3,  texto: 'As áreas de espera e recepção de clientes estão limpas, organizadas e com conforto adequado?', peso: 1.0, ativo: true  },
    { id: 'mgp-q6-4',  fundamentoId: 'mgp-f6', ordem: 4,  texto: 'O pátio de veículos (novos e usados) está organizado e conforme padrão MB?', peso: 1.0, ativo: true  },
    { id: 'mgp-q6-5',  fundamentoId: 'mgp-f6', ordem: 5,  texto: 'A oficina dispõe de espaço e equipamentos adequados para a capacidade de atendimento?', peso: 1.0, ativo: true  },
    { id: 'mgp-q6-6',  fundamentoId: 'mgp-f6', ordem: 6,  texto: 'O sistema de gestão (DMS) é utilizado de forma completa e atualizada pela equipe?', peso: 1.0, ativo: true  },
    { id: 'mgp-q6-7',  fundamentoId: 'mgp-f6', ordem: 7,  texto: 'Existe sistema de segurança (CFTV, controle de acesso) funcionando nas instalações?', peso: 1.0, ativo: true  },
    { id: 'mgp-q6-8',  fundamentoId: 'mgp-f6', ordem: 8,  texto: 'As licenças e alvarás de funcionamento estão dentro do prazo de validade?', peso: 1.0, ativo: true  },
    // ── Fundamento 7: Responsabilidade Socioambiental ─────
    { id: 'mgp-q7-1',  fundamentoId: 'mgp-f7', ordem: 1,  texto: 'A concessionária possui política de descarte adequado de resíduos (óleo, baterias, pneus, etc.)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q7-2',  fundamentoId: 'mgp-f7', ordem: 2,  texto: 'Há controle de consumo de água e energia com metas de redução definidas?', peso: 1.0, ativo: true  },
    { id: 'mgp-q7-3',  fundamentoId: 'mgp-f7', ordem: 3,  texto: 'A empresa participa ou apoia iniciativas sociais na comunidade local?', peso: 1.0, ativo: true  },
    { id: 'mgp-q7-4',  fundamentoId: 'mgp-f7', ordem: 4,  texto: 'Os colaboradores recebem treinamento sobre práticas ambientais e de segurança?', peso: 1.0, ativo: true  },
    { id: 'mgp-q7-5',  fundamentoId: 'mgp-f7', ordem: 5,  texto: 'A empresa está em conformidade com as exigências legais ambientais (licenças, laudos)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q7-6',  fundamentoId: 'mgp-f7', ordem: 6,  texto: 'Existe programa de redução de carbono ou compensação ambiental na concessionária?', peso: 1.0, ativo: true  },
    { id: 'mgp-q7-7',  fundamentoId: 'mgp-f7', ordem: 7,  texto: 'As práticas de saúde e segurança no trabalho (CIPA, PPRA, PCMSO) são mantidas atualizadas?', peso: 1.0, ativo: true  },
    { id: 'mgp-q7-8',  fundamentoId: 'mgp-f7', ordem: 8,  texto: 'A empresa tem código de conduta ético formal e comunicado a todos os colaboradores?', peso: 1.0, ativo: true  },
    // ── Fundamento 8: Inovação e Transformação Digital ────
    { id: 'mgp-q8-1',  fundamentoId: 'mgp-f8', ordem: 1,  texto: 'A concessionária utiliza CRM ou sistema de gestão de leads de forma ativa?', peso: 1.0, ativo: true  },
    { id: 'mgp-q8-2',  fundamentoId: 'mgp-f8', ordem: 2,  texto: 'Os portais MB (StarClass, MB Academy, Xentry, etc.) são utilizados de forma completa pela equipe?', peso: 1.0, ativo: true  },
    { id: 'mgp-q8-3',  fundamentoId: 'mgp-f8', ordem: 3,  texto: 'A concessionária possui presença digital ativa (redes sociais, Google Meu Negócio, site)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q8-4',  fundamentoId: 'mgp-f8', ordem: 4,  texto: 'Existe uso de automação ou ferramentas digitais no processo de atendimento ao cliente?', peso: 1.0, ativo: true  },
    { id: 'mgp-q8-5',  fundamentoId: 'mgp-f8', ordem: 5,  texto: 'A concessionária monitora e responde avaliações online (Google, Reclame Aqui, etc.)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q8-6',  fundamentoId: 'mgp-f8', ordem: 6,  texto: 'A equipe está treinada para uso dos sistemas digitais MB (DMS, Xentry, MB Academy)?', peso: 1.0, ativo: true  },
    { id: 'mgp-q8-7',  fundamentoId: 'mgp-f8', ordem: 7,  texto: 'A concessionária investe em melhorias tecnológicas para otimização de processos internos?', peso: 1.0, ativo: true  },
    { id: 'mgp-q8-8',  fundamentoId: 'mgp-f8', ordem: 8,  texto: 'Há registro e análise de dados de clientes para personalização do atendimento?', peso: 1.0, ativo: true  },
    // ── Fundamento 9: INATIVO ──────────────────────────────
    { id: 'mgp-q9-1',  fundamentoId: 'mgp-f9', ordem: 1,  texto: '[INATIVO] Questão de exemplo do fundamento Gestão Financeira.', peso: 1.0, ativo: false }
  ];
  var PADRAO_GRUPOS_REAIS = [
    {
      id: 'pg-1', nome: 'Padrões de Vendas', descricao: 'Itens de conformidade para o processo de vendas de veículos novos e usados.',
      segmentos: ['caminhoes', 'onibus', 'vans'], setores: ['vendas'], ordem: 1, ativo: true
    },
    {
      id: 'pg-2', nome: 'Padrões de Pós-Vendas', descricao: 'Itens de conformidade para o processo de serviços, peças e atendimento em pós-vendas.',
      segmentos: ['caminhoes', 'onibus', 'vans'], setores: ['pos-vendas'], ordem: 2, ativo: true
    }
  ];

  var PADRAO_ITENS_REAIS = [
    // ── Grupo 1: Padrões de Vendas ───────────────────────
    { id: 'pi-v1',  grupoId: 'pg-1', ordem: 1,  nome: 'Identificação Visual MB',
      regra: 'Fachada e identidade visual da concessionária em conformidade com o Padrão Corporativo Mercedes-Benz vigente (logo, cores, sinalização).',
      impacto: 'Imagem da marca', geraDemérito: true, pontoDemérito: 5.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['vendas'], ativo: true },
    { id: 'pi-v2',  grupoId: 'pg-1', ordem: 2,  nome: 'Showroom e Exposição de Veículos',
      regra: 'Área de exposição limpa, organizada, com veículos corretamente etiquetados e iluminação adequada conforme padrão MB.',
      impacto: 'Experiência do cliente', geraDemérito: true, pontoDemérito: 3.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['vendas'], ativo: true },
    { id: 'pi-v3',  grupoId: 'pg-1', ordem: 3,  nome: 'Material Promocional Atualizado',
      regra: 'Tabloides, folders e material de ponto de venda dentro da validade e em conformidade com a campanha MB vigente.',
      impacto: 'Comunicação comercial', geraDemérito: false, pontoDemérito: 0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['vendas'], ativo: true },
    { id: 'pi-v4',  grupoId: 'pg-1', ordem: 4,  nome: 'Processo de Apresentação e Test Drive',
      regra: 'Consultor realiza apresentação técnica estruturada do veículo e oferece test drive quando aplicável.',
      impacto: 'Conversão de vendas', geraDemérito: true, pontoDemérito: 4.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['vendas'], ativo: true },
    { id: 'pi-v5',  grupoId: 'pg-1', ordem: 5,  nome: 'Checklist de Entrega de Veículo Novo',
      regra: 'Checklist de entrega preenchido e assinado pelo cliente para todos os veículos novos entregues no período.',
      impacto: 'Satisfação na entrega', geraDemérito: true, pontoDemérito: 5.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['vendas'], ativo: true },
    { id: 'pi-v6',  grupoId: 'pg-1', ordem: 6,  nome: 'Uso do CRM para Leads',
      regra: 'Todos os leads recebidos (portal MB, telefone, presencial) registrados no CRM com status atualizado em até 24h.',
      impacto: 'Conversão e rastreabilidade', geraDemérito: true, pontoDemérito: 3.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['vendas'], ativo: true },
    { id: 'pi-v7',  grupoId: 'pg-1', ordem: 7,  nome: 'Uniforme e Apresentação da Equipe de Vendas',
      regra: 'Consultores de vendas com uniforme padronizado e identificação (crachá) visível durante o atendimento.',
      impacto: 'Imagem profissional', geraDemérito: false, pontoDemérito: 0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['vendas'], ativo: true },
    { id: 'pi-v8',  grupoId: 'pg-1', ordem: 8,  nome: 'Treinamentos MB Academy em Dia',
      regra: 'Todos os consultores de vendas com treinamentos obrigatórios MB Academy concluídos e dentro da validade.',
      impacto: 'Qualificação da equipe', geraDemérito: true, pontoDemérito: 4.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['vendas'], ativo: true },
    // ── Grupo 2: Padrões de Pós-Vendas ──────────────────
    { id: 'pi-pv1', grupoId: 'pg-2', ordem: 1,  nome: 'Recepção de Serviços (Consultor de Serviços)',
      regra: 'Presença de consultor de serviços treinado na recepção, com identificação visível e conduta conforme padrão MB.',
      impacto: 'Primeiro contato P&S', geraDemérito: true, pontoDemérito: 5.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['pos-vendas'], ativo: true },
    { id: 'pi-pv2', grupoId: 'pg-2', ordem: 2,  nome: 'Abertura de OS no DMS',
      regra: 'Toda Ordem de Serviço aberta no DMS em até 30 minutos da chegada do cliente e com dados completos.',
      impacto: 'Rastreabilidade do serviço', geraDemérito: true, pontoDemérito: 4.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['pos-vendas'], ativo: true },
    { id: 'pi-pv3', grupoId: 'pg-2', ordem: 3,  nome: 'Comunicação de Prazo e Orçamento ao Cliente',
      regra: 'Orçamento e previsão de entrega comunicados ao cliente antes do início do serviço e registrados na OS.',
      impacto: 'Transparência e satisfação', geraDemérito: true, pontoDemérito: 4.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['pos-vendas'], ativo: true },
    { id: 'pi-pv4', grupoId: 'pg-2', ordem: 4,  nome: 'Uso do Xentry / Star Diagnosis',
      regra: 'Diagnóstico eletrônico MB (Xentry/DAS/Star Diagnosis) utilizado em todos os serviços de manutenção ou reparo que exigem diagnóstico.',
      impacto: 'Qualidade técnica', geraDemérito: true, pontoDemérito: 5.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['pos-vendas'], ativo: true },
    { id: 'pi-pv5', grupoId: 'pg-2', ordem: 5,  nome: 'Organização e Limpeza da Oficina (5S)',
      regra: 'Oficina organizada conforme os princípios 5S: ferramentas identificadas, pisos limpos, descarte correto de resíduos.',
      impacto: 'Ambiente e segurança', geraDemérito: true, pontoDemérito: 3.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['pos-vendas'], ativo: true },
    { id: 'pi-pv6', grupoId: 'pg-2', ordem: 6,  nome: 'Treinamentos Técnicos MB em Dia',
      regra: 'Técnicos com certificações MB dentro da validade conforme grade exigida pelo programa StarClass.',
      impacto: 'Qualificação técnica', geraDemérito: true, pontoDemérito: 4.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['pos-vendas'], ativo: true },
    { id: 'pi-pv7', grupoId: 'pg-2', ordem: 7,  nome: 'Controle de Peças em Garantia',
      regra: 'Peças substituídas em garantia corretamente identificadas, armazenadas e devolvidas à MB conforme procedimento vigente.',
      impacto: 'Conformidade com MB', geraDemérito: true, pontoDemérito: 3.0,
      segmentos: ['caminhoes','onibus','vans'], setores: ['pos-vendas'], ativo: true }
  ];

  var FILIAIS_SEED = [
    { id:'fil-assis',          nome:'Assis',               conta:'25938000', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-aracatuba',      nome:'Araçatuba',            conta:'29702100', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-cambe',          nome:'Cambé',                conta:'2A074720', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-cascavel',       nome:'Cascavel',             conta:'26073000', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-erechim',        nome:'Erechim',              conta:'2A362230', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-guarapuava',     nome:'Guarapuava',           conta:'26443000', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-icara',          nome:'Içara',                conta:'2A229720', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-itajai',         nome:'Itajaí',               conta:'25050080', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-itumbiara',      nome:'Itumbiara',            conta:'2A433380', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-maringa',        nome:'Maringá',              conta:'24249900', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-paranavai',      nome:'Paranavaí',            conta:'2A129160', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-saomiguel',      nome:'São Miguel do Oeste',  conta:'2A008890', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-vitorino',       nome:'Vitorino',             conta:'25328800', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-uberlandia',     nome:'Uberlândia',           conta:'2A426340', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-videira',        nome:'Videira',              conta:'2A539860', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-ourinhos',       nome:'Ourinhos',             conta:'25050070', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' },
    { id:'fil-catalao',        nome:'Catalão',              conta:'2A557860', segmentos:['caminhoes','onibus','vans'], setores:['vendas','pos-vendas'], ativo:true, observacoes:'', criadaEm:'2025-01-01T00:00:00.000Z' }
  ];

  window.Data = {
    INDICADORES:     INDICADORES_CAMINHOES.concat(INDICADORES_ONIBUS).concat(INDICADORES_VANS),
    LANCAMENTOS:     [],
    FILIAIS:         FILIAIS_SEED,
    CONTATOS:        [],
    MGP_FUNDAMENTOS: MGP_FUNDAMENTOS_REAIS,
    MGP_QUESTOES:    MGP_QUESTOES_REAIS,
    PADROES:         [],
    PADRAO_GRUPOS:   PADRAO_GRUPOS_REAIS,
    PADRAO_ITENS:    PADRAO_ITENS_REAIS,
    PLANOS:          [],
    ALERTAS:         [],
    HISTORICO:       [],
    PROJETOS_REUNIAO: [
      { id:'pr01', nome:'Reunião com Gestores',     icone:'👔', cor:'#3b82f6',
        descricao:'Acompanhamento com gestores de filiais.',
        tipoParticipante:'gestor',     ativo:true, criadoEm:'2025-01-01T00:00:00.000Z' },
      { id:'pr02', nome:'Reunião com Assistentes',  icone:'🧑\u200d💼', cor:'#7c3aed',
        descricao:'Alinhamento com assistentes operacionais.',
        tipoParticipante:'assistente', ativo:true, criadoEm:'2025-01-01T00:00:00.000Z' },
      { id:'pr03', nome:'Reunião com Entregadores', icone:'🚚', cor:'#059669',
        descricao:'Alinhamento com equipe de entrega.',
        tipoParticipante:'entregador', ativo:true, criadoEm:'2025-01-01T00:00:00.000Z' }
    ]
  };
})();
