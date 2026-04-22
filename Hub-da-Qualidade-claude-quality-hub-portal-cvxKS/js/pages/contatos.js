// =====================================================
// CONTATOS — por grupos (concessionária / corporativo / externo)
// =====================================================
(function () {
  window.Pages = window.Pages || {};
  window.Pages['contatos'] = {
    render: function (container) {
      var aba = 'concessionaria';
      var busca = '';
      var filtroFilial = '';
      var E = Utils.esc;

      var GRUPOS = [
        {k:'concessionaria', l:'Concessionárias'},
        {k:'corporativo',    l:'Corporativo'},
        {k:'externo',        l:'Externos'}
      ];

      function copiar(texto, label) {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(texto).then(function () {
            UI.Toast.success((label || 'Informação') + ' copiado!');
          }).catch(function () { copiarFallback(texto, label); });
        } else {
          copiarFallback(texto, label);
        }
      }

      function copiarFallback(texto, label) {
        var el = document.createElement('textarea');
        el.value = texto;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        UI.Toast.success((label || 'Informação') + ' copiado!');
      }

      function getContatos(filiais) {
        var b = busca.toLowerCase();
        return Store.getArray('contatos')
          .map(function (c) { return Object.assign({grupo: 'concessionaria'}, c); })
          .filter(function (c) { return c.ativo && c.grupo === aba; })
          .filter(function (c) {
            if (!b) return true;
            var fil = filiais.find(function (f) { return f.id === c.filialId; });
            return c.nome.toLowerCase().indexOf(b) >= 0
              || (c.cargo || '').toLowerCase().indexOf(b) >= 0
              || (c.empresa || '').toLowerCase().indexOf(b) >= 0
              || (fil ? fil.nome.toLowerCase().indexOf(b) >= 0 : false);
          })
          .filter(function (c) {
            if (aba !== 'concessionaria' || !filtroFilial) return true;
            return c.filialId === filtroFilial;
          });
      }

      function renderCard(c, filiais) {
        var fil = filiais.find(function (f) { return f.id === c.filialId; });
        var subInfo = aba === 'concessionaria'
          ? (fil ? E(fil.nome) + (c.area ? ' · ' + E(c.area) : '') : '')
          : ((c.empresa || '') + (c.area ? ' · ' + E(c.area) : ''));

        return '<div class="contato-card">'
          + '<div class="contato-nome">👤 ' + E(c.nome)
          + (c.principal ? '<span class="badge badge-info" style="font-size:0.7rem;margin-left:6px;">Principal</span>' : '')
          + '</div>'
          + (c.cargo ? '<div class="contato-cargo">' + E(c.cargo) + '</div>' : '')
          + (subInfo ? '<div class="contato-filial">' + subInfo + '</div>' : '')
          + '<hr class="contato-divider"/>'
          + (c.telefone
            ? '<div class="contato-info-row">📱 <span style="flex:1;">' + E(c.telefone) + '</span>'
              + '<button class="btn-copiar" data-val="' + E(c.telefone) + '" data-label="Telefone" title="Copiar telefone">📋</button></div>'
            : '')
          + (c.email
            ? '<div class="contato-info-row">✉ <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + E(c.email) + '</span>'
              + '<button class="btn-copiar" data-val="' + E(c.email) + '" data-label="E-mail" title="Copiar e-mail">📋</button></div>'
            : '')
          + (c.observacoes ? '<div class="text-xs text-muted" style="margin-top:6px;">' + E(c.observacoes) + '</div>' : '')
          + '<div class="contato-actions">'
          + '<button class="btn btn-ghost btn-sm btn-edit" data-id="' + c.id + '">✏ Editar</button>'
          + '<button class="btn btn-ghost btn-sm btn-del text-danger" data-id="' + c.id + '">🗑</button>'
          + '</div></div>';
      }

      function draw() {
        var filiais = Store.getArray('filiais').filter(function (f) { return f.ativo; });
        var cs = getContatos(filiais);

        var tabs = GRUPOS.map(function (g) {
          return '<button class="tab-btn' + (g.k === aba ? ' active' : '') + '" data-tab="' + g.k + '">' + g.l + '</button>';
        }).join('');

        var fOpts = filiais.map(function (f) {
          return '<option value="' + f.id + '"' + (f.id === filtroFilial ? ' selected' : '') + '>' + E(f.nome) + '</option>';
        }).join('');

        var filtroFilialHtml = aba === 'concessionaria'
          ? '<div class="filter-field"><label class="filter-label">Filial</label><select class="filter-control" id="f-fil"><option value="">Todas</option>' + fOpts + '</select></div>'
          : '';

        var cards = cs.length === 0
          ? UI.emptyState({icon:'👥', title:'Nenhum contato', desc:'Clique em "+ Novo Contato" para adicionar.'})
          : '<div class="contato-grid">' + cs.map(function (c) { return renderCard(c, filiais); }).join('') + '</div>';

        container.innerHTML = '<div style="display:flex;flex-direction:column;gap:14px;">'
          + '<div class="flex items-center justify-between">'
          + '<span class="text-muted text-sm">' + cs.length + ' contato(s)</span>'
          + '<button class="btn btn-primary" id="btn-novo-contato">+ Novo Contato</button>'
          + '</div>'
          + '<div class="filter-bar">'
          + '<div class="filter-field" style="flex:1;min-width:180px;"><label class="filter-label">Busca</label>'
          + '<input type="search" class="filter-control" id="f-busca" placeholder="Nome, cargo, empresa…" value="' + E(busca) + '"/></div>'
          + filtroFilialHtml
          + '</div>'
          + '<div class="tabs">' + tabs + '</div>'
          + cards
          + '</div>';

        container.querySelector('#f-busca').oninput = function () { busca = this.value; draw(); };
        if (aba === 'concessionaria') {
          container.querySelector('#f-fil').onchange = function () { filtroFilial = this.value; draw(); };
        }
        container.querySelector('#btn-novo-contato').onclick = function () { openForm(null, filiais, draw); };

        container.querySelectorAll('.tab-btn').forEach(function (btn) {
          btn.onclick = function () { aba = btn.dataset.tab; filtroFilial = ''; draw(); };
        });
        container.querySelectorAll('.btn-copiar').forEach(function (btn) {
          btn.onclick = function () { copiar(btn.dataset.val, btn.dataset.label); };
        });
        container.querySelectorAll('.btn-edit').forEach(function (btn) {
          btn.onclick = function () {
            var c = Store.getArray('contatos').find(function (x) { return x.id === btn.dataset.id; });
            if (c) openForm(Object.assign({grupo: 'concessionaria'}, c), filiais, draw);
          };
        });
        container.querySelectorAll('.btn-del').forEach(function (btn) {
          btn.onclick = function () {
            UI.confirm('Excluir este contato?').then(function (ok) {
              if (!ok) return;
              Store.setArray('contatos', Store.getArray('contatos').filter(function (x) { return x.id !== btn.dataset.id; }));
              UI.Toast.success('Contato excluído.');
              draw();
            });
          };
        });
      }

      draw();
    }
  };

  function openForm(contato, filiais, onSave) {
    var isNew = !contato, E = Utils.esc;
    var c = contato || {
      id: Utils.uid(), filialId: '', nome: '', cargo: '', empresa: '', area: '',
      telefone: '', email: '', observacoes: '', principal: false, ativo: true,
      grupo: 'concessionaria'
    };
    var fOpts = filiais.map(function (f) {
      return '<option value="' + f.id + '"' + (f.id === c.filialId ? ' selected' : '') + '>' + E(f.nome) + '</option>';
    }).join('');

    UI.Modal.open({
      title: isNew ? 'Novo Contato' : 'Editar Contato',
      body: '<div style="display:flex;flex-direction:column;gap:12px;">'
        + '<div class="form-group"><label class="form-label">Grupo *</label>'
        + '<select class="form-control" id="cf-grupo">'
        + '<option value="concessionaria"' + (c.grupo === 'concessionaria' ? ' selected' : '') + '>Concessionária</option>'
        + '<option value="corporativo"'    + (c.grupo === 'corporativo'    ? ' selected' : '') + '>Corporativo</option>'
        + '<option value="externo"'        + (c.grupo === 'externo'        ? ' selected' : '') + '>Externo</option>'
        + '</select></div>'
        + '<div class="form-group" id="cf-row-filial" style="' + (c.grupo === 'concessionaria' ? '' : 'display:none;') + '">'
        + '<label class="form-label">Filial</label>'
        + '<select class="form-control" id="cf-fil"><option value="">Selecione…</option>' + fOpts + '</select></div>'
        + '<div class="form-group" id="cf-row-empresa" style="' + (c.grupo !== 'concessionaria' ? '' : 'display:none;') + '">'
        + '<label class="form-label">Empresa</label>'
        + '<input class="form-control" id="cf-empresa" value="' + E(c.empresa || '') + '"/></div>'
        + '<div class="form-group"><label class="form-label">Nome *</label><input class="form-control" id="cf-nome" value="' + E(c.nome) + '"/></div>'
        + '<div class="form-group"><label class="form-label">Cargo</label><input class="form-control" id="cf-cargo" value="' + E(c.cargo || '') + '"/></div>'
        + '<div class="form-group"><label class="form-label">Área</label><input class="form-control" id="cf-area" value="' + E(c.area || '') + '"/></div>'
        + '<div class="form-group"><label class="form-label">Telefone</label><input class="form-control" id="cf-tel" value="' + E(c.telefone || '') + '"/></div>'
        + '<div class="form-group"><label class="form-label">E-mail</label><input type="email" class="form-control" id="cf-email" value="' + E(c.email || '') + '"/></div>'
        + '<div class="form-group"><label class="form-label">Observações</label><textarea class="form-control" id="cf-obs" rows="2">' + E(c.observacoes || '') + '</textarea></div>'
        + '<div style="display:flex;gap:16px;">'
        + '<label style="display:flex;align-items:center;gap:8px;font-size:13px;"><input type="checkbox" id="cf-principal"' + (c.principal ? ' checked' : '') + '/> Principal</label>'
        + '<label style="display:flex;align-items:center;gap:8px;font-size:13px;"><input type="checkbox" id="cf-ativo"' + (c.ativo !== false ? ' checked' : '') + '/> Ativo</label>'
        + '</div></div>',
      footer: '<button class="btn btn-secondary" id="cf-cancel">Cancelar</button>'
        + '<button class="btn btn-primary" id="cf-save">Salvar</button>'
    });

    setTimeout(function () {
      var grpEl  = document.getElementById('cf-grupo');
      var rowFil = document.getElementById('cf-row-filial');
      var rowEmp = document.getElementById('cf-row-empresa');

      if (grpEl) grpEl.onchange = function () {
        var isCon = grpEl.value === 'concessionaria';
        if (rowFil) rowFil.style.display = isCon ? '' : 'none';
        if (rowEmp) rowEmp.style.display = isCon ? 'none' : '';
      };

      var btnC = document.getElementById('cf-cancel');
      var btnS = document.getElementById('cf-save');
      if (btnC) btnC.onclick = function () { UI.Modal.close(); };
      if (btnS) btnS.onclick = function () {
        var nome = document.getElementById('cf-nome').value.trim();
        if (!nome) { UI.Toast.error('Nome é obrigatório.'); return; }
        var grupo = document.getElementById('cf-grupo').value;
        var novo = Object.assign({}, c, {
          nome:        nome,
          grupo:       grupo,
          filialId:    grupo === 'concessionaria' ? document.getElementById('cf-fil').value : '',
          empresa:     document.getElementById('cf-empresa').value,
          cargo:       document.getElementById('cf-cargo').value,
          area:        document.getElementById('cf-area').value,
          telefone:    document.getElementById('cf-tel').value,
          email:       document.getElementById('cf-email').value,
          observacoes: document.getElementById('cf-obs').value,
          principal:   document.getElementById('cf-principal').checked,
          ativo:       document.getElementById('cf-ativo').checked
        });
        var all = Store.getArray('contatos');
        var wasNew = isNew;
        if (isNew) {
          all.push(novo);
          isNew = false;
        } else {
          var idx = all.findIndex(function (x) { return x.id === c.id; });
          if (idx !== -1) all[idx] = novo;
        }
        c = novo;
        Store.setArray('contatos', all);
        UI.Toast.success(wasNew ? 'Contato criado.' : 'Contato atualizado.');
        onSave();
      };
    }, 0);
  }
})();
