/// <reference types="astro/client" />

interface Window {
  showPortfolioToast?: (message: string) => void;
  copyPortfolioText?: (text: string) => Promise<boolean>;
  selectPortfolioPlatform?: (
    platform: 'all' | 'web' | 'android' | 'windows',
    shouldScroll?: boolean,
  ) => void;
  __pendingPlatformFilter?: 'all' | 'web' | 'android' | 'windows';
}
