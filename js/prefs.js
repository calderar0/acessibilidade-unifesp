/* Aplica as preferências salvas antes da renderização (evita "piscar" sem o alto contraste). */
(function () {
  var root = document.documentElement;
  try {
    var p = JSON.parse(localStorage.getItem('prefs-acessibilidade') || '{}');
    if (p.contraste) root.setAttribute('data-contraste', 'alto');
    if (p.links) root.setAttribute('data-links', 'destacados');
    if (p.fonte && p.fonte !== 100) root.style.setProperty('--base-size', p.fonte + '%');
  } catch (e) { /* armazenamento indisponível: segue com o padrão */ }

  /* Largura efetiva = largura da janela ÷ escala da fonte escolhida no painel.
     Assim, aumentar a fonte para 200% numa tela de 1280 px gera o mesmo layout
     de uma tela de 640 px: cabeçalho compacto, uma coluna, sem rolagem lateral. */
  function updateLayout() {
    var size = parseFloat(getComputedStyle(root).getPropertyValue('--base-size')) || 100;
    var w = window.innerWidth / (size / 100);
    root.classList.toggle('compacto', w <= 1024);
    root.classList.toggle('estreito', w <= 480);
  }
  window.atualizarLayout = updateLayout;
  updateLayout();
  window.addEventListener('resize', updateLayout);
})();
