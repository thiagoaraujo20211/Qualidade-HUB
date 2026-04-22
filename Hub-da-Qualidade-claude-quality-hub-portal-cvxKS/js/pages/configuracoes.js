// =====================================================
// CONFIGURAÃ‡Ã•ES
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['configuracoes'] = {
    render: function (container) {
      var aba = 'indicadores';
      var E=Utils.esc;
      var filtroIndBusca='', filtroIndSeg='', filtroIndSetor='', filtroIndStatus='';
      var filtroFilBusca='', filtroFilSeg='', filtroFilStatus='';
      var filtroMGPBusca='', filtroPadBusca='';
      var filtroLancBusca='', filtroLancFilial='', filtroLancInd='';
      var ABAS=[{k:'indicadores',l:'Indicadores'},{k:'filiais',l:'Filiais'},{k:'mgp',l:'MGP'},{k:'padroes',l:'Padrões'},{k:'lancamentos',l:'Lançamentos'},{k:'monitoramento-semanal',l:'Acompanhamentos'},{k:'parametros',l:'Parâmetros'},{k:'dados',l:'Dados'}];

      function draw() {
        container.innerHTML='<div>'
          +'<div class="tabs">'+ABAS.map(function(a){return '<button class="tab-btn'+(a.k===aba?' active':'')+'" data-tab="'+a.k+'">'+a.l+'</button>';}).join('')+'</div>'
          +'<div id="cfg-content" style="padding-top:16px;"></div>'
          +'</div>';
        container.querySelectorAll('.tab-btn').forEach(function(btn){btn.onclick=function(){aba=btn.dataset.tab;draw();};});
        var c=container.querySelector('#cfg-content');
        if(aba==='indicadores') drawInds(c);
        else if(aba==='filiais') drawFiliais(c);
        else if(aba==='mgp') drawMGP(c);
        else if(aba==='padroes') drawPadroes(c);
        else if(aba==='lancamentos') drawLancamentos(c);
        else if(aba==='monitoramento-semanal') drawMonitoramentoSemanal(c);
        else if(aba==='parametros') drawParams(c);
        else if(aba==='dados') drawDados(c);
      }

      function drawInds(el) {
        var allInds=Store.getArray('indicadores');
        var inds=allInds.slice();
        var b=filtroIndBusca.toLowerCase();
        if(b) inds=inds.filter(function(i){return (i.nome||'').toLowerCase().indexOf(b)>=0||(i.tipo||'').toLowerCase().indexOf(b)>=0||(i.unidade||'').toLowerCase().indexOf(b)>=0||(i.aliases||[]).join(' ').toLowerCase().indexOf(b)>=0;});
        if(filtroIndSeg) inds=inds.filter(function(i){return i.segmento===filtroIndSeg;});
        if(filtroIndSetor) inds=inds.filter(function(i){return i.setor===filtroIndSetor;});
        if(filtroIndStatus!=='') inds=inds.filter(function(i){return String(i.ativo)===filtroIndStatus;});
        var segOpts='<option value="">Todos</option>'+Utils.SEGMENTOS.map(function(s){return '<option value="'+s.value+'"'+(s.value===filtroIndSeg?' selected':'')+'>'+s.label+'</option>';}).join('');
        var setOpts='<option value="">Todos</option>'+Utils.SETORES.map(function(s){return '<option value="'+s.value+'"'+(s.value===filtroIndSetor?' selected':'')+'>'+s.label+'</option>';}).join('');
        el.innerHTML='<div class="flex items-center justify-between mb-3"><span class="text-muted text-sm">'+inds.length+' de '+allInds.length+' indicadores</span><button class="btn btn-primary btn-sm" id="btn-ni">+ Novo</button></div>'
          +'<div class="filter-bar" style="margin-bottom:12px;">'
          +'<div class="filter-field" style="flex:1;min-width:180px;"><label class="filter-label">Busca</label><input type="search" class="filter-control" id="cfg-ind-busca" value="'+E(filtroIndBusca)+'" placeholder="Nome, tipo, alias..."/></div>'
          +'<div class="filter-field"><label class="filter-label">Segmento</label><select class="filter-control" id="cfg-ind-seg">'+segOpts+'</select></div>'
          +'<div class="filter-field"><label class="filter-label">Setor</label><select class="filter-control" id="cfg-ind-setor">'+setOpts+'</select></div>'
          +'<div class="filter-field"><label class="filter-label">Status</label><select class="filter-control" id="cfg-ind-status"><option value="">Todos</option><option value="true"'+(filtroIndStatus==='true'?' selected':'')+'>Ativos</option><option value="false"'+(filtroIndStatus==='false'?' selected':'')+'>Inativos</option></select></div>'
          +'</div>'
          +'<div class="table-wrap"><table><thead><tr><th>Nome</th><th>Seg.</th><th>Setor</th><th>Tipo</th><th>Meta</th><th>Peso</th><th>Status</th><th></th></tr></thead><tbody>'
          +inds.map(function(i){
            return '<tr><td style="font-weight:500;">'+E(i.nome)+'</td><td>'+Utils.badgeSegmento(i.segmento)+'</td><td>'+Utils.labelSetor(i.setor)+'</td>'
              +'<td><span class="badge badge-neutral">'+i.tipo+'</span></td><td>'+i.meta+' '+i.unidade+'</td><td>'+i.peso+'</td>'
              +'<td><span class="badge '+(i.ativo?'badge-success':'badge-neutral')+'">'+(i.ativo?'Ativo':'Inativo')+'</span></td>'
              +'<td><div class="flex gap-1"><button class="btn btn-ghost btn-sm btn-ei" data-id="'+i.id+'">âœ</button><button class="btn btn-ghost btn-sm btn-di text-danger" data-id="'+i.id+'">ðŸ—‘</button></div></td></tr>';
          }).join('')+'</tbody></table></div>';
        el.querySelector('#cfg-ind-busca').oninput=function(){filtroIndBusca=this.value;drawInds(el);};
        el.querySelector('#cfg-ind-seg').onchange=function(){filtroIndSeg=this.value;drawInds(el);};
        el.querySelector('#cfg-ind-setor').onchange=function(){filtroIndSetor=this.value;drawInds(el);};
        el.querySelector('#cfg-ind-status').onchange=function(){filtroIndStatus=this.value;drawInds(el);};
        el.querySelector('#btn-ni').onclick=function(){openFormInd(null,function(){drawInds(el);});};
        el.querySelectorAll('.btn-ei').forEach(function(btn){btn.onclick=function(){var i=Store.getArray('indicadores').find(function(x){return x.id===btn.dataset.id;});if(i)openFormInd(i,function(){drawInds(el);});};});
        el.querySelectorAll('.btn-di').forEach(function(btn){btn.onclick=function(){UI.confirm('Excluir este indicador?').then(function(ok){if(!ok)return;Store.setArray('indicadores',Store.getArray('indicadores').filter(function(x){return x.id!==btn.dataset.id;}));UI.Toast.success('ExcluÃ­do.');drawInds(el);});};});
      }

      function drawFiliais(el) {
        var allFs=Store.getArray('filiais');
        var fs=allFs.slice();
        var b=filtroFilBusca.toLowerCase();
        if(b) fs=fs.filter(function(f){return (f.nome||'').toLowerCase().indexOf(b)>=0||(f.conta||'').toLowerCase().indexOf(b)>=0;});
        if(filtroFilSeg) fs=fs.filter(function(f){return f.segmentos&&f.segmentos.indexOf(filtroFilSeg)>=0;});
        if(filtroFilStatus!=='') fs=fs.filter(function(f){return String(f.ativo)===filtroFilStatus;});
        var segOpts='<option value="">Todos</option>'+Utils.SEGMENTOS.map(function(s){return '<option value="'+s.value+'"'+(s.value===filtroFilSeg?' selected':'')+'>'+s.label+'</option>';}).join('');
        el.innerHTML='<div class="flex items-center justify-between mb-3"><span class="text-muted text-sm">'+fs.length+' de '+allFs.length+' filial(is)</span></div>'
          +'<div class="filter-bar" style="margin-bottom:12px;">'
          +'<div class="filter-field" style="flex:1;min-width:180px;"><label class="filter-label">Busca</label><input type="search" class="filter-control" id="cfg-fil-busca" value="'+E(filtroFilBusca)+'" placeholder="Nome ou conta..."/></div>'
          +'<div class="filter-field"><label class="filter-label">Segmento</label><select class="filter-control" id="cfg-fil-seg">'+segOpts+'</select></div>'
          +'<div class="filter-field"><label class="filter-label">Status</label><select class="filter-control" id="cfg-fil-status"><option value="">Todos</option><option value="true"'+(filtroFilStatus==='true'?' selected':'')+'>Ativas</option><option value="false"'+(filtroFilStatus==='false'?' selected':'')+'>Inativas</option></select></div>'
          +'</div>'
          +'<div class="table-wrap"><table><thead><tr><th>Nome</th><th>Conta</th><th>Segmentos</th><th>Status</th></tr></thead><tbody>'
          +fs.map(function(f){return '<tr><td><a href="#/filiais/'+f.id+'" style="color:#2563eb;">'+E(f.nome)+'</a></td><td>'+E(f.conta)+'</td><td>'+f.segmentos.map(Utils.badgeSegmento.bind(Utils)).join('')+'</td><td><span class="badge '+(f.ativo?'badge-success':'badge-neutral')+'">'+(f.ativo?'Ativa':'Inativa')+'</span></td></tr>';}).join('')
          +'</tbody></table></div>'
          +'<div class="mt-3 text-xs text-muted">Para editar filiais acesse a pÃ¡gina <a href="#/filiais" style="color:#2563eb;">Filiais</a>.</div>';
        el.querySelector('#cfg-fil-busca').oninput=function(){filtroFilBusca=this.value;drawFiliais(el);};
        el.querySelector('#cfg-fil-seg').onchange=function(){filtroFilSeg=this.value;drawFiliais(el);};
        el.querySelector('#cfg-fil-status').onchange=function(){filtroFilStatus=this.value;drawFiliais(el);};
      }

      function drawMGP(el) {
        var allFunds=Store.getArray('mgpFundamentos').sort(function(a,b){return a.ordem-b.ordem;});
        var allQuests=Store.getArray('mgpQuestoes').sort(function(a,b){return a.ordem-b.ordem;});
        var funds=allFunds.slice();
        var quests=allQuests.slice();
        var b=filtroMGPBusca.toLowerCase();
        if(b){
          funds=allFunds.filter(function(f){return (f.nome||'').toLowerCase().indexOf(b)>=0||allQuests.some(function(q){return q.fundamentoId===f.id&&((q.codigo||'').toLowerCase().indexOf(b)>=0||(q.texto||q.titulo||'').toLowerCase().indexOf(b)>=0);});});
          quests=allQuests.filter(function(q){var f=allFunds.find(function(x){return x.id===q.fundamentoId;})||{};return (f.nome||'').toLowerCase().indexOf(b)>=0||(q.codigo||'').toLowerCase().indexOf(b)>=0||(q.texto||q.titulo||'').toLowerCase().indexOf(b)>=0;});
        }
        el.innerHTML='<div class="flex items-center justify-between mb-3"><span class="text-muted text-sm">'+funds.length+' fundamentos Â· '+quests.length+' questÃµes</span><button class="btn btn-primary btn-sm" id="btn-nf">+ Fundamento</button></div>'
          +'<div class="filter-bar" style="margin-bottom:12px;">'
          +'<div class="filter-field" style="flex:1;min-width:180px;"><label class="filter-label">Busca</label><input type="search" class="filter-control" id="cfg-mgp-busca" value="'+E(filtroMGPBusca)+'" placeholder="Fundamento, codigo ou questao..."/></div>'
          +'</div>'
          +funds.map(function(f){
            var qs=quests.filter(function(q){return q.fundamentoId===f.id;});
            return '<div class="accordion-item" id="acc-'+f.id+'"><div class="accordion-header" data-acc="'+f.id+'"><span>'+E(f.nome)+'</span><span class="accordion-arrow">â–¼</span></div>'
              +'<div class="accordion-body"><div class="flex items-center justify-between mb-2"><span class="text-xs text-muted">'+qs.length+' questÃµes</span><button class="btn btn-secondary btn-sm btn-nq" data-fid="'+f.id+'">+ QuestÃ£o</button></div>'
              +'<div class="table-wrap"><table><thead><tr><th>CÃ³digo</th><th>TÃ­tulo</th><th>Peso</th><th></th></tr></thead><tbody>'
              +qs.map(function(q){return '<tr><td>'+(q.codigo?E(q.codigo):'â€”')+'</td><td>'+E(q.texto||q.titulo||'')+'</td><td>'+q.peso+'</td><td><button class="btn btn-ghost btn-sm text-danger btn-dq" data-id="'+q.id+'">ðŸ—‘</button></td></tr>';}).join('')
              +'</tbody></table></div></div></div>';
          }).join('');
        el.querySelector('#cfg-mgp-busca').oninput=function(){filtroMGPBusca=this.value;drawMGP(el);};
        el.querySelectorAll('.accordion-header').forEach(function(h){h.onclick=function(){el.querySelector('#acc-'+h.dataset.acc).classList.toggle('open');};});
        el.querySelector('#btn-nf').onclick=function(){var nome=prompt('Nome do fundamento:');if(!nome)return;var all=Store.getArray('mgpFundamentos');all.push({id:Utils.uid(),nome:nome,descricao:'',ordem:all.length+1,ativo:true});Store.setArray('mgpFundamentos',all);UI.Toast.success('Criado.');drawMGP(el);};
        el.querySelectorAll('.btn-nq').forEach(function(btn){btn.onclick=function(){var t=prompt('Texto da questÃ£o:');if(!t)return;var all=Store.getArray('mgpQuestoes');all.push({id:Utils.uid(),fundamentoId:btn.dataset.fid,texto:t,descricao:'',peso:1.0,ordem:all.length+1,ativo:true});Store.setArray('mgpQuestoes',all);UI.Toast.success('QuestÃ£o criada.');drawMGP(el);};});
        el.querySelectorAll('.btn-dq').forEach(function(btn){btn.onclick=function(){UI.confirm('Excluir esta questÃ£o?').then(function(ok){if(!ok)return;Store.setArray('mgpQuestoes',Store.getArray('mgpQuestoes').filter(function(x){return x.id!==btn.dataset.id;}));UI.Toast.success('ExcluÃ­da.');drawMGP(el);});};});
      }

      function drawPadroes(el) {
        var allGrupos=Store.getArray('padraoGrupos').filter(function(g){return g.ativo;}).sort(function(a,b){return a.ordem-b.ordem;});
        var allItens=Store.getArray('padraoItens').filter(function(i){return i.ativo;});
        var grupos=allGrupos.slice();
        var itens=allItens.slice();
        var b=filtroPadBusca.toLowerCase();
        if(b){
          grupos=allGrupos.filter(function(g){return (g.nome||'').toLowerCase().indexOf(b)>=0||(g.descricao||'').toLowerCase().indexOf(b)>=0||allItens.some(function(i){return i.grupoId===g.id&&((i.nome||'').toLowerCase().indexOf(b)>=0||(i.regra||'').toLowerCase().indexOf(b)>=0);});});
          itens=allItens.filter(function(i){var g=allGrupos.find(function(x){return x.id===i.grupoId;})||{};return (g.nome||'').toLowerCase().indexOf(b)>=0||(i.nome||'').toLowerCase().indexOf(b)>=0||(i.regra||'').toLowerCase().indexOf(b)>=0;});
        }
        var totalDem=itens.filter(function(i){return i['geraDem\u00e9rito'];}).reduce(function(s,i){return s+(i['pontoDem\u00e9rito']||0);},0);
        el.innerHTML='<div class="text-sm text-muted mb-3">'+grupos.length+' grupo(s) Â· '+itens.length+' item(ns) Â· DemÃ©rito potencial: <strong>'+totalDem.toFixed(1)+' pts</strong>'
          +' <a href="#/padroes" class="btn btn-primary btn-sm" style="margin-left:12px;">Gerenciar PadrÃµes â†’</a></div>'
          +'<div class="filter-bar" style="margin-bottom:12px;">'
          +'<div class="filter-field" style="flex:1;min-width:180px;"><label class="filter-label">Busca</label><input type="search" class="filter-control" id="cfg-pad-busca" value="'+E(filtroPadBusca)+'" placeholder="Grupo, item ou regra..."/></div>'
          +'</div>'
          +'<div class="table-wrap"><table><thead><tr><th>Grupo</th><th>Itens</th><th>Gera Dem.</th></tr></thead><tbody>'
          +grupos.map(function(g){
            var iG=itens.filter(function(i){return i.grupoId===g.id;});
            var dem=iG.filter(function(i){return i['geraDem\u00e9rito'];}).length;
            return '<tr><td style="font-weight:500;">'+E(g.nome)+'</td><td>'+iG.length+'</td><td>'+(dem>0?'<span class="badge badge-warning">'+dem+' item(ns)</span>':'â€”')+'</td></tr>';
          }).join('')
          +'</tbody></table></div>'
          +(grupos.length===0?'<div class="text-sm text-muted" style="margin-top:10px;">Nenhum grupo. <a href="#/padroes">Acesse a pÃ¡gina PadrÃµes</a> para criar.</div>':'');
        el.querySelector('#cfg-pad-busca').oninput=function(){filtroPadBusca=this.value;drawPadroes(el);};
      }

      function drawLancamentos(el) {
        var filiais=Store.getArray('filiais').filter(function(f){return f.ativo;});
        var inds=Store.getArray('indicadores').filter(function(i){return i.ativo;});
        var hoje=Utils.today().slice(0,7);
        var filOpts=filiais.map(function(f){return '<option value="'+f.id+'">'+E(f.nome)+'</option>';}).join('');
        var indOpts=inds.map(function(i){return '<option value="'+i.id+'">'+E(i.nome)+' ('+i.unidade+')</option>';}).join('');
        var filFiltroOpts=filiais.map(function(f){return '<option value="'+f.id+'"'+(f.id===filtroLancFilial?' selected':'')+'>'+E(f.nome)+'</option>';}).join('');
        var indFiltroOpts=inds.map(function(i){return '<option value="'+i.id+'"'+(i.id===filtroLancInd?' selected':'')+'>'+E(i.nome)+' ('+i.unidade+')</option>';}).join('');

        function listHtml() {
          var lancs=Store.getArray('lancamentos').slice();
          var b=filtroLancBusca.toLowerCase();
          if(filtroLancFilial) lancs=lancs.filter(function(l){return l.filialId===filtroLancFilial;});
          if(filtroLancInd) lancs=lancs.filter(function(l){return l.indicadorId===filtroLancInd;});
          if(b) lancs=lancs.filter(function(l){var fil=filiais.find(function(f){return f.id===l.filialId;})||{};var ind=inds.find(function(i){return i.id===l.indicadorId;})||{};return (fil.nome||'').toLowerCase().indexOf(b)>=0||(ind.nome||'').toLowerCase().indexOf(b)>=0||(l.competencia||'').toLowerCase().indexOf(b)>=0;});
          lancs=lancs.sort(function(a,b){return b.competencia>a.competencia?1:-1;}).slice(0,40);
          if(lancs.length===0) return '<div class="text-muted text-sm" style="padding:12px 0;">Nenhum lanÃ§amento.</div>';
          return '<div class="table-wrap"><table><thead><tr><th>MÃªs</th><th>Filial</th><th>Indicador</th><th>Resultado</th><th>Faixa</th><th>Pts</th><th></th></tr></thead><tbody>'
            +lancs.map(function(l){
              var fil=filiais.find(function(f){return f.id===l.filialId;}),ind=inds.find(function(i){return i.id===l.indicadorId;});
              return '<tr><td>'+Utils.formatCompetencia(l.competencia)+'</td><td>'+E(fil?fil.nome:'â€”')+'</td><td>'+E(ind?ind.nome:l.indicadorId)+'</td>'
                +'<td><strong>'+l.resultado+'</strong>'+(ind?' '+ind.unidade:'')+'</td><td>'+Utils.badgeFaixa(l.faixa)+'</td><td>'+l.pontos+'</td>'
                +'<td><button class="btn btn-ghost btn-sm text-danger btn-dl" data-id="'+l.id+'">ðŸ—‘</button></td></tr>';
            }).join('')+'</tbody></table></div>';
        }

        function render() {
          el.innerHTML='<div style="display:flex;flex-direction:column;gap:20px;">'
            +'<div class="card" style="max-width:520px;"><div class="card-title" style="margin-bottom:14px;">Novo LanÃ§amento</div>'
            +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">'
            +'<div class="form-group"><label class="form-label">MÃªs *</label><input type="month" class="form-control" id="lanc-mes" value="'+hoje+'"/></div>'
            +'<div class="form-group"><label class="form-label">Filial *</label><select class="form-control" id="lanc-filial"><option value="">Selecioneâ€¦</option>'+filOpts+'</select></div>'
            +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Indicador *</label><select class="form-control" id="lanc-ind"><option value="">Selecioneâ€¦</option>'+indOpts+'</select></div>'
            +'<div class="form-group"><label class="form-label">Resultado *</label><input type="number" class="form-control" id="lanc-res" step="0.01" placeholder="0"/></div>'
            +'<div class="form-group" style="display:flex;align-items:flex-end;"><button class="btn btn-primary" id="btn-salvar-lanc" style="width:100%;">Salvar LanÃ§amento</button></div>'
            +'</div></div>'
            +'<div class="card" style="padding:0;"><div class="card-header" style="padding:12px 18px 10px;"><div class="card-title">Ãšltimos 40 lanÃ§amentos</div></div><div style="padding:0 8px 12px;">'+listHtml()+'</div></div>'
            +'</div>';

          var lancCard=el.querySelectorAll('.card')[1];
          if(lancCard) lancCard.insertAdjacentHTML('beforebegin','<div class="filter-bar"><div class="filter-field" style="flex:1;min-width:180px;"><label class="filter-label">Busca</label><input type="search" class="filter-control" id="cfg-lanc-busca" value="'+E(filtroLancBusca)+'" placeholder="Filial, indicador ou competencia..."/></div><div class="filter-field"><label class="filter-label">Filial</label><select class="filter-control" id="cfg-lanc-fil"><option value="">Todas</option>'+filFiltroOpts+'</select></div><div class="filter-field"><label class="filter-label">Indicador</label><select class="filter-control" id="cfg-lanc-ind"><option value="">Todos</option>'+indFiltroOpts+'</select></div></div>');
          el.querySelector('#cfg-lanc-busca').oninput=function(){filtroLancBusca=this.value;render();};
          el.querySelector('#cfg-lanc-fil').onchange=function(){filtroLancFilial=this.value;render();};
          el.querySelector('#cfg-lanc-ind').onchange=function(){filtroLancInd=this.value;render();};

          el.querySelector('#btn-salvar-lanc').onclick=function(){
            var mes=document.getElementById('lanc-mes').value;
            var filId=document.getElementById('lanc-filial').value;
            var indId=document.getElementById('lanc-ind').value;
            var res=parseFloat(document.getElementById('lanc-res').value);
            if(!mes||!filId||!indId||isNaN(res)){UI.Toast.error('Preencha todos os campos.');return;}
            var ind=inds.find(function(i){return i.id===indId;});
            var calc=Utils.calcPontuacao(res,ind);
            var lanc={id:Utils.uid(),filialId:filId,indicadorId:indId,competencia:mes,resultado:res,meta:ind?ind.meta:0,faixa:calc.faixa,pontos:calc.pontos,atingiuMeta:ind?res>=ind.meta:false,criadoEm:Utils.isoNow()};
            var lancs=Store.getArray('lancamentos');
            var ei=lancs.findIndex(function(l){return l.filialId===filId&&l.indicadorId===indId&&l.competencia===mes;});
            if(ei!==-1){lancs[ei]=Object.assign({},lancs[ei],lanc,{id:lancs[ei].id});}else{lancs.push(lanc);}
            Store.setArray('lancamentos',lancs);
            var hist=Store.getArray('historico');
            var hi=hist.findIndex(function(h){return h.filialId===filId&&h.indicadorId===indId&&h.competencia===mes;});
            var hItem={id:Utils.uid(),filialId:filId,indicadorId:indId,competencia:mes,resultado:res,faixa:calc.faixa,pontos:calc.pontos,criadoEm:Utils.isoNow()};
            if(hi!==-1){hist[hi]=Object.assign({},hist[hi],hItem,{id:hist[hi].id});}else{hist.push(hItem);}
            Store.setArray('historico',hist);
            UI.Toast.success('LanÃ§amento salvo.');
            render();
          };

          el.querySelectorAll('.btn-dl').forEach(function(btn){
            btn.onclick=function(){
              UI.confirm('Excluir este lanÃ§amento?').then(function(ok){
                if(!ok)return;
                Store.setArray('lancamentos',Store.getArray('lancamentos').filter(function(l){return l.id!==btn.dataset.id;}));
                UI.Toast.success('Removido.');
                render();
              });
            };
          });
        }
        render();
      }

      function normalizeAcompanhamentoDef(item) {
        item=item||{};
        return {
          id:item.id||Utils.uid(),
          nome:item.nome||'Acompanhamento',
          segmento:item.segmento||'caminhoes',
          setor:item.setor||'vendas',
          tipoLayout:item.tipoLayout||item.layoutTipo||'sistematica-vendas',
          parserTipo:item.parserTipo||'sistematica-vendas',
          periodicidadeLabel:item.periodicidadeLabel||'Semanal + acumulado',
          ordem:Number(item.ordem||1),
          ativo:item.ativo!==false,
          aliasesFilial:item.aliasesFilial||{},
          casasPorConta:item.casasPorConta||{}
        };
      }

      function getAcompanhamentosConfig() {
        var cfg=Store.getConfig();
        var ms=cfg.acompanhamentos||cfg.monitoramentoSemanal||{};
        if(!Array.isArray(ms.definicoes)||!ms.definicoes.length){
          ms.definicoes=[{
            id:'ac-sistematica-vendas',
            nome:'Sistematica de Vendas',
            segmento:'caminhoes',
            setor:'vendas',
            tipoLayout:'sistematica-vendas',
            parserTipo:'sistematica-vendas',
            periodicidadeLabel:'Semanal + acumulado',
            ordem:1,
            ativo:true,
            aliasesFilial:{'2A074720':'Londrina'},
            casasPorConta:{}
          }];
        }
        ms.definicoes=ms.definicoes.map(normalizeAcompanhamentoDef);
        if(!ms.selectedId) ms.selectedId=ms.definicoes[0].id;
        return ms;
      }

      function saveAcompanhamentosConfig(ms) {
        var cfg=Store.getConfig();
        var payload={
          selectedId:ms.selectedId,
          definicoes:(ms.definicoes||[]).map(normalizeAcompanhamentoDef)
        };
        cfg.acompanhamentos=payload;
        cfg.monitoramentoSemanal=payload;
        Store.setConfig(cfg);
      }

      function aliasesToText(obj) {
        obj=obj||{};
        return Object.keys(obj).sort().map(function(k){ return k+'='+obj[k]; }).join('\n');
      }

      function textToAliases(txt) {
        var out={};
        String(txt||'').split(/\r?\n/).forEach(function(line){
          var raw=line.trim();
          if(!raw) return;
          var idx=raw.indexOf('=');
          if(idx<0) return;
          var key=raw.slice(0,idx).trim();
          var val=raw.slice(idx+1).trim();
          if(key&&val) out[key]=val;
        });
        return out;
      }

      function openFormMonitoramento(item, onSave) {
        var isNew=!item;
        var current=item||{
          id:Utils.uid(),
          nome:'',
          segmento:'caminhoes',
          setor:'vendas',
          tipoLayout:'sistematica-vendas',
          parserTipo:'sistematica-vendas',
          periodicidadeLabel:'Semanal + acumulado',
          ordem:1,
          ativo:true,
          aliasesFilial:{},
          casasPorConta:{}
        };
        var segOpts=Utils.SEGMENTOS.map(function(s){return '<option value="'+s.value+'"'+(s.value===current.segmento?' selected':'')+'>'+s.label+'</option>';}).join('');
        var setOpts=Utils.SETORES.map(function(s){return '<option value="'+s.value+'"'+(s.value===current.setor?' selected':'')+'>'+s.label+'</option>';}).join('');
        UI.Modal.open({
          title:isNew?'Novo acompanhamento':'Editar acompanhamento',
          size:'modal-lg',
          body:'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">'
            +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Nome *</label><input class="form-control" id="msf-nome" value="'+E(current.nome)+'" placeholder="Ex: Sistematica de Vendas"/></div>'
            +'<div class="form-group"><label class="form-label">Segmento</label><select class="form-control" id="msf-seg">'+segOpts+'</select></div>'
            +'<div class="form-group"><label class="form-label">Setor</label><select class="form-control" id="msf-set">'+setOpts+'</select></div>'
            +'<div class="form-group"><label class="form-label">Layout</label><input class="form-control" id="msf-layout" value="'+E(current.tipoLayout||'sistematica-vendas')+'" placeholder="Ex: sistematica-vendas"/></div>'
            +'<div class="form-group"><label class="form-label">Parser</label><input class="form-control" id="msf-parser" value="'+E(current.parserTipo||'sistematica-vendas')+'" placeholder="Ex: sistematica-vendas"/></div>'
            +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Periodicidade exibida</label><input class="form-control" id="msf-periodicidade" value="'+E(current.periodicidadeLabel||'Semanal + acumulado')+'" placeholder="Ex: Semanal + acumulado"/></div>'
            +'<div class="form-group"><label class="form-label">Ordem</label><input type="number" class="form-control" id="msf-ord" value="'+Number(current.ordem||1)+'"/></div>'
            +'<div class="form-group"><label class="form-label">Status</label><select class="form-control" id="msf-ativo"><option value="true"'+(current.ativo!==false?' selected':'')+'>Ativo</option><option value="false"'+(current.ativo===false?' selected':'')+'>Inativo</option></select></div>'
            +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Aliases de filial por conta</label><textarea class="form-control" id="msf-alias-filial" rows="5" placeholder="2A074720=Londrina">'+E(aliasesToText(current.aliasesFilial))+'</textarea><div class="text-xs text-muted" style="margin-top:4px;">Use uma linha por conta no formato conta=nome auxiliar.</div></div>'
            +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Casa por conta</label><textarea class="form-control" id="msf-casa-conta" rows="5" placeholder="26073000=Vegrande">'+E(aliasesToText(current.casasPorConta))+'</textarea><div class="text-xs text-muted" style="margin-top:4px;">Use uma linha por conta no formato conta=casa.</div></div>'
            +'</div>',
          footer:'<button class="btn btn-secondary" id="msf-cancel">Cancelar</button><button class="btn btn-primary" id="msf-save">Salvar</button>'
        });
        setTimeout(function(){
          document.getElementById('msf-cancel').onclick=function(){ UI.Modal.close(); };
          document.getElementById('msf-save').onclick=function(){
            var nome=(document.getElementById('msf-nome').value||'').trim();
            if(!nome){ UI.Toast.error('Nome obrigatorio.'); return; }
            var ms=getAcompanhamentosConfig();
            var novo=Object.assign({},current,{
              nome:nome,
              segmento:document.getElementById('msf-seg').value,
              setor:document.getElementById('msf-set').value,
              tipoLayout:(document.getElementById('msf-layout').value||'').trim()||'sistematica-vendas',
              parserTipo:(document.getElementById('msf-parser').value||'').trim()||'sistematica-vendas',
              periodicidadeLabel:(document.getElementById('msf-periodicidade').value||'').trim()||'Semanal + acumulado',
              ordem:Number(document.getElementById('msf-ord').value||1),
              ativo:document.getElementById('msf-ativo').value==='true',
              aliasesFilial:textToAliases(document.getElementById('msf-alias-filial').value),
              casasPorConta:textToAliases(document.getElementById('msf-casa-conta').value)
            });
            var idx=ms.definicoes.findIndex(function(x){return x.id===novo.id;});
            if(idx>=0) ms.definicoes[idx]=novo; else ms.definicoes.push(novo);
            if(ms.selectedId===current.id||!ms.selectedId) ms.selectedId=novo.id;
            saveAcompanhamentosConfig(ms);
            UI.Toast.success('Acompanhamento salvo.');
            if(typeof onSave==='function') onSave();
          };
        },0);
      }

      function drawMonitoramentoSemanal(el) {
        var ms=getAcompanhamentosConfig();
        var defs=ms.definicoes.slice().sort(function(a,b){ return Number(a.ordem||0)-Number(b.ordem||0); });
        var imports=Store.getArray('acompanhamentosImportacoes');
        if(!imports.length) imports=Store.getArray('monitoramentoSemanalImportacoes');
        var regs=Store.getArray('acompanhamentosRegistros');
        if(!regs.length) regs=Store.getArray('monitoramentoSemanalRegistros');
        el.innerHTML='<div class="flex items-center justify-between mb-3"><span class="text-muted text-sm">'+defs.length+' acompanhamento(s)</span><button class="btn btn-primary btn-sm" id="btn-ms-novo">+ Novo</button></div>'
          +'<div class="table-wrap"><table><thead><tr><th>Nome</th><th>Segmento</th><th>Setor</th><th>Layout</th><th>Periodicidade</th><th>Ordem</th><th>Ativo</th><th>Dados</th><th></th></tr></thead><tbody>'
          +defs.map(function(item){
            var totalRegs=regs.filter(function(r){return (r.acompanhamentoId||r.acompId)===item.id;}).length;
            var totalImports=imports.filter(function(i){return (i.acompanhamentoId||i.acompId)===item.id;}).length;
            return '<tr><td style="font-weight:600;">'+E(item.nome)+'</td><td>'+Utils.badgeSegmento(item.segmento)+'</td><td>'+Utils.labelSetor(item.setor)+'</td><td><span class="text-xs text-muted">'+E(item.tipoLayout||'sistematica-vendas')+'</span></td><td><span class="text-xs text-muted">'+E(item.periodicidadeLabel||'')+'</span></td><td>'+Number(item.ordem||0)+'</td><td><span class="badge '+(item.ativo!==false?'badge-success':'badge-neutral')+'">'+(item.ativo!==false?'Ativo':'Inativo')+'</span></td><td><span class="text-xs text-muted">'+totalRegs+' registro(s) · '+totalImports+' importacao(oes)</span></td><td><div class="flex gap-1"><button class="btn btn-ghost btn-sm btn-ms-edit" data-id="'+item.id+'">✏</button><button class="btn btn-ghost btn-sm btn-ms-del text-danger" data-id="'+item.id+'">🗑</button></div></td></tr>';
          }).join('')
          +'</tbody></table></div>'
          +'<div class="mt-3 text-xs text-muted">Os dados de acompanhamentos ficam separados de Indicadores e Lancamentos mensais.</div>';
        el.querySelector('#btn-ms-novo').onclick=function(){ openFormMonitoramento(null,function(){ drawMonitoramentoSemanal(el); }); };
        el.querySelectorAll('.btn-ms-edit').forEach(function(btn){
          btn.onclick=function(){
            var item=defs.find(function(x){ return x.id===btn.dataset.id; });
            if(item) openFormMonitoramento(item,function(){ drawMonitoramentoSemanal(el); });
          };
        });
        el.querySelectorAll('.btn-ms-del').forEach(function(btn){
          btn.onclick=function(){
            UI.confirm('Excluir este acompanhamento?').then(function(ok){
              if(!ok) return;
              var current=getAcompanhamentosConfig();
              current.definicoes=current.definicoes.filter(function(x){ return x.id!==btn.dataset.id; });
              if(current.selectedId===btn.dataset.id) current.selectedId=(current.definicoes[0]||{}).id||'';
              saveAcompanhamentosConfig(current);
              UI.Toast.success('Acompanhamento excluido.');
              drawMonitoramentoSemanal(el);
            });
          };
        });
      }

      function drawParams(el) {
        var cfg=Store.getConfig();
        var mesAtual=Utils.today().slice(0,7);
        el.innerHTML='<div class="card" style="max-width:520px;"><div class="card-title" style="margin-bottom:16px;">ParÃ¢metros Gerais</div>'
          +'<div style="display:flex;flex-direction:column;gap:14px;">'
          +'<div class="form-group"><label class="form-label">Nome da Empresa</label>'
          +'<input class="form-control" id="cfg-emp" value="'+E(cfg.nomeEmpresa||'Hub da Qualidade')+'" placeholder="Ex: Grupo Qualidade MB"/></div>'
          +'<div class="form-group"><label class="form-label">CompetÃªncia Ativa <span class="text-muted text-xs">(mÃªs padrÃ£o em lanÃ§amentos, auditorias e reuniÃµes)</span></label>'
          +'<input type="month" class="form-control" id="cfg-comp" value="'+(cfg.competenciaAtiva||mesAtual)+'"/></div>'
          +'<hr style="border:none;border-top:1px solid var(--border);margin:4px 0;"/>'
          +'<div class="form-group"><label class="form-label">Dias de antecedÃªncia para alertas de vencimento</label>'
          +'<input type="number" class="form-control" id="cfg-dias" value="'+(cfg.parametros&&cfg.parametros.diasParaAlertaVencimento||7)+'" min="1" max="30"/></div>'
          +'<div class="form-group"><label class="form-label">PontuaÃ§Ã£o mÃ­nima para entrar na classificaÃ§Ã£o</label>'
          +'<input type="number" class="form-control" id="cfg-pts" value="'+(cfg.parametros&&cfg.parametros.pontuacaoMinimaClassificacao||60)+'" min="0" max="100"/></div>'
          +'<button class="btn btn-primary" id="btn-salvar">Salvar ParÃ¢metros</button>'
          +'</div></div>';
        el.querySelector('#btn-salvar').onclick=function(){
          var c=Store.getConfig();
          c.nomeEmpresa=document.getElementById('cfg-emp').value;
          c.competenciaAtiva=document.getElementById('cfg-comp').value||mesAtual;
          c.parametros=Object.assign({},c.parametros,{
            diasParaAlertaVencimento:Number(document.getElementById('cfg-dias').value),
            pontuacaoMinimaClassificacao:Number(document.getElementById('cfg-pts').value)
          });
          Store.setConfig(c);
          var emp=document.getElementById('navbar-empresa');
          if(emp) emp.textContent=c.nomeEmpresa;
          UI.Toast.success('ParÃ¢metros salvos.');
        };
      }

      function drawDados(el) {
        el.innerHTML='<div class="card" style="max-width:460px;"><div class="card-title" style="margin-bottom:8px;">Gerenciar Dados</div><div class="text-sm text-muted mb-4">AtenÃ§Ã£o: estas operaÃ§Ãµes sÃ£o irreversÃ­veis.</div>'
          +'<div style="display:flex;flex-direction:column;gap:10px;">'
          +'<button class="btn btn-danger" id="btn-limpar-lanc">Limpar todos os lanÃ§amentos</button>'
          +'<button class="btn btn-danger" id="btn-reset">Resetar TODOS os dados (seed inicial)</button>'
          +'</div></div>';
        el.querySelector('#btn-limpar-lanc').onclick=function(){UI.confirm('Apagar TODOS os lanÃ§amentos?').then(function(ok){if(!ok)return;Store.setArray('lancamentos',[]);UI.Toast.warning('LanÃ§amentos removidos.');});};
        el.querySelector('#btn-reset').onclick=function(){UI.confirm('Resetar TODOS os dados? Esta aÃ§Ã£o nÃ£o pode ser desfeita.').then(function(ok){if(!ok)return;Store.clearAll();UI.Toast.warning('Dados resetados. Recarregandoâ€¦');setTimeout(function(){window.location.reload();},1500);});};
      }

      draw();
    }
  };

  function openFormInd(indicador, onSave) {
    var isNew=!indicador, E=Utils.esc;
    var i=indicador||{id:Utils.uid(),nome:'',aliases:[],segmento:'caminhoes',setor:'vendas',tipo:'real',meta:85,unidade:'pts',peso:1.0,faixas:[],ativo:true,ordem:99,regra:'',calculo:'',ondeAcompanhar:'',responsavel:'',periodicidade:'mensal'};
    var segOpts=Utils.SEGMENTOS.map(function(s){return '<option value="'+s.value+'"'+(s.value===i.segmento?' selected':'')+'>'+s.label+'</option>';}).join('');
    var setOpts=Utils.SETORES.map(function(s){return '<option value="'+s.value+'"'+(s.value===i.setor?' selected':'')+'>'+s.label+'</option>';}).join('');

    // Faixas: cÃ³pia mutÃ¡vel para adicionar/remover linhas sem afetar o objeto original
    var faixasEdit = (i.faixas || []).slice().map(function(f){ return Object.assign({},f); });

    UI.Modal.open({title:isNew?'Novo Indicador':'Editar Indicador',size:'modal-lg',
      body:'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">'
        +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Nome *</label><input class="form-control" id="if-nome" value="'+E(i.nome)+'"/></div>'
        +'<div class="form-group"><label class="form-label">Segmento</label><select class="form-control" id="if-seg">'+segOpts+'</select></div>'
        +'<div class="form-group"><label class="form-label">Setor</label><select class="form-control" id="if-set">'+setOpts+'</select></div>'
        +'<div class="form-group"><label class="form-label">Tipo</label><select class="form-control" id="if-tipo"><option value="real"'+(i.tipo==='real'?' selected':'')+'>Real</option><option value="pre-requisito"'+(i.tipo==='pre-requisito'?' selected':'')+'>PrÃ©-Requisito</option><option value="mgp"'+(i.tipo==='mgp'?' selected':'')+'>MGP</option><option value="auxiliar"'+(i.tipo==='auxiliar'?' selected':'')+'>Auxiliar</option></select></div>'
        +'<div class="form-group"><label class="form-label">Meta</label><input type="number" class="form-control" id="if-meta" value="'+i.meta+'"/></div>'
        +'<div class="form-group"><label class="form-label">Unidade</label><input class="form-control" id="if-und" value="'+E(i.unidade)+'" placeholder="pts, %, R$â€¦"/></div>'
        +'<div class="form-group"><label class="form-label">Percentual?</label><select class="form-control" id="if-percent"><option value="true"'+((i.percentual===true||(i.percentual!==false&&i.unidade==='%'))?' selected':'')+'>Sim - interpretar como %</option><option value="false"'+((i.percentual===false||(i.percentual!==true&&i.unidade!=='%'))?' selected':'')+'>Nao - numero simples</option></select><div class="text-xs text-muted" style="margin-top:4px;">Use Sim para importar 0,97 como 97%.</div></div>'
        +'<div class="form-group"><label class="form-label">Peso</label><input type="number" class="form-control" id="if-peso" value="'+i.peso+'" step="0.1"/></div>'
        +'<div class="form-group"><label class="form-label">Status</label><select class="form-control" id="if-ativo"><option value="true"'+(i.ativo?' selected':'')+'>Ativo</option><option value="false"'+(!i.ativo?' selected':'')+'>Inativo</option></select></div>'
        +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Aliases (separados por vÃ­rgula)</label><input class="form-control" id="if-ali" value="'+E((i.aliases||[]).join(', '))+'" placeholder="alias1, alias2"/></div>'
        +'<div class="form-group"><label class="form-label">ResponsÃ¡vel</label><input class="form-control" id="if-resp" value="'+E(i.responsavel||'')+'" placeholder="Nome ou cargoâ€¦"/></div>'
        +'<div class="form-group"><label class="form-label">Periodicidade</label><select class="form-control" id="if-period"><option value="mensal"'+(i.periodicidade==='mensal'?' selected':'')+'>Mensal</option><option value="bimestral"'+(i.periodicidade==='bimestral'?' selected':'')+'>Bimestral</option><option value="trimestral"'+(i.periodicidade==='trimestral'?' selected':'')+'>Trimestral</option><option value="semestral"'+(i.periodicidade==='semestral'?' selected':'')+'>Semestral</option><option value="anual"'+(i.periodicidade==='anual'?' selected':'')+'>Anual</option></select></div>'
        +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Regra</label><textarea class="form-control" id="if-regra" rows="2" placeholder="DescriÃ§Ã£o da regra do indicadorâ€¦">'+E(i.regra||i.regras||'')+'</textarea></div>'
        +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">CÃ¡lculo</label><textarea class="form-control" id="if-calculo" rows="2" placeholder="FÃ³rmula ou mÃ©todo de cÃ¡lculoâ€¦">'+E(i.calculo||'')+'</textarea></div>'
        +'<div class="form-group" style="grid-column:1/-1;"><label class="form-label">Onde Acompanhar</label><textarea class="form-control" id="if-onde" rows="2" placeholder="Sistema, relatÃ³rio ou ferramenta onde verificarâ€¦">'+E(i.ondeAcompanhar||'')+'</textarea></div>'
        +'<div class="form-group" style="grid-column:1/-1;">'
          +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">'
            +'<label class="form-label" style="margin:0;">Faixas de Resultado <span class="text-muted text-xs">(mÃ¡x. 5 Â· Ã­ndice vazio = a definir)</span></label>'
            +'<button type="button" class="btn btn-ghost btn-sm" id="btn-add-faixa">+ Faixa</button>'
          +'</div>'
          +'<div id="if-faixas-wrap"></div>'
        +'</div>'
        +'</div>',
      footer:'<button class="btn btn-secondary" id="if-cancel">Cancelar</button><button class="btn btn-primary" id="if-save">Salvar</button>'
    });

    function colFaixasDoDOM() {
      return faixasEdit.map(function(f, idx) {
        var lbl = (document.getElementById('if-f-lbl-'+idx)||{}).value || '';
        var minEl = document.getElementById('if-f-min-'+idx);
        var minVal = (minEl && minEl.value !== '') ? Number(minEl.value) : null;
        var pts = Number((document.getElementById('if-f-pts-'+idx)||{value:0}).value || 0);
        return { faixa: f.faixa || ('faixa-'+(idx+1)), label: lbl, minimo: minVal, pontos: pts };
      });
    }

    // Paleta fixa posicional (faixa-1=melhor â€¦ faixa-5=pior)
    var FAIXA_CORES = [
      { bg:'rgba(52,211,153,0.18)',  border:'rgba(52,211,153,0.55)',  text:'#34d399', nome:'Faixa 1 â€” melhor'  },
      { bg:'rgba(251,191,36,0.18)',  border:'rgba(251,191,36,0.55)',  text:'#fbbf24', nome:'Faixa 2'           },
      { bg:'rgba(251,146,60,0.18)',  border:'rgba(251,146,60,0.55)',  text:'#fb923c', nome:'Faixa 3'           },
      { bg:'rgba(248,113,113,0.18)', border:'rgba(248,113,113,0.55)', text:'#f87171', nome:'Faixa 4'           },
      { bg:'rgba(153,27,27,0.22)',   border:'rgba(153,27,27,0.55)',   text:'#fca5a5', nome:'Faixa 5 â€” pior'    }
    ];

    // Atualiza sÃ³ os swatches sem re-renderizar a tabela inteira
    function updateSwatches() {
      var ptsMap = faixasEdit.map(function(f, idx) {
        var el = document.getElementById('if-f-pts-'+idx);
        return { idx: idx, pontos: el ? (parseFloat(el.value) || 0) : (f.pontos || 0) };
      });
      var sorted = ptsMap.slice().sort(function(a, b) { return b.pontos - a.pontos; });
      sorted.forEach(function(s, pos) {
        var sw = document.getElementById('if-f-swatch-'+s.idx);
        if (!sw) return;
        var cor = FAIXA_CORES[Math.min(pos, 4)];
        sw.style.background    = cor.bg;
        sw.style.borderColor   = cor.border;
        sw.title               = cor.nome;
      });
    }

    function calcPosAtual() {
      // Retorna mapa idxâ†’posiÃ§Ã£o (0-based) pela pontuaÃ§Ã£o atual (DOM ou faixasEdit)
      var pts = faixasEdit.map(function(f, idx) {
        var el = document.getElementById('if-f-pts-'+idx);
        return { idx: idx, pontos: el ? (parseFloat(el.value) || 0) : (f.pontos || 0) };
      });
      var sorted = pts.slice().sort(function(a, b) { return b.pontos - a.pontos; });
      var map = {};
      sorted.forEach(function(s, pos) { map[s.idx] = pos; });
      return map;
    }

    function syncAddBtn() {
      var btn = document.getElementById('btn-add-faixa');
      if (!btn) return;
      var at5 = faixasEdit.length >= 5;
      btn.disabled      = at5;
      btn.style.opacity = at5 ? '0.35' : '';
      btn.title         = at5 ? 'MÃ¡ximo de 5 faixas atingido' : '';
    }

    function renderFaixas() {
      var wrap = document.getElementById('if-faixas-wrap');
      if (!wrap) return;

      if (faixasEdit.length === 0) {
        wrap.innerHTML = '<div class="text-xs text-muted" style="padding:6px 0;">Nenhuma faixa configurada. Clique em "+ Faixa" para adicionar.</div>';
        syncAddBtn();
        return;
      }

      var posMap = calcPosAtual();

      wrap.innerHTML = '<table style="width:100%;font-size:0.82rem;border-collapse:collapse;">'
        +'<thead><tr style="font-size:0.73rem;color:var(--text-muted);border-bottom:1px solid var(--border);">'
        +'<th style="padding:4px 6px;width:32px;text-align:center;"></th>'
        +'<th style="padding:4px 6px;text-align:left;">RÃ³tulo</th>'
        +'<th style="padding:4px 6px;width:22%;text-align:left;">Ãndice (â‰¥)</th>'
        +'<th style="padding:4px 6px;width:22%;text-align:left;">PontuaÃ§Ã£o</th>'
        +'<th style="width:36px;"></th>'
        +'</tr></thead><tbody>'
        +faixasEdit.map(function(f, idx) {
          var pos = posMap[idx] !== undefined ? posMap[idx] : idx;
          var cor = FAIXA_CORES[Math.min(pos, 4)];
          return '<tr>'
            +'<td style="padding:4px 6px;text-align:center;">'
            +'<span id="if-f-swatch-'+idx+'" style="display:inline-block;width:18px;height:18px;border-radius:50%;'
            +'background:'+cor.bg+';border:2px solid '+cor.border+';vertical-align:middle;cursor:default;" title="'+cor.nome+'"></span>'
            +'</td>'
            +'<td style="padding:3px 4px;">'
            +'<input class="form-control" style="padding:4px 8px;font-size:0.82rem;" id="if-f-lbl-'+idx+'" value="'+E(f.label||f.faixa||'')+'" placeholder="Ex: Meta"/>'
            +'</td>'
            +'<td style="padding:3px 4px;">'
            +'<input type="number" step="0.01" class="form-control if-f-pts-ind" style="padding:4px 8px;font-size:0.82rem;" id="if-f-min-'+idx+'" value="'+(f.minimo!=null?f.minimo:'')+'" placeholder="â€”"/>'
            +'</td>'
            +'<td style="padding:3px 4px;">'
            +'<input type="number" step="0.5" min="0" class="form-control if-f-pts-val" style="padding:4px 8px;font-size:0.82rem;" id="if-f-pts-'+idx+'" value="'+(f.pontos||0)+'"/>'
            +'</td>'
            +'<td style="padding:3px 4px;text-align:center;">'
            +'<button type="button" class="btn btn-ghost btn-sm text-danger btn-delf" data-fidx="'+idx+'">ðŸ—‘</button>'
            +'</td>'
            +'</tr>';
        }).join('')
        +'</tbody></table>';

      // Deletar faixa
      wrap.querySelectorAll('.btn-delf').forEach(function(btn) {
        btn.onclick = function() {
          faixasEdit = colFaixasDoDOM();
          faixasEdit.splice(Number(btn.dataset.fidx), 1);
          renderFaixas();
        };
      });

      // Atualizar swatches em tempo real ao digitar pontuaÃ§Ã£o (sem re-render)
      wrap.querySelectorAll('.if-f-pts-val').forEach(function(el) {
        el.oninput = updateSwatches;
      });

      syncAddBtn();
    }

    renderFaixas();

    document.getElementById('btn-add-faixa').onclick = function() {
      if (faixasEdit.length >= 5) return;
      faixasEdit = colFaixasDoDOM();
      faixasEdit.push({ faixa:'faixa-'+(faixasEdit.length+1), label:'', minimo:null, pontos:0 });
      renderFaixas();
    };

    document.getElementById('if-cancel').onclick=function(){UI.Modal.close();};
    document.getElementById('if-save').onclick=function(){
      var nome=document.getElementById('if-nome').value.trim();
      if(!nome){UI.Toast.error('Nome Ã© obrigatÃ³rio.');return;}
      var percentual=document.getElementById('if-percent').value==='true';
      var unidade=document.getElementById('if-und').value;
      if(percentual&&!unidade) unidade='%';
      var novo=Object.assign({},i,{
        nome:nome,
        segmento:document.getElementById('if-seg').value,
        setor:document.getElementById('if-set').value,
        tipo:document.getElementById('if-tipo').value,
        meta:Number(document.getElementById('if-meta').value),
        unidade:unidade,
        percentual:percentual,
        peso:Number(document.getElementById('if-peso').value),
        ativo:document.getElementById('if-ativo').value==='true',
        aliases:document.getElementById('if-ali').value.split(',').map(function(s){return s.trim();}).filter(Boolean),
        responsavel:document.getElementById('if-resp').value,
        periodicidade:document.getElementById('if-period').value,
        regra:document.getElementById('if-regra').value,
        calculo:document.getElementById('if-calculo').value,
        ondeAcompanhar:document.getElementById('if-onde').value,
        faixas:colFaixasDoDOM()
      });
      var all=Store.getArray('indicadores');
      var wasNew=isNew;
      if(isNew){all.push(novo);isNew=false;}else{var idx=all.findIndex(function(x){return x.id===i.id;});if(idx!==-1)all[idx]=novo;}
      i=novo;
      Store.setArray('indicadores',all);UI.Toast.success(wasNew?'Indicador criado.':'Atualizado.');onSave();
    };
  }
})();


