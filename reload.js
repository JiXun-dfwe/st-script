(() => {
  const ID = 'st-reload';
  const host = typeof window.parent !== 'undefined' && window.parent !== window ? window.parent : window;
  const base = host.location.origin;
  const hostImport = p => host.Function('p', 'return import(p)')(`${base}${p}`);
  const $ = host.jQuery ?? window.jQuery;
  const toastr = host.toastr ?? window.toastr;

  async function reloadAll() {
    try {
      const wi = await hostImport('/scripts/world-info.js');
      wi.worldInfoCache.clear();
      await wi.updateWorldInfoList();
      if (wi.reloadEditor) wi.reloadEditor();

      const ctx = host.SillyTavern?.getContext?.() ?? SillyTavern?.getContext?.();
      if (ctx?.getCharacters) await ctx.getCharacters();

      try {
        const pmMod = await hostImport('/scripts/preset-manager.js');
        const pm = pmMod.getPresetManager?.('openai');
        const cur = pm?.getSelectedPresetName?.();
        if (pm && cur) {
          const res = await host.fetch(`${base}/api/settings/get`, {
            method: 'POST',
            headers: ctx.getRequestHeaders(),
            cache: 'no-cache',
          });
          if (res.ok) {
            const data = await res.json();
            const list = data?.openai_settings?.preset_names || data?.preset_names;
            if (list && pm.updateList) pm.updateList(cur, list[cur]);
          }
          await pm.selectPreset(cur);
        }
      } catch {}

      toastr?.success('世界书、角色卡、预设已重载');
    } catch (err) {
      console.error(`[${ID}] 重载失败:`, err);
      toastr?.error('重载失败：' + (err?.message || err));
    }
  }

  function mountMenu() {
    $(`#${ID}-menu`).remove();
    $('#extensionsMenu').append(`<div id="${ID}-menu" class="extension_container">
      <div class="list-group-item flex-container flexGap5 interactable" tabindex="0" role="listitem">
        <div class="fa-fw extensionsMenuExtensionButton"><i class="fa-solid fa-rotate" aria-hidden="true"></i></div><span>重载世界书/角色卡/预设</span>
      </div>
    </div>`);
    $(`#${ID}-menu .list-group-item`).on('click keydown', e => {
      if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
      $('#extensionsMenu').hide();
      reloadAll();
    });
  }

  mountMenu();
  $(window).on('pagehide', () => {
    $(`#${ID}-menu`).remove();
  });
})();
