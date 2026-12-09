/* Protótipo acadêmico — comportamento acessível dos componentes do redesign (E4). */
(function () {
  'use strict';
  var root = document.documentElement;
  var statusEl = document.getElementById('status');

  function announce(msg) {
    if (!statusEl) return;
    statusEl.textContent = '';
    setTimeout(function () { statusEl.textContent = msg; }, 50);
  }

  /* ---------- Disclosures: itens do menu e painéis do cabeçalho ---------- */
  var disclosureButtons = Array.prototype.slice.call(
    document.querySelectorAll('.nav-btn[aria-controls], .tools [aria-controls]')
  );

  function syncOpenClass() {
    var any = document.querySelector('.tools [aria-expanded="true"]');
    root.classList.toggle('painel-aberto', !!any);
  }

  function panelOf(btn) { return document.getElementById(btn.getAttribute('aria-controls')); }

  function closeDisclosure(btn, returnFocus) {
    var panel = panelOf(btn);
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    syncOpenClass();
    if (returnFocus) btn.focus();
  }

  function closeAll(except) {
    disclosureButtons.forEach(function (b) { if (b !== except) closeDisclosure(b, false); });
  }

  function openDisclosure(btn, focusFirst) {
    closeAll(btn);
    var panel = panelOf(btn);
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    syncOpenClass();
    if (focusFirst) {
      var first = panel.querySelector('input, a[href], button, [tabindex]:not([tabindex="-1"])');
      if (first) first.focus();
    }
  }

  disclosureButtons.forEach(function (btn) {
    // <button> nativo: Enter e Espaço disparam "click" — os dois teclados funcionam (corrige A01).
    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-expanded') === 'true') closeDisclosure(btn, false);
      // Painéis do cabeçalho (Buscar, Acessibilidade): o foco entra no primeiro controle do painel
      else openDisclosure(btn, !!btn.closest('.tools'));
    });
    // Fechar quando o foco sai do item (Tab para fora)
    [btn, panelOf(btn)].forEach(function (el) {
      el.addEventListener('focusout', function (e) {
        var next = e.relatedTarget;
        if (!next) return;
        if (btn.contains(next) || panelOf(btn).contains(next)) return;
        // Foco indo para um diálogo aberto a partir do menu: o menu fica aberto para o foco voltar
        if (next.closest('dialog')) return;
        closeDisclosure(btn, false);
      });
    });
  });

  // Esc fecha o que estiver aberto e devolve o foco ao botão de origem
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (document.querySelector('dialog[open]')) return; // o Esc é do diálogo
    var open = disclosureButtons.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0];
    if (open) { e.preventDefault(); closeDisclosure(open, true); }
  });

  // Clique fora fecha
  document.addEventListener('click', function (e) {
    if (e.target.closest('dialog')) return;
    disclosureButtons.forEach(function (b) {
      var p = panelOf(b);
      if (b.getAttribute('aria-expanded') === 'true' && !b.contains(e.target) && !p.contains(e.target)) closeDisclosure(b, false);
    });
  });

  /* ---------- Cabeçalho compacto: botão Menu ---------- */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var nav = document.getElementById('menu-principal');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      var open = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!open));
      nav.setAttribute('data-open', String(!open));
      if (!open) { var f = nav.querySelector('button, a'); if (f) f.focus(); }
    });
    nav.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true' &&
          getComputedStyle(menuToggle).display !== 'none') {
        var anyOpen = nav.querySelector('.nav-btn[aria-expanded="true"]');
        if (!anyOpen) { menuToggle.click(); menuToggle.focus(); }
      }
    });
  }
  // "Buscar no portal" (lista do menu compacto) abre o painel de busca
  Array.prototype.forEach.call(document.querySelectorAll('[data-open-panel]'), function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var b = document.querySelector('[data-tool="' + a.getAttribute('data-open-panel') + '"]');
      openDisclosure(b, true);
    });
  });

  /* ---------- Painel de acessibilidade (preferências persistentes) ---------- */
  var KEY = 'prefs-acessibilidade';
  var prefs = { fonte: 100, contraste: false, links: false };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

  function render() {
    root.style.setProperty('--base-size', prefs.fonte + '%');
    if (window.atualizarLayout) window.atualizarLayout();
    if (prefs.contraste) root.setAttribute('data-contraste', 'alto'); else root.removeAttribute('data-contraste');
    if (prefs.links) root.setAttribute('data-links', 'destacados'); else root.removeAttribute('data-links');
    Array.prototype.forEach.call(document.querySelectorAll('[data-font-value]'), function (o) { o.textContent = prefs.fonte + '%'; });
    Array.prototype.forEach.call(document.querySelectorAll('[role="switch"][data-pref]'), function (sw) {
      var on = !!prefs[sw.getAttribute('data-pref')];
      sw.setAttribute('aria-checked', String(on));
      sw.querySelector('.state').textContent = on ? 'Ativado' : 'Desativado';
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-font]'), function (b) {
    b.addEventListener('click', function () {
      var step = b.getAttribute('data-font') === '+' ? 25 : -25;
      prefs.fonte = Math.min(200, Math.max(100, prefs.fonte + step));
      save(); render();
      announce('Tamanho do texto: ' + prefs.fonte + '%');
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[role="switch"][data-pref]'), function (sw) {
    sw.addEventListener('click', function () {
      var k = sw.getAttribute('data-pref');
      prefs[k] = !prefs[k];
      save(); render();
      var nome = k === 'contraste' ? 'Alto contraste' : 'Destaque de links';
      announce(nome + (prefs[k] ? ' ativado' : ' desativado'));
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-reset]'), function (b) {
    b.addEventListener('click', function () {
      prefs = { fonte: 100, contraste: false, links: false };
      save(); render();
      announce('Preferências restauradas ao padrão');
    });
  });
  render();

  /* ---------- Barra de acessibilidade: atalhos 1–4 ---------- */
  if (/Mac|iPhone|iPad/.test(navigator.platform || '')) root.classList.add('mac');
  function irPara(alvo) {
    if (alvo === '1') { var m = document.getElementById('conteudo'); m.focus({ preventScroll: true }); m.scrollIntoView(); return; }
    if (alvo === '3') { var f = document.getElementById('rodape'); f.focus({ preventScroll: true }); f.scrollIntoView(); return; }
    if (alvo === '2') {
      closeAll(null);
      var compacto = menuToggle && getComputedStyle(menuToggle).display !== 'none';
      if (compacto && menuToggle.getAttribute('aria-expanded') !== 'true') { menuToggle.click(); }
      var first = nav.querySelector('.nav-btn');
      if (compacto) menuToggle.scrollIntoView({ block: 'nearest' });
      if (first) first.focus();
      return;
    }
    if (alvo === '4') { document.querySelector('.bar-switch').click(); }
  }
  Array.prototype.forEach.call(document.querySelectorAll('.atalhos a[data-atalho]'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); irPara(a.getAttribute('data-atalho')); });
  });
  // Alt + 1…4 (Option no Mac). Usa e.code para funcionar também com Shift e em teclados não americanos.
  document.addEventListener('keydown', function (e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    var m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code || '');
    if (!m) return;
    e.preventDefault();
    irPara(m[1]);
  });

  /* ---------- Busca de serviços ---------- */
  var SERVICOS = [
    { nome: 'Realizar o Licenciamento Anual', url: 'servico-licenciamento.html', termos: 'licenciamento anual crlv documento ipva taxa' },
    { nome: 'Transferir veículo', url: '#', termos: 'transferencia venda compra' },
    { nome: 'Consultar débitos e restrições', url: '#', termos: 'debitos multas restricoes' },
    { nome: 'Renovar CNH', url: '#', termos: 'cnh habilitacao renovar carteira' }
  ];
  function norm(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-search]'), function (form) {
    var out = form.parentNode.querySelector('[data-results]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = norm(form.q.value.trim());
      var achados = SERVICOS.filter(function (s) { return q && norm(s.nome + ' ' + s.termos).indexOf(q) !== -1; });
      out.innerHTML = '';
      var p = document.createElement('p');
      p.textContent = achados.length ? achados.length + (achados.length === 1 ? ' serviço encontrado:' : ' serviços encontrados:') : 'Nenhum serviço encontrado. Tente "licenciamento".';
      out.appendChild(p);
      if (achados.length) {
        var ul = document.createElement('ul'); ul.className = 'results';
        achados.forEach(function (s) {
          var li = document.createElement('li'); var a = document.createElement('a');
          a.href = s.url; a.textContent = s.nome;
          if (s.url === '#') a.setAttribute('data-sim', '');
          li.appendChild(a); ul.appendChild(li);
        });
        out.appendChild(ul);
      }
    });
  });

  /* ---------- Acordeões (FAQ e carta de serviço) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.acc-btn'), function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      document.getElementById(b.getAttribute('aria-controls')).hidden = open;
    });
  });

  /* ---------- Busca nas perguntas frequentes ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-faq-search]'), function (form) {
    var input = form.querySelector('input');
    var count = document.querySelector('[data-faq-count]');
    function filtrar() {
      var q = norm(input.value.trim());
      var n = 0;
      Array.prototype.forEach.call(document.querySelectorAll('#h-faq ~ [role="tabpanel"] .acc-item, section[aria-labelledby="h-faq"] .acc-item'), function (it) {
        var ok = !q || norm(it.textContent).indexOf(q) !== -1;
        it.hidden = !ok; if (ok && !it.closest('[role="tabpanel"]').hidden) n++;
      });
      if (count) count.textContent = q ? n + (n === 1 ? ' pergunta encontrada nesta categoria' : ' perguntas encontradas nesta categoria') : '';
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); filtrar(); });
    input.addEventListener('input', filtrar);
  });

  /* ---------- Abas de categoria (padrão WAI-ARIA: setas, Home, End) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[role="tablist"]'), function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- Diálogos (nativos <dialog>: foco entra, fica contido e volta) ---------- */
  function openDialog(dlg, opener) {
    dlg._opener = opener || document.activeElement;
    dlg.showModal();
    // Foco no primeiro botão de opção do diálogo (link ou botão), na ordem do documento
    var f = dlg.querySelector('[autofocus], a[href], button:not([disabled])');
    if (f) f.focus();
  }
  function devolverFoco(op) {
    if (!op || !op.focus || !document.contains(op)) return;
    // Se a origem está num menu ou painel que fechou, reabre antes de devolver o foco
    var dono = op.closest('.mega, .dropdown, .panel');
    if (dono && dono.hidden) {
      var b = document.querySelector('[aria-controls="' + dono.id + '"]');
      if (b) openDisclosure(b, false);
    }
    // O indicador de foco aparece mesmo quando o diálogo foi fechado com o mouse
    // (o navegador só mostra :focus-visible depois de uso do teclado)
    op.classList.add('foco-retorno');
    op.addEventListener('blur', function () { op.classList.remove('foco-retorno'); }, { once: true });
    op.focus();
  }
  Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (dlg) {
    dlg.addEventListener('close', function () { devolverFoco(dlg._opener); });
    Array.prototype.forEach.call(dlg.querySelectorAll('[data-close]'), function (b) {
      b.addEventListener('click', function () { dlg.close(); });
    });
  });
  /* ---------- Downloads: confirma por mensagem de status ---------- */
  document.addEventListener('click', function (e) {
    var dl = e.target.closest('a[download][data-download]');
    if (dl) announce('Download iniciado: ' + dl.getAttribute('data-download'));
  });

  document.addEventListener('click', function (e) {
    var sim = e.target.closest('[data-sim]');
    if (sim) {
      e.preventDefault();
      var d = document.getElementById('dlg-sim');
      if (d) openDialog(d, sim);
      return;
    }
    var opener = e.target.closest('[data-open-dialog]');
    if (opener) {
      e.preventDefault();
      openDialog(document.getElementById(opener.getAttribute('data-open-dialog')), opener);
    }
  });

  /* ---------- P4: lista "Meus Veículos" na própria página ---------- */
  var btnVeiculos = document.querySelector('[data-veiculos]');
  if (btnVeiculos) {
    var listaVeiculos = document.getElementById(btnVeiculos.getAttribute('aria-controls'));
    var tituloLista = listaVeiculos.querySelector('h2');
    var mostrarVeiculos = function (abrir, focar) {
      listaVeiculos.hidden = !abrir;
      btnVeiculos.setAttribute('aria-expanded', String(abrir));
      // Ao abrir, o foco vai para o título da lista: o leitor de tela anuncia
      // "Meus Veículos: 3 veículos em seu nome" e o próximo Tab chega ao primeiro veículo.
      if (abrir && focar) {
        tituloLista.focus({ preventScroll: true });
        listaVeiculos.scrollIntoView({ block: 'nearest' }); // rola só o necessário: os cards de escolha continuam à vista
      }
    };
    btnVeiculos.addEventListener('click', function () {
      mostrarVeiculos(btnVeiculos.getAttribute('aria-expanded') !== 'true', true);
    });
    // "Ver Meus Veículos" no aviso de "Veículos de outras pessoas"
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-abrir-veiculos]');
      if (!b) return;
      var dlg = b.closest('dialog');
      if (dlg) { dlg._opener = null; dlg.close(); } // o foco vai para a lista, não volta ao card
      mostrarVeiculos(true, true);
    });
    // Voltando da página final (licenciar-veiculo.html#meus-veiculos), a lista já abre
    if (location.hash === '#' + listaVeiculos.id) {
      mostrarVeiculos(true, false);
      // O foco só pode ir para a lista depois que a página termina de carregar
      window.addEventListener('load', function () { mostrarVeiculos(true, true); });
    }
  }
})();
