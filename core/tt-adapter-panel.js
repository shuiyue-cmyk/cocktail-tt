/**
 * “TauriTavern 适配”子面板：仅在 TT 宿主下注册，向用户说明哪些模块被停用以及原因，
 * 并允许对可用的模块“强制启用”（刷新页面后生效）。
 */

import { registerCocktailSubpanel } from './subpanels.js';
import {
  IS_TAURITAVERN,
  TT_DISABLED_MODULES,
  isBoundedChatSurface,
  isModuleForceEnabled,
  setModuleForceEnabled,
} from './host.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function registerTauriTavernAdapterPanel() {
  if (!IS_TAURITAVERN) return;

  registerCocktailSubpanel({
    id: 'tauritavern-adapter',
    title: 'TauriTavern 适配',
    order: -200,
    render(container) {
      const bounded = isBoundedChatSurface();
      const rows = TT_DISABLED_MODULES
        .map((m) => {
          const forceable = m.forceable !== false;
          const toggle = forceable
            ? `<label class="cocktail-check"><input type="checkbox" data-force-module="${escapeHtml(m.id)}" ${isModuleForceEnabled(m.id) ? 'checked' : ''}> 强制启用（刷新后生效）</label>`
            : '<div>（无法启用）</div>';
          return `<div style="margin-top:6px"><b>${escapeHtml(m.title)}</b>：${escapeHtml(m.reason)}${toggle}</div>`;
        })
        .join('');

      container.innerHTML = `
        <div class="cocktail-help">
          <div>聊天虚拟化 <b>${bounded ? '已开启' : '未开启'}</b>${
            bounded
              ? '。TauriTavern 会按滚动位置加载历史消息。'
              : '。可在酒馆用户设置中调整「加载消息条数」，在聊天顶部点击「显示更多消息」。'
          }</div>
          <div>安装或升级时会归还旧版鸡尾酒曾接管的「加载消息条数」。更改聊天虚拟化需重启酒馆。</div>
          <div style="margin-top:6px">以下模块默认由 TauriTavern 的内置功能处理，或依赖宿主中没有的功能。</div>
          ${rows}
        </div>
      `;

      const onChange = (e) => {
        const el = e.target;
        if (!(el instanceof HTMLInputElement)) return;
        const id = el.getAttribute('data-force-module');
        if (id) setModuleForceEnabled(id, el.checked);
      };
      container.addEventListener('change', onChange);
      return () => container.removeEventListener('change', onChange);
    },
  });
}
