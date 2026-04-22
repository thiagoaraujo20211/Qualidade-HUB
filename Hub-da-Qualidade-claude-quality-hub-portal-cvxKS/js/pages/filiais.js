// =====================================================
// FILIAIS — lista + detalhe
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['filiais'] = {
    render: function (container, params) {
      if (params && params[0]) renderDetalhe(container, params[0]);
      else renderLista(container);
    }
  };

  function renderLista(container) {
    var busca = '', filtroAtivo = '';
    var E = Utils.esc;

    function draw() {
      var filiais = Store.getArray('filiais');
      if (busca) filiais = filiais.filter(function(f){ return f.nome.toLowerCase().indexOf(busca.toLowerCase()) >= 0 || f.conta.indexOf(busca) >= 0; });
      if (filtroAtivo !== '') filiais = filiais.filter(function(f){ return String(f.ativo) === filtroAtivo; });

      var cards = filiais.length === 0
        ? '<div class="card">'+UI.emptyState({icon:'🏢',title:'Nenhuma filial encontrada'})+'</div>'
        : '<div class="filiais-grid">' + filiais.map(function(f){
            return '<div class="card filial-card">'
              + '<div class="filial-card-top">'
              + '<div><div class="filial-card-title">'+E(f.nome)+'</div><div class="filial-card-subtitle">Conta '+E(f.conta)+'</div></div>'
              + '<span class="badge '+(f.ativo?'badge-success':'badge-neutral')+'">'+(f.ativo?'Ativa':'Inativa')+'</span>'
              + '</div>'
              + '<div class="filial-card-badges">'+ f.segmentos.map(Utils.badgeSegmento.bind(Utils)).join('') +'</div>'
              + '<div class="filial-card-meta">'+ f.setores.map(Utils.labelSetor.bind(Utils)).join(', ') +'</div>'
              + '<div class="filial-card-actions">'
              + '<a href="#/filiais/'+f.id+'" class="btn btn-outline btn-sm" style="flex:1;justify-content:center;">Ver →</a>'
              + '<button class="btn btn-ghost btn-sm btn-edit" data-id="'+f.id+'" title="Editar">✏</button>'
              + '<button class="btn btn-ghost btn-sm btn-del text-danger" data-id="'+f.id+'" title="Excluir">🗑</button>'
              + '</div></div>';
          }).join('') + '</div>';

      container.innerHTML = '<div class="filiais-page filiais-list-page">'
        + '<section class="filiais-context"><div><div class="filiais-context-label">Desempenho &gt; Filiais</div><h1 class="filiais-context-title">Filiais</h1><div class="filiais-context-text">Unidades, status e detalhe operacional.</div></div><div class="filiais-context-side"><span>'+filiais.length+' filial(is)</span><button class="btn btn-primary" id="btn-nova">+ Nova Filial</button></div></section>'
        + '<div class="filter-bar filiais-filter-bar">'
        + '<div class="filter-field" style="flex:1;min-width:180px;"><label class="filter-label">Busca</label><input type="search" class="filter-control" id="f-busca" placeholder="Nome ou conta…" value="'+E(busca)+'"/></div>'
        + '<div class="filter-field"><label class="filter-label">Status</label><select class="filter-control" id="f-ativo"><option value="">Todos</option><option value="true"'+(filtroAtivo==='true'?' selected':'')+'>Ativas</option><option value="false"'+(filtroAtivo==='false'?' selected':'')+'>Inativas</option></select></div>'
        + '</div>'
        + cards + '</div>';

      container.querySelector('#f-busca').oninput  = function(){ busca=this.value; draw(); };
      container.querySelector('#f-ativo').onchange = function(){ filtroAtivo=this.value; draw(); };
      container.querySelector('#btn-nova').onclick  = function(){ openForm(null, draw); };

      container.querySelectorAll('.btn-edit').forEach(function(btn){
        btn.onclick = function(e){ e.stopPropagation(); var f=Store.getArray('filiais').find(function(x){return x.id===btn.dataset.id;}); if(f) openForm(f,draw); };
      });
      container.querySelectorAll('.btn-del').forEach(function(btn){
        btn.onclick = function(e){ e.stopPropagation(); UI.confirm('Excluir esta filial?').then(function(ok){ if(!ok)return; Store.setArray('filiais',Store.getArray('filiais').filter(function(x){return x.id!==btn.dataset.id;})); UI.Toast.success('Filial excluída.'); draw(); }); };
      });
    }
    draw();
  }

  function renderDetalhe(container, filialId, segAtual, setorAtual) {
    var E = Utils.esc, fd = Utils.formatDate;
    var f = Store.getArray('filiais').find(function(x){ return x.id === filialId; });
    var filtroSeg = segAtual || '';
    var filtroSetor = setorAtual || '';
    if (!f) { container.innerHTML = UI.emptyState({icon:'🔍',title:'Filial não encontrada'}); return; }

    function fmtValor(v) {
      if (v == null || isNaN(Number(v))) return '—';
      v = Number(v);
      var d = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
      return Utils.fmt(v, d).replace(/,0+$/, '').replace(/,([0-9]*?)0+$/, ',$1');
    }

    function fmtPontos(v) {
      if (v == null || isNaN(Number(v))) return '0';
      return Utils.fmt(v, Math.abs(Number(v)) % 1 === 0 ? 0 : 1);
    }

    function ordenarFaixas(ind) {
      return (ind.faixas || []).slice().sort(function (a, b) { return (b.pontos || 0) - (a.pontos || 0); });
    }

    function textoLimiteFaixa(ind, faixas, idx) {
      var unidade = ind.unidade ? ' ' + E(ind.unidade) : '';
      if (!faixas[idx]) return 'a definir';
      if (idx === faixas.length - 1 && idx > 0 && faixas[idx - 1].minimo != null) return 'abaixo de ' + faixas[idx - 1].minimo + unidade;
      if (faixas[idx].minimo != null) return '>= ' + faixas[idx].minimo + unidade;
      return 'a definir';
    }

    function calcClass(pontos) {
      var minPts = ((Store.getConfig().parametros || {}).pontuacaoMinimaClassificacao) || 60;
      if (pontos < minPts) return {label:'Fora da Classificação', classe:'class-none'};
      if (pontos >= 86) return {label:'Ouro', classe:'class-ouro'};
      if (pontos >= 76) return {label:'Prata', classe:'class-prata'};
      if (pontos >= 66) return {label:'Bronze', classe:'class-bronze'};
      return {label:'Sem Classificação', classe:'class-none'};
    }

    function getUltimo(indicadorId) {
      return Utils.ultimoLancamentoIndicador(filialId, indicadorId);
    }

    function calcPontos(lista) {
      var total = 0;
      lista.forEach(function(ind) {
        var ultimo = ind.tipo === 'pre-requisito' ? null : getUltimo(ind.id);
        if (ultimo) total += (Utils.calcPontuacao(ultimo.resultado, ind).pontos || 0);
      });
      return Math.round(total * 10) / 10;
    }

    var allLancs = Store.getArray('lancamentos').filter(function(l){ return l.filialId===filialId; })
      .sort(function(a,b){ return b.competencia>a.competencia?1:-1; });
    var seen={}, lancs=[];
    allLancs.forEach(function(l){var k=l.indicadorId;if(!seen[k]){seen[k]=true;lancs.push(l);}});
    var inds  = Store.getArray('indicadores').filter(function(ind) {
      return ind.ativo
        && ind.tipo !== 'auxiliar'
        && f.segmentos && f.segmentos.indexOf(ind.segmento) >= 0
        && f.setores && f.setores.indexOf(ind.setor) >= 0
        && (!filtroSeg || ind.segmento === filtroSeg)
        && (!filtroSetor || ind.setor === filtroSetor);
    });
    var pontosTotal = calcPontos(inds);
    var classificacaoAtual = calcClass(pontosTotal);
    var conts = Store.getArray('contatos').filter(function(c){ return c.filialId===filialId && c.ativo; });
    var alrts = Store.getArray('alertas').filter(function(a){ return a.filialId===filialId && !a.visto; });

    var tabelaLancs = lancs.length === 0
      ? '<div class="empty-state" style="padding:24px;"><div class="empty-icon" style="font-size:24px;">📊</div><div class="empty-title" style="font-size:13px;">Sem lançamentos para esta filial</div></div>'
      : '<table><thead><tr><th>Indicador</th><th>Seg.</th><th>Resultado</th><th>Meta</th><th>Faixa</th><th>Pts</th></tr></thead><tbody>'
        + lancs.map(function(l){
            var ind = inds.find(function(i){return i.id===l.indicadorId;});
            return '<tr><td>'+E(ind?ind.nome:l.indicadorId)+'</td><td>'+(ind?Utils.badgeSegmento(ind.segmento):'—')+'</td>'
              +'<td><strong>'+l.resultado+(ind?' '+ind.unidade:'')+'</strong></td>'
              +'<td>'+l.meta+(ind?' '+ind.unidade:'')+'</td>'
              +'<td>'+Utils.badgeFaixa(l.faixa)+'</td><td>'+l.pontos+'</td></tr>';
          }).join('')
        + '</tbody></table>';

    tabelaLancs = inds.length === 0
      ? '<div class="empty-state" style="padding:24px;"><div class="empty-title" style="font-size:13px;">Nenhum indicador neste contexto</div></div>'
      : '<table><thead><tr><th>Indicador</th><th>Contexto</th><th>Resultado</th><th>Meta</th><th>Faixas</th><th>Faixa Atual</th><th>Pts</th><th></th></tr></thead><tbody>'
        + inds.map(function(ind){
            var ultimo = getUltimo(ind.id);
            var calc = ultimo ? Utils.calcPontuacao(ultimo.resultado, ind) : { faixa: 'sem-faixa', pontos: 0 };
            var fc = ultimo ? Utils.calcFaixa(ind, ultimo.resultado) : 'sem-dados';
            var faixasOrd = ordenarFaixas(ind);
            var faixasHtml = faixasOrd.length === 0
              ? '<span class="text-xs text-muted">a definir</span>'
              : faixasOrd.map(function(fx, idx) {
                  var cor = Utils.corFaixa('faixa-' + Math.min(idx + 1, 5));
                  return '<span class="filial-faixa-chip" style="background:' + cor.bg + ';color:' + cor.text + ';border-color:' + cor.border + ';">' + E(textoLimiteFaixa(ind, faixasOrd, idx)) + '</span>';
                }).join('');
            return '<tr class="filial-ind-row ' + fc + '"><td><strong>'+E(ind.nome)+'</strong>' + (ultimo ? '<div class="text-xs text-muted">' + Utils.formatCompetencia(ultimo.competencia) + '</div>' : '') + '</td>'
              + '<td>' + Utils.badgeSegmento(ind.segmento) + '<div class="text-xs text-muted mt-1">' + E(Utils.labelSetor(ind.setor)) + '</div></td>'
              + '<td>' + (ultimo ? '<strong>' + fmtValor(ultimo.resultado) + '</strong> <span class="text-xs text-muted">' + E(ind.unidade || '') + '</span>' : '<span class="text-muted">—</span>') + '</td>'
              + '<td>' + (ind.meta != null ? fmtValor(ind.meta) + ' <span class="text-xs text-muted">' + E(ind.unidade || '') + '</span>' : '<span class="text-muted">—</span>') + '</td>'
              + '<td><div style="display:flex;flex-wrap:wrap;gap:3px;">' + faixasHtml + '</div></td>'
              + '<td><span class="faixa-pill ' + fc + '">' + E(calc.faixa && calc.faixa !== 'nao-configurado' ? calc.faixa : 'a definir') + '</span></td>'
              + '<td><span class="matriz-val-pontos">' + fmtPontos(calc.pontos) + ' pts</span></td>'
              + '<td><div style="display:flex;gap:5px;flex-wrap:wrap;"><button type="button" class="btn btn-secondary btn-sm btn-plan-filial" data-indid="' + ind.id + '">+ Plano</button><a class="btn btn-ghost btn-sm" href="#/indicadores/' + ind.id + '/' + f.id + '">Editar</a></div></td></tr>';
          }).join('')
        + '</tbody></table>';

    var contsHtml = conts.length === 0
      ? '<div class="empty-state" style="padding:18px;"><div class="empty-title" style="font-size:13px;">Nenhum contato</div></div>'
      : '<div class="grid-2">'+conts.map(function(c){ return '<div class="card card-sm"><div style="font-weight:600;font-size:13px;">'+E(c.nome)+'</div><div class="text-xs text-muted">'+E(c.cargo)+' · '+E(c.area)+'</div><div class="text-sm mt-1">'+E(c.telefone)+'</div><div class="text-xs text-muted">'+E(c.email)+'</div></div>'; }).join('')+'</div>';

    var alertsHtml = alrts.length === 0
      ? '<div class="empty-state" style="padding:18px;"><div class="empty-icon" style="font-size:22px;">✅</div><div class="empty-title" style="font-size:13px;">Nenhum alerta ativo</div></div>'
      : alrts.slice(0,5).map(function(a){ return '<div class="card card-sm alerta-'+a.nivel+'" style="margin-bottom:6px;"><div style="font-size:12px;font-weight:500;">'+E(a.mensagem)+'</div><div class="text-xs text-muted">'+fd(a.criadoEm)+'</div></div>'; }).join('');

    var segPills = [{v:'',l:'Todos'}].concat((f.segmentos || []).map(function(s){ return {v:s,l:Utils.labelSegmento(s)}; })).map(function(b) {
      return '<button class="pill-btn' + (filtroSeg === b.v ? ' active' : '') + '" data-fseg="' + b.v + '">' + E(b.l) + '</button>';
    }).join('');
    var setorPills = [{v:'',l:'Todos'}].concat((f.setores || []).map(function(s){ return {v:s,l:Utils.labelSetor(s)}; })).map(function(b) {
      return '<button class="pill-btn' + (filtroSetor === b.v ? ' active' : '') + '" data-fsetor="' + b.v + '">' + E(b.l) + '</button>';
    }).join('');
    var classHtml = (f.segmentos || []).map(function(seg) {
      var pts = calcPontos(Store.getArray('indicadores').filter(function(ind) {
        return ind.ativo && ind.tipo !== 'auxiliar' && ind.segmento === seg
          && f.setores && f.setores.indexOf(ind.setor) >= 0
          && (!filtroSetor || ind.setor === filtroSetor);
      }));
      var c = calcClass(pts);
      return '<div class="stat-card" style="padding:12px;"><div class="stat-label">' + E(Utils.labelSegmento(seg)) + '</div><div class="stat-value" style="font-size:20px;">' + fmtPontos(pts) + '</div><span class="badge ' + c.classe + '">' + E(c.label) + '</span></div>';
    }).join('');
    var resumoHtml = '<div class="grid-4 filiais-kpi-grid">'
      + '<div class="stat-card info"><div class="stat-label">Pontos no filtro</div><div class="stat-value">' + fmtPontos(pontosTotal) + '</div><span class="badge ' + classificacaoAtual.classe + '">' + E(classificacaoAtual.label) + '</span></div>'
      + '<div class="stat-card"><div class="stat-label">Indicadores</div><div class="stat-value">' + inds.length + '</div><div class="stat-sub">ativos no contexto</div></div>'
      + '<div class="stat-card ' + (alrts.length ? 'danger' : '') + '"><div class="stat-label">Alertas</div><div class="stat-value">' + alrts.length + '</div><div class="stat-sub">ativos</div></div>'
      + '<div class="stat-card"><div class="stat-label">Contatos</div><div class="stat-value">' + conts.length + '</div><div class="stat-sub">ativos</div></div>'
      + '</div>';
    var filtroHtml = '<div class="filter-bar filial-detail-filter" style="margin-bottom:0;"><div class="filter-field" style="min-width:240px;"><label class="filter-label">Segmento</label><div class="pill-group" style="margin:0;">' + segPills + '</div></div><div class="filter-field" style="min-width:220px;"><label class="filter-label">Setor</label><div class="pill-group" style="margin:0;">' + setorPills + '</div></div></div>';

    container.innerHTML = '<div class="filiais-page filial-detail-page">'
      + '<div class="flex items-center gap-3"><a href="#/filiais" class="btn btn-ghost btn-sm">← Voltar</a><h2 style="font-size:18px;font-weight:700;flex:1;">'+E(f.nome)+'</h2><span class="badge '+(f.ativo?'badge-success':'badge-neutral')+'">'+(f.ativo?'Ativa':'Inativa')+'</span></div>'
      + '<div class="grid-2">'
      + '<div class="card"><div class="card-title" style="margin-bottom:10px;">Dados da Filial</div><table style="width:100%;font-size:13px;"><tr><td class="text-muted" style="padding:4px 0;width:40%;">Conta</td><td>'+E(f.conta)+'</td></tr><tr><td class="text-muted" style="padding:4px 0;">Segmentos</td><td>'+f.segmentos.map(Utils.badgeSegmento.bind(Utils)).join(' ')+'</td></tr><tr><td class="text-muted" style="padding:4px 0;">Setores</td><td>'+f.setores.map(Utils.labelSetor.bind(Utils)).join(', ')+'</td></tr><tr><td class="text-muted" style="padding:4px 0;">Criada em</td><td>'+fd(f.criadaEm)+'</td></tr></table></div>'
      + '<div class="card"><div class="card-title" style="margin-bottom:8px;">Observações</div><textarea id="obs-f" class="form-control" rows="4" placeholder="Observações…">'+E(f.observacoes||'')+'</textarea></div>'
      + '</div>'
      + '<div class="card" style="padding:0;"><div class="card-header" style="padding:12px 18px 10px;"><div><div class="card-title">Indicadores da Filial</div><div class="card-subtitle">Resultado, meta, faixa e pontos</div></div></div><div class="table-wrap" style="border:none;border-top:1px solid var(--border);border-radius:0 0 12px 12px;">'+tabelaLancs+'</div></div>'
      + '<div class="card"><div class="card-header"><div class="card-title">Contatos ('+conts.length+')</div></div>'+contsHtml+'</div>'
      + '<div class="card"><div class="card-header"><div class="card-title">Alertas Ativos ('+alrts.length+')</div></div>'+alertsHtml+'</div>'
      + '</div>';

    var infoGrid = container.querySelector('.grid-2');
    if (infoGrid) infoGrid.insertAdjacentHTML('beforebegin', resumoHtml);
    var indCard = container.querySelector('.card[style="padding:0;"]');
    if (indCard) indCard.insertAdjacentHTML('beforebegin', filtroHtml);
    var dadosCard = container.querySelector('.grid-2 .card');
    if (dadosCard) dadosCard.insertAdjacentHTML('afterend', '<div class="card"><div class="card-title" style="margin-bottom:10px;">Classificacao por Segmento</div><div class="grid-3" style="gap:8px;">' + classHtml + '</div></div>');
    container.querySelectorAll('[data-fseg]').forEach(function(btn){ btn.onclick = function(){ filtroSeg = btn.dataset.fseg; renderDetalhe(container, filialId, filtroSeg, filtroSetor); }; });
    container.querySelectorAll('[data-fsetor]').forEach(function(btn){ btn.onclick = function(){ filtroSetor = btn.dataset.fsetor; renderDetalhe(container, filialId, filtroSeg, filtroSetor); }; });
    container.querySelectorAll('.btn-plan-filial').forEach(function(btn){
      btn.onclick = function(){
        var ind = Store.getArray('indicadores').find(function(i){ return i.id === btn.dataset.indid; });
        if (!ind) return;
        Utils.openPlanoContextual({
          indicador: ind,
          filial: f,
          filialId: f.id,
          origem: 'filiais',
          motivo: 'Criado pela filial ' + f.nome
        }, function(){ renderDetalhe(container, filialId, filtroSeg, filtroSetor); });
      };
    });
    container.querySelector('#obs-f').addEventListener('input', function(){ var all=Store.getArray('filiais'), idx=all.findIndex(function(x){return x.id===filialId;}); if(idx!==-1){all[idx].observacoes=this.value; Store.setArray('filiais',all);} });
  }

  function openForm(filial, onSave) {
    var isNew = !filial, E = Utils.esc;
    var f = filial || { id:Utils.uid(), nome:'', conta:'', segmentos:[], setores:[], ativo:true, observacoes:'', criadaEm:Utils.isoNow() };

    var segOpts = ['caminhoes','onibus','vans'].map(function(s){
      return '<label style="display:flex;align-items:center;gap:6px;font-size:13px;"><input type="checkbox" value="'+s+'" class="chk-seg"'+(f.segmentos.indexOf(s)>=0?' checked':'')+'>'+({caminhoes:'Caminhões',onibus:'Ônibus',vans:'Vans'})[s]+'</label>';
    }).join('');
    var setOpts = ['vendas','pos-vendas'].map(function(s){
      return '<label style="display:flex;align-items:center;gap:6px;font-size:13px;"><input type="checkbox" value="'+s+'" class="chk-set"'+(f.setores.indexOf(s)>=0?' checked':'')+'>'+Utils.labelSetor(s)+'</label>';
    }).join('');

    UI.Modal.open({
      title: isNew ? 'Nova Filial' : 'Editar Filial',
      body: '<div style="display:flex;flex-direction:column;gap:12px;">'
        + '<div class="form-group"><label class="form-label">Nome *</label><input class="form-control" id="ff-nome" value="'+E(f.nome)+'" placeholder="Nome da filial"/></div>'
        + '<div class="form-group"><label class="form-label">Conta *</label><input class="form-control" id="ff-conta" value="'+E(f.conta)+'" placeholder="Código"/></div>'
        + '<div class="form-group"><label class="form-label">Segmentos</label><div style="display:flex;gap:12px;flex-wrap:wrap;">'+segOpts+'</div></div>'
        + '<div class="form-group"><label class="form-label">Setores</label><div style="display:flex;gap:12px;flex-wrap:wrap;">'+setOpts+'</div></div>'
        + '<div class="form-group"><label class="form-label">Status</label><select class="form-control" id="ff-ativo"><option value="true"'+(f.ativo?' selected':'')+'>Ativa</option><option value="false"'+(!f.ativo?' selected':'')+'>Inativa</option></select></div>'
        + '<div class="form-group"><label class="form-label">Observações</label><textarea class="form-control" id="ff-obs" rows="2">'+E(f.observacoes||'')+'</textarea></div>'
        + '</div>',
      footer: '<button class="btn btn-secondary" id="ff-cancel">Cancelar</button><button class="btn btn-primary" id="ff-save">Salvar</button>'
    });

    document.getElementById('ff-cancel').onclick = function(){ UI.Modal.close(); };
    document.getElementById('ff-save').onclick = function(){
      var nome = document.getElementById('ff-nome').value.trim();
      var conta= document.getElementById('ff-conta').value.trim();
      if (!nome||!conta){ UI.Toast.error('Nome e Conta são obrigatórios.'); return; }
      var segs = Array.from(document.querySelectorAll('.chk-seg:checked')).map(function(c){return c.value;});
      var sets = Array.from(document.querySelectorAll('.chk-set:checked')).map(function(c){return c.value;});
      var novo = Object.assign({}, f, { nome:nome, conta:conta, segmentos:segs, setores:sets, ativo:document.getElementById('ff-ativo').value==='true', observacoes:document.getElementById('ff-obs').value });
      var all = Store.getArray('filiais');
      var wasNew = isNew;
      if (isNew) { all.push(novo); isNew = false; } else { var i=all.findIndex(function(x){return x.id===f.id;}); if(i!==-1) all[i]=novo; }
      f = novo;
      Store.setArray('filiais',all); UI.Toast.success(wasNew?'Filial criada.':'Filial atualizada.'); onSave();
    };
  }
})();
