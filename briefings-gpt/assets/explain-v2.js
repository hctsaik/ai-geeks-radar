(() => {
  for (const figure of document.querySelectorAll('figure.ex2')) {
    const buttons = [...figure.querySelectorAll('button[data-x]')];
    for (const button of buttons) button.addEventListener('click', () => {
      figure.dataset.focus = button.dataset.x;
      for (const other of buttons) other.setAttribute('aria-pressed', String(button === other));
      for (const panel of figure.querySelectorAll('[data-xpanel]')) panel.hidden = panel.dataset.xpanel !== button.dataset.x;
    });
  }
})();
