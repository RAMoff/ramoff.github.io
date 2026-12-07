/**
 * Единый источник данных профиля автора и SEO-метаданных.
 *
 * Как персонализировать портфолио за 30 секунд:
 * 1. Измените `name`, `role`, `availabilityStatus` под себя.
 * 2. Укажите настоящую почту в `email` и рабочие ссылки в `telegram` / `github`
 *    (после замены поставьте `isDemo: false`, чтобы убрать пометку о шаблоне в контактах).
 * 3. Все секции сайта (шапка, Hero, контакты, футер и SEO-теги) обновятся автоматически.
 */

export interface SocialChannel {
  label: string;
  url: string;
  /** Пока true, в карточке контактов отображается спокойная подсказка о замене в profile.ts */
  isDemo?: boolean;
}

export interface ProfileData {
  name: string;
  brandSublabel: string;
  role: string;
  availabilityStatus: string;
  email: string;
  telegram: SocialChannel;
  github: SocialChannel;
  copyrightYear: number;
  seo: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
    lang: string;
  };
}

export const PROFILE: ProfileData = {
  name: 'RAMoff',
  brandSublabel: 'портфолио',
  role: 'Веб-сайты, Android и Windows-приложения',
  availabilityStatus: 'Открыт к проектам и задачам по разработке',
  email: 'hello@ramoff.example',
  telegram: {
    label: '@ramoff_dev',
    url: 'https://t.me/ramoff_dev',
    isDemo: true,
  },
  github: {
    label: 'github.com/RAMoff',
    url: 'https://github.com/RAMoff',
    isDemo: false,
  },
  copyrightYear: 2025,
  seo: {
    title: 'RAMoff — Портфолио разработчика: веб-сайты, Android и Windows',
    description:
      'Портфолио разработчика RAMoff: веб-сайты, Android и Windows-приложения. Карточки кейсов, стек технологий, форматы релизов и прямые контакты.',
    ogTitle: 'RAMoff — Веб, Android и Windows разработка',
    ogDescription:
      'Мультиплатформенное портфолио с проектами для браузера, Android и Windows.',
    ogImage: '/images/slot-web-01.svg',
    lang: 'ru',
  },
};
