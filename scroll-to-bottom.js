(() => {
  const DEFAULT_BUTTON_NAME = '滚动底部';
  const host = typeof window.parent !== 'undefined' && window.parent !== window ? window.parent : window;

  function scrollToBottom() {
    const doc = host.document;
    const chatEl = doc.getElementById('chat');
    if (!chatEl) return;

    if (chatEl.scrollHeight > chatEl.clientHeight + 2) {
      chatEl.scrollTo({ top: chatEl.scrollHeight, behavior: 'smooth' });
    } else {
      const lastMes = chatEl.querySelector('.mes:last-child');
      if (lastMes) {
        lastMes.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }
    }
  }

  let buttonNames = [];
  if (typeof getScriptButtons === 'function') {
    const existing = getScriptButtons().filter(b => b && b.name);
    if (existing.length > 0) {
      buttonNames = existing.map(b => b.name);
    }
  }

  if (buttonNames.length === 0) {
    buttonNames = [DEFAULT_BUTTON_NAME];
    if (typeof appendInexistentScriptButtons === 'function') {
      appendInexistentScriptButtons([{ name: DEFAULT_BUTTON_NAME, visible: true }]);
    }
  }

  if (typeof getButtonEvent === 'function' && typeof eventOn === 'function') {
    for (const name of buttonNames) {
      eventOn(getButtonEvent(name), scrollToBottom);
    }
  }
})();
