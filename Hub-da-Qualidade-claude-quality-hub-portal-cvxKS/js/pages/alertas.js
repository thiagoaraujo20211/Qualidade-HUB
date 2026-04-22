// =====================================================
// ALERTAS
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['alertas'] = {
    render: function (container) {
      var filtroFilial = '', filtroNivel = '', filtroStatus = '';
      var E = Utils.esc, fd = Utils.formatDate;

      function alertasPlanosPrazo() {
        var hoje = Utils.today();
        var limite = new Date(hoje);
        var diasAlerta = ((Store.getConfig().parametros || {}).diasParaAlertaVencimento) || 7;
        limite.setDate(limite.getDate() + diasAlerta);
        var limiteIso = limite.toISOString().slice(0, 10);
        return Store.getArray('planos').filter(function (p) {
          return (p.status === 'aberto' || p.status === 'em-andamento') && p.prazo && p.prazo <= limiteIso;
        }).map(function (p) {
          var vencido = p.prazo < hoje;
          return {
            id: 'plano-prazo-' + p.id,
            filialId: p.filialId,
            nivel: vencido ? 'critico' : 'atencao',
            visto: false,
            sintetico: true,
            mensagem: vencido ? 'Plano de ação vencido' : 'Plano de ação próximo do vencimento',
            contexto: (p.oque || 'Plano de ação') + ' · prazo ' + p.prazo,
            criadoEm: p.atualizadoEm || p.criadoEm || p.prazo
          };
        });
      }

      function draw() {
        var filiais = Store.getArray('filiais');
        var alertas = Store.getArray('alertas').concat(alertasPlanosPrazo());
        if (filtroFilial) alertas = alertas.filter(function(a){ return a.filialId === filtroFilial; });
        if (filtroNivel)  alertas = alertas.filter(function(a){ return a.nivel === filtroNivel; });
        if (filtroStatus === 'visto')     alertas = alertas.filter(function(a){ return a.visto; });
        if (filtroStatus === 'nao-visto') alertas = alertas.filter(function(a){ return !a.visto; });
        alertas.sort(function(a,b){ return b.criadoEm > a.criadoEm ? 1 : -1; });

        var fOpts = filiais.map(function(f){ return '<option value="'+f.id+'"'+(f.id===filtroFilial?' selected':'')+'>'+E(f.nome)+'</option>'; }).join('');

        var lista = alertas.length === 0
          ? '<div class="card">'+UI.emptyState({icon:'✅',title:'Nenhum alerta encontrado',desc:'Ajuste os filtros.'})+'</div>'
          : alertas.map(function(a) {
              var fil = filiais.find(function(f){ return f.id === a.filialId; });
              var nCss = { critico:'badge-danger', atencao:'badge-warning', informativo:'badge-info' }[a.nivel] || 'badge-neutral';
              var nLbl = { critico:'Crítico', atencao:'Atenção', informativo:'Informativo' }[a.nivel] || a.nivel;
              return '<div class="card card-sm alerta-'+a.nivel+' flex items-start justify-between gap-3"'+(a.visto?' style="opacity:.65;"':'')+' style="margin-bottom:8px;">'
                + '<div style="flex:1;min-width:0;">'
                + '<div class="flex items-center gap-2 mb-1">'
                + '<span class="badge '+nCss+'">'+nLbl+'</span>'
                + (!a.visto ? '<span class="badge badge-danger" style="font-size:9px;">Novo</span>' : '')
                + '<span class="text-xs text-muted">'+E(fil?fil.nome:'?')+'</span></div>'
                + '<div style="font-size:13px;font-weight:500;">'+E(a.mensagem)+'</div>'
                + '<div class="text-xs text-muted mt-1">'+E(a.contexto)+' · '+fd(a.criadoEm)+'</div>'
                + '</div>'
                + (!a.visto && !a.sintetico ? '<button class="btn btn-secondary btn-sm btn-marcar" data-id="'+a.id+'" style="flex-shrink:0;">Marcar visto</button>' : '')
                + (a.sintetico ? '<a class="btn btn-secondary btn-sm" href="#/planos" style="flex-shrink:0;">Abrir planos</a>' : '')
                + '</div>';
            }).join('');

        container.innerHTML = '<div style="display:flex;flex-direction:column;gap:14px;">'
          + '<div class="flex items-center justify-between"><span></span><button class="btn btn-secondary" id="btn-todos">Marcar todos como vistos</button></div>'
          + '<div class="filter-bar">'
          + '<div class="filter-field"><label class="filter-label">Filial</label><select class="filter-control" id="f-filial"><option value="">Todas</option>'+fOpts+'</select></div>'
          + '<div class="filter-field"><label class="filter-label">Nível</label><select class="filter-control" id="f-nivel"><option value="">Todos</option><option value="critico"'+(filtroNivel==='critico'?' selected':'')+'>Crítico</option><option value="atencao"'+(filtroNivel==='atencao'?' selected':'')+'>Atenção</option><option value="informativo"'+(filtroNivel==='informativo'?' selected':'')+'>Informativo</option></select></div>'
          + '<div class="filter-field"><label class="filter-label">Status</label><select class="filter-control" id="f-status"><option value="">Todos</option><option value="nao-visto"'+(filtroStatus==='nao-visto'?' selected':'')+'>Não Vistos</option><option value="visto"'+(filtroStatus==='visto'?' selected':'')+'>Vistos</option></select></div>'
          + '</div>'
          + lista
          + '</div>';

        container.querySelector('#f-filial').onchange = function(){ filtroFilial=this.value; draw(); };
        container.querySelector('#f-nivel').onchange  = function(){ filtroNivel =this.value; draw(); };
        container.querySelector('#f-status').onchange = function(){ filtroStatus=this.value; draw(); };

        container.querySelectorAll('.btn-marcar').forEach(function(btn){
          btn.onclick = function(){
            var all = Store.getArray('alertas');
            var idx = all.findIndex(function(a){ return a.id === btn.dataset.id; });
            if (idx !== -1) { all[idx].visto = true; Store.setArray('alertas', all); }
            App.refreshAlertaBadge(); draw();
          };
        });

        container.querySelector('#btn-todos').onclick = function(){
          Store.setArray('alertas', Store.getArray('alertas').map(function(a){ return Object.assign({},a,{visto:true}); }));
          App.refreshAlertaBadge(); UI.Toast.success('Todos os alertas marcados como vistos.'); draw();
        };
      }
      draw();
    }
  };
})();
