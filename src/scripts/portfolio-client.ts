export { initHeaderMenu } from './header-menu';

export const VALID_PLATFORMS = ['all', 'web', 'android', 'windows'] as const;

export type PlatformFilter = (typeof VALID_PLATFORMS)[number];

let toastTimer: number | null = null;
let clientInitialized = false;

export function isValidPlatformFilter(value: string | null | undefined): value is PlatformFilter {
  return Boolean(value && (VALID_PLATFORMS as readonly string[]).includes(value));
}

export function showPortfolioToast(message: string): void {
  const toast = document.getElementById('portfolio-toast');
  const textEl = document.getElementById('portfolio-toast-text');
  if (!toast || !textEl) return;

  textEl.textContent = message;
  toast.dataset.open = 'true';

  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
  }

  toastTimer = window.setTimeout(() => {
    toast.dataset.open = 'false';
    toastTimer = null;
  }, 2800);
}

export async function copyPortfolioText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function selectPortfolioPlatform(platform: string, shouldScroll = true): void {
  const next: PlatformFilter = isValidPlatformFilter(platform) ? platform : 'all';

  // Store pending selection so clicks before PortfolioCatalog hydrates (client:idle) are never lost
  window.__pendingPlatformFilter = next;

  try {
    const url = new URL(window.location.href);
    if (next === 'all') {
      url.searchParams.delete('platform');
    } else {
      url.searchParams.set('platform', next);
    }
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
  } catch {
    // Ignore URL errors in restricted origins
  }

  window.dispatchEvent(
    new CustomEvent<{ platform: PlatformFilter }>('portfolio:set-platform', {
      detail: { platform: next },
    }),
  );

  if (shouldScroll) {
    const target = document.getElementById('projects');
    if (target) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
  }
}

export function initPortfolioClient(): void {
  if (clientInitialized) return;
  clientInitialized = true;

  window.showPortfolioToast = showPortfolioToast;
  window.copyPortfolioText = copyPortfolioText;
  window.selectPortfolioPlatform = selectPortfolioPlatform;

  document.addEventListener('click', (event: MouseEvent) => {
    const trigger =
      event.target instanceof Element
        ? event.target.closest('[data-select-platform]')
        : null;
    if (!trigger) return;

    const platform = trigger.getAttribute('data-select-platform');
    if (platform) {
      selectPortfolioPlatform(platform, true);
    }
  });
}
