// =====================================================
// UI — modal, toast, confirm (window.UI)
// =====================================================
(function () {
  // --- Toast ---
  var Toast = {
    show: function (type, msg) {
      var c = document.getElementById('toast-container');
      if (!c) return;
      var icons = { success:'✓', error:'✕', warning:'⚠', info:'ℹ' };
      var div = document.createElement('div');
      div.className = 'toast toast-' + type;
      div.innerHTML = '<span class="toast-icon">' + (icons[type]||'ℹ') + '</span>'
        + '<span>' + Utils.esc(msg) + '</span>'
        + '<button class="toast-close" onclick="this.parentNode.remove()">✕</button>';
      c.appendChild(div);
      setTimeout(function () { if (div.parentNode) div.remove(); }, 4000);
    },
    success: function (m) { this.show('success', m); },
    error:   function (m) { this.show('error', m); },
    warning: function (m) { this.show('warning', m); },
    info:    function (m) { this.show('info', m); }
  };

  // --- Modal ---
  // Suporta dois padrões de chamada:
  //   open({ title, body, footer, size })
  //   open(title, bodyHtml, buttons[])  — buttons: [{label, css, action}]
  var Modal = {
    _stack: 0,
    open: function (optsOrTitle, bodyArg, buttonsArg) {
      var overlay  = document.getElementById('modal-overlay');
      var box      = document.getElementById('modal-box');
      var titleEl  = document.getElementById('modal-title');
      var bodyEl   = document.getElementById('modal-body');
      var footerEl = document.getElementById('modal-footer');
      if (!overlay) return;

      // normaliza argumentos
      var opts;
      if (typeof optsOrTitle === 'string') {
        var footerHtml = '';
        if (buttonsArg && buttonsArg.length) {
          var self = this;
          footerHtml = buttonsArg.map(function (b, i) {
            return '<button class="btn ' + (b.css||'btn-secondary') + '" data-btn-idx="' + i + '">' + Utils.esc(b.label) + '</button>';
          }).join('');
          opts = { title: optsOrTitle, body: bodyArg || '', footer: footerHtml, _btns: buttonsArg };
        } else {
          opts = { title: optsOrTitle, body: bodyArg || '' };
        }
      } else {
        opts = optsOrTitle || {};
      }

      box.className = 'modal-box' + (opts.size ? ' modal-lg' : '');
      if (opts.size) box.className = 'modal-box ' + opts.size;
      titleEl.textContent = opts.title || '';
      bodyEl.innerHTML = opts.body || '';
      if (opts.footer) {
        footerEl.innerHTML = opts.footer;
        footerEl.classList.remove('hidden');
      } else {
        footerEl.innerHTML = '';
        footerEl.classList.add('hidden');
      }
      overlay.classList.remove('hidden');
      this._stack++;

      var self = this;
      overlay.onclick = function (e) { if (e.target === overlay) self.close(); };
      document.getElementById('modal-close').onclick = function () { self.close(); };

      // Conecta handlers dos botões passados como array
      if (opts._btns) {
        setTimeout(function () {
          footerEl.querySelectorAll('[data-btn-idx]').forEach(function (btn) {
            var idx = parseInt(btn.dataset.btnIdx, 10);
            var b = opts._btns[idx];
            if (!b) return;
            btn.onclick = function () {
              if (typeof b.action === 'function') b.action();
              else if (b.action === 'close') self.close();
            };
          });
        }, 0);
      }
    },
    close: function () {
      var overlay = document.getElementById('modal-overlay');
      if (overlay) overlay.classList.add('hidden');
      this._stack = Math.max(0, this._stack - 1);
    },
    setBody: function (html) {
      var el = document.getElementById('modal-body');
      if (el) el.innerHTML = html;
    }
  };

  // --- Confirm ---
  function confirm(msg) {
    return new Promise(function (resolve) {
      Modal.open({
        title: 'Confirmar',
        body: '<p style="font-size:14px;color:#374151;">' + Utils.esc(msg) + '</p>',
        footer: '<button class="btn btn-secondary" id="conf-no">Cancelar</button>'
               +'<button class="btn btn-danger" id="conf-yes">Confirmar</button>'
      });
      setTimeout(function () {
        var yes = document.getElementById('conf-yes');
        var no  = document.getElementById('conf-no');
        if (yes) yes.onclick = function () { Modal.close(); resolve(true); };
        if (no)  no.onclick  = function () { Modal.close(); resolve(false); };
      }, 0);
    });
  }

  // --- Fechar modal com ESC ---
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && Modal._stack > 0) Modal.close();
  });

  // --- Empty state ---
  function emptyState(opts) {
    opts = opts || {};
    return '<div class="empty-state">'
      + '<div class="empty-icon">' + (opts.icon || '📭') + '</div>'
      + '<div class="empty-title">' + Utils.esc(opts.title || '') + '</div>'
      + (opts.desc ? '<div class="empty-desc">' + Utils.esc(opts.desc) + '</div>' : '')
      + (opts.actionLabel ? '<div class="empty-action"><button class="btn btn-primary" id="empty-act-btn">' + Utils.esc(opts.actionLabel) + '</button></div>' : '')
      + '</div>';
  }

  // --- Validação de formulário ---
  // Marca campos inválidos com borda vermelha e mensagem abaixo.
  // Retorna true se tudo válido.
  function validateForm(formEl) {
    var valid = true;
    var els = formEl.querySelectorAll('[data-required], [required]');
    els.forEach(function (el) {
      var msg = el.closest('.form-group') && el.closest('.form-group').querySelector('.form-error');
      var empty = !el.value || !el.value.trim();
      if (empty) {
        el.classList.add('is-invalid');
        if (msg) { msg.textContent = el.dataset.errmsg || 'Campo obrigatório'; msg.classList.add('visible'); }
        valid = false;
      } else {
        el.classList.remove('is-invalid');
        if (msg) msg.classList.remove('visible');
      }
    });
    // limpa erros ao digitar
    els.forEach(function (el) {
      el.addEventListener('input', function () {
        el.classList.remove('is-invalid');
        var msg = el.closest('.form-group') && el.closest('.form-group').querySelector('.form-error');
        if (msg) msg.classList.remove('visible');
      }, { once: true });
    });
    return valid;
  }

  // --- Aurora Button ---
  // Gera HTML do botão CTA com glow gradiente animado.
  // opts: { label, id, variant, size, extra }
  //   variant: '' | 'aurora-blue' | 'aurora-pink'
  //   size:    '' | 'btn-sm'
  // Uso: container.innerHTML += UI.auroraBtn({ label: 'Finalizar', id: 'btn-fin', variant: 'aurora-blue' });
  // Depois: container.querySelector('#btn-fin').onclick = ...
  function auroraBtn(opts) {
    opts = opts || {};
    var variant = opts.variant || '';
    var size    = opts.size    || '';
    var idAttr  = opts.id ? ' id="' + opts.id + '"' : '';
    var extra   = opts.extra   || '';
    return '<div class="aurora-btn-wrapper ' + variant + '">' +
      '<div class="aurora-btn-glow"></div>' +
      '<button class="btn-aurora ' + size + '"' + idAttr + ' ' + extra + '>' +
        Utils.esc(opts.label || '') +
      '</button>' +
    '</div>';
  }

  window.UI = { Toast: Toast, Modal: Modal, confirm: confirm, emptyState: emptyState, validateForm: validateForm, auroraBtn: auroraBtn };
})();
