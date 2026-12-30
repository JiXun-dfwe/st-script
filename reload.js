(() => {
  const ID = 'st-reload';
  const DEFAULT_BUTTON_NAME = '重载';
  const host = typeof window.parent !== 'undefined' && window.parent !== window ? window.parent : window;
  const base = host.location.origin;
  const hostImport = p => host.Function('p', 'return import(p)')(`${base}${p}`);
  const $ = host.jQuery ?? window.jQuery;
  const toastr = host.toastr ?? window.toastr;

  async function reloadAll() {
    try {
      const ctx = host.SillyTavern?.getContext?.() ?? SillyTavern?.getContext?.();

      // 1. 重载世界书缓存、列表及当前世界书编辑器
      const wi = await hostImport('/scripts/world-info.js');
      wi.worldInfoCache.clear();
      await wi.updateWorldInfoList();

      const $editorSelect = $('#world_editor_select');
      const editorVal = $editorSelect.val();
      const editorName = editorVal !== '' && editorVal != null ? $editorSelect.find(':selected').text().trim() : '';
      if (editorName && wi.reloadEditor) {
        wi.reloadEditor(editorName, true);
      }

      if (Array.isArray(wi.selected_world_info) && wi.loadWorldInfo) {
        await Promise.all(wi.selected_world_info.map(name => wi.loadWorldInfo(name).catch(() => null)));
      }

      // 2. 重载角色卡列表
      if (ctx?.getCharacters) await ctx.getCharacters();

      // 3. 重载当前预设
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
            const namesMap = data?.openai_settings?.preset_names;
            const presetsArr = data?.openai_settings?.presets;
            if (namesMap && Array.isArray(presetsArr)) {
              const idx = namesMap[cur];
              const presetObj = idx !== undefined ? presetsArr[idx] : undefined;
              if (presetObj && pm.updateList) pm.updateList(cur, presetObj);
            }
          }
          const val = pm.findPreset ? pm.findPreset(cur) : cur;
          if (val !== undefined && val !== null) await pm.selectPreset(val);
        }
      } catch {}

      toastr?.success(editorName ? `已重载世界书「${editorName}」、角色卡与预设` : '世界书、角色卡、预设已重载');
    } catch (err) {
      console.error(`[${ID}] 重载失败:`, err);
      toastr?.error('重载失败：' + (err?.message || err));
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
      eventOn(getButtonEvent(name), reloadAll);
    }
  }
})();
