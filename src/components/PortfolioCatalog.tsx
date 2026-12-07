import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  PLATFORM_META,
  PLATFORM_ORDER,
  PROJECTS,
  getPlatformCount,
  type PlatformKey,
  type Project,
} from '../data/projects';
import ProjectDrawer from './ProjectDrawer';

type FilterKey = 'all' | PlatformKey;
type ViewMode = 'grid' | 'list';

const VALID_FILTERS: FilterKey[] = ['all', 'web', 'android', 'windows'];

function isValidFilter(value: string | null | undefined): value is FilterKey {
  return Boolean(value && VALID_FILTERS.includes(value as FilterKey));
}

function getGridSpanClass(index: number, total: number): string {
  if (total === 1) return 'lg:col-span-8';
  if (total === 2) return 'lg:col-span-6';
  const position = index % 4;
  if (position === 0 || position === 3) return 'lg:col-span-7';
  return 'lg:col-span-5';
}

function matchesSearch(project: Project, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  const platformLabel = PLATFORM_META[project.platform].label.toLowerCase();
  return (
    project.title.toLowerCase().includes(normalized) ||
    project.summary.toLowerCase().includes(normalized) ||
    project.slotCode.toLowerCase().includes(normalized) ||
    project.releaseFormat.toLowerCase().includes(normalized) ||
    platformLabel.includes(normalized) ||
    project.stack.some((item) => item.toLowerCase().includes(normalized))
  );
}

export default function PortfolioCatalog() {
  const [activePlatform, setActivePlatform] = useState<FilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Sync pending pre-hydration click (__pendingPlatformFilter) or URL query (?platform=...) on initial client mount
  useEffect(() => {
    const pending = window.__pendingPlatformFilter;
    if (isValidFilter(pending)) {
      setActivePlatform(pending);
      delete window.__pendingPlatformFilter;
      return;
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const param = params.get('platform');
      if (isValidFilter(param)) {
        setActivePlatform(param);
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  // Listen to external platform switches from Hero and PlatformsSection
  useEffect(() => {
    const handleSetPlatform = (event: Event) => {
      const customEvent = event as CustomEvent<{ platform?: string }>;
      const next = customEvent.detail?.platform;
      if (!isValidFilter(next)) return;

      delete window.__pendingPlatformFilter;
      setActivePlatform(next);

      // Clear search if it would hide all projects of the newly selected platform
      setSearchQuery((prevQuery) => {
        if (!prevQuery.trim()) return prevQuery;
        const hasMatch = PROJECTS.some(
          (project) =>
            (next === 'all' || project.platform === next) &&
            matchesSearch(project, prevQuery),
        );
        return hasMatch ? prevQuery : '';
      });
    };

    window.addEventListener('portfolio:set-platform', handleSetPlatform);
    return () => {
      window.removeEventListener('portfolio:set-platform', handleSetPlatform);
    };
  }, []);

  const handlePlatformSelect = useCallback((next: FilterKey) => {
    delete window.__pendingPlatformFilter;
    setActivePlatform(next);
    try {
      const url = new URL(window.location.href);
      if (next === 'all') {
        url.searchParams.delete('platform');
      } else {
        url.searchParams.set('platform', next);
      }
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    } catch {
      // Ignore history errors
    }
  }, []);

  const filteredProjects = useMemo(() => {
    return PROJECTS.filter((project) => {
      const matchesPlatform =
        activePlatform === 'all' || project.platform === activePlatform;
      return matchesPlatform && matchesSearch(project, searchQuery);
    });
  }, [activePlatform, searchQuery]);

  const selectedProject = useMemo(() => {
    if (!selectedProjectId) return null;
    return PROJECTS.find((project) => project.id === selectedProjectId) ?? null;
  }, [selectedProjectId]);

  const drawerProjects = useMemo(() => {
    if (
      selectedProject &&
      filteredProjects.some((item) => item.id === selectedProject.id)
    ) {
      return filteredProjects;
    }
    return PROJECTS;
  }, [filteredProjects, selectedProject]);

  const filterTabs: Array<{ key: FilterKey; label: string; count: number }> = [
    { key: 'all', label: 'Все', count: PROJECTS.length },
    ...PLATFORM_ORDER.map((key) => ({
      key,
      label: PLATFORM_META[key].label,
      count: getPlatformCount(key),
    })),
  ];

  const handleResetFilters = () => {
    handlePlatformSelect('all');
    setSearchQuery('');
  };

  const hasActiveFilters = activePlatform !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="mt-8">
      {/* Control Toolbar */}
      <div className="flex flex-col gap-3 rounded-[12px] border border-[#DFE3EA] bg-[#FFFFFF] p-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Platform Segmented Filter */}
        <div
          role="group"
          aria-label="Фильтр проектов по платформе"
          className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center"
        >
          {filterTabs.map((tab) => {
            const isActive = activePlatform === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => handlePlatformSelect(tab.key)}
                className={`press-tactile inline-flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-[8px] px-3.5 text-[0.9375rem] font-medium sm:justify-start ${
                  isActive
                    ? 'bg-[#0E1116] text-[#FFFFFF]'
                    : 'bg-transparent text-[#4A5262] hover:bg-[#EBEEF3] hover:text-[#0E1116]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[0.8125rem] ${
                    isActive ? 'text-[#C7CEDB]' : 'text-[#5C6577]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input + View Toggle */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1 sm:w-64 lg:w-[304px] lg:flex-none xl:w-[320px]">
            <label htmlFor="portfolio-search" className="sr-only">
              Поиск по названию и технологиям
            </label>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#5C6577]"
            >
              <circle
                cx="7"
                cy="7"
                r="4.75"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M10.7 10.7L14 14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <input
              id="portfolio-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Поиск по названию или стеку"
              className={`min-h-[44px] w-full rounded-[8px] border border-[#DFE3EA] bg-[#F5F6F8] py-2 pl-10 text-[0.9375rem] text-[#0E1116] placeholder:text-[#5C6577] transition-colors focus:border-[#0052FF] focus:bg-[#FFFFFF] ${
                searchQuery.length > 0 ? 'pr-11' : 'pr-3.5'
              }`}
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Очистить поиск"
                className="press-tactile-icon absolute top-1/2 right-0 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[8px] text-[#5C6577] hover:bg-[#EBEEF3] hover:text-[#0E1116]"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Grid / List View Switcher */}
          <div
            role="group"
            aria-label="Режим отображения каталога"
            className="inline-flex shrink-0 items-center rounded-[8px] border border-[#DFE3EA] bg-[#F5F6F8] p-0.5"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`press-tactile inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] px-3 text-[0.875rem] font-medium sm:flex-initial ${
                viewMode === 'grid'
                  ? 'bg-[#FFFFFF] text-[#0E1116] shadow-[0_1px_2px_rgba(14,17,22,0.06)]'
                  : 'text-[#4A5262] hover:text-[#0E1116]'
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 15 15"
                fill="none"
                aria-hidden="true"
              >
                <rect x="1.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
                <rect x="8.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
                <rect x="1.5" y="8.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
                <rect x="8.5" y="8.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              <span>Сетка</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'list'}
              onClick={() => setViewMode('list')}
              className={`press-tactile inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] px-3 text-[0.875rem] font-medium sm:flex-initial ${
                viewMode === 'list'
                  ? 'bg-[#FFFFFF] text-[#0E1116] shadow-[0_1px_2px_rgba(14,17,22,0.06)]'
                  : 'text-[#4A5262] hover:text-[#0E1116]'
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 15 15"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 3.5H13M2 7.5H13M2 11.5H13"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span>Список</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Status Line */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-[0.875rem] text-[#5C6577]">
          Показано:{' '}
          <strong className="font-mono font-medium text-[#0E1116]">
            {filteredProjects.length}
          </strong>{' '}
          из <span className="font-mono">{PROJECTS.length}</span>
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="press-tactile inline-flex min-h-[44px] cursor-pointer items-center px-1 text-[0.875rem] font-medium text-[#003EC4] underline-offset-4 hover:underline"
          >
            Сбросить фильтры
          </button>
        )}
      </div>

      {/* Results Area */}
      {filteredProjects.length === 0 ? (
        <div className="mt-5 rounded-[12px] border border-[#DFE3EA] bg-[#FFFFFF] px-6 py-12 text-center">
          <h3 className="type-h3 text-[#0E1116]">
            По этому запросу слотов не нашлось
          </h3>
          <p className="mx-auto mt-2.5 max-w-[46ch] text-[0.9375rem] leading-[1.6] text-[#4A5262]">
            Попробуйте другой стек или сбросьте фильтр, чтобы вернуть все шесть
            заготовок.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-primary"
            >
              Сбросить фильтры
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          {filteredProjects.map((project, index) => {
            const meta = PLATFORM_META[project.platform];
            const spanClass = getGridSpanClass(index, filteredProjects.length);

            return (
              <article
                key={project.id}
                className={`project-card group relative flex min-w-0 flex-col overflow-hidden rounded-[12px] border border-[#DFE3EA] bg-[#FFFFFF] focus-within:ring-2 focus-within:ring-[#0052FF] focus-within:ring-offset-2 ${spanClass}`}
              >
                {/* Pure unobstructed preview frame */}
                <div className="aspect-video w-full overflow-hidden border-b border-[#DFE3EA] bg-[#12161F] md:aspect-[16/10] lg:aspect-auto lg:h-[310px] xl:h-[330px]">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    loading="lazy"
                    decoding="async"
                    width={1280}
                    height={800}
                    className="project-card-media h-full w-full object-cover"
                  />
                </div>

                {/* Structured Card Body */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  {/* Top Metadata Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="type-mono-meta text-[#5C6577]">
                        {project.slotCode}
                      </span>
                      <span
                        className="rounded-[6px] px-2.5 py-0.5 text-[0.75rem] font-medium"
                        style={{
                          color: meta.pillInk,
                          backgroundColor: meta.pillBg,
                        }}
                      >
                        {meta.label}
                      </span>
                    </div>

                    {project.isTemplate && (
                      <span className="rounded-[6px] border border-[#DFE3EA] bg-[#F5F6F8] px-2 py-0.5 text-[0.75rem] font-medium text-[#5C6577]">
                        Заготовка
                      </span>
                    )}
                  </div>

                  {/* Card Title (stretched clickable button) */}
                  <h3 className="type-h3 mt-3.5 text-[#0E1116]">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="cursor-pointer text-left transition-colors duration-150 group-hover:text-[#0052FF] after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                    >
                      {project.title}
                    </button>
                  </h3>

                  {/* Summary */}
                  <p className="mt-2.5 text-[0.9375rem] leading-[1.58] text-[#4A5262]">
                    {project.summary}
                  </p>

                  {/* Bottom Stack & Action Line */}
                  <div className="mt-auto pt-5">
                    <div className="flex items-end justify-between gap-4 border-t border-[#DFE3EA] pt-4">
                      <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                        {project.stack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-[6px] bg-[#EBEEF3] px-2 py-0.5 text-[0.75rem] font-medium text-[#0E1116]"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.stack.length > 3 && (
                          <span className="rounded-[6px] border border-[#DFE3EA] bg-[#F5F6F8] px-2 py-0.5 font-mono text-[0.75rem] font-medium text-[#5C6577]">
                            +{project.stack.length - 3}
                          </span>
                        )}
                      </div>

                      <span
                        aria-hidden="true"
                        className="project-card-cue shrink-0 whitespace-nowrap text-[0.875rem] font-medium text-[#0E1116]"
                      >
                        Открыть кейс
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Structured Index List View */
        <div className="mt-5 divide-y divide-[#DFE3EA] overflow-hidden rounded-[12px] border border-[#DFE3EA] bg-[#FFFFFF]">
          {filteredProjects.map((project) => {
            const meta = PLATFORM_META[project.platform];

            return (
              <article
                key={project.id}
                className="project-list-row group relative flex flex-col gap-4 p-4 focus-within:bg-[#F5F6F8] sm:p-5 lg:flex-row lg:items-center lg:gap-6"
              >
                {/* Thumbnail 120x75 */}
                <div className="h-[75px] w-[120px] shrink-0 overflow-hidden rounded-[6px] border border-[#DFE3EA] bg-[#12161F]">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    loading="lazy"
                    decoding="async"
                    width={120}
                    height={75}
                    className="project-card-media h-full w-full object-cover"
                  />
                </div>

                {/* Title + Meta + Description */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="type-mono-meta text-[#5C6577]">
                      {project.slotCode}
                    </span>
                    <span
                      className="rounded-[6px] px-2 py-0.5 text-[0.75rem] font-medium"
                      style={{
                        color: meta.pillInk,
                        backgroundColor: meta.pillBg,
                      }}
                    >
                      {meta.label}
                    </span>
                    {project.isTemplate && (
                      <span className="rounded-[6px] border border-[#DFE3EA] bg-[#F5F6F8] px-2 py-0.5 text-[0.75rem] font-medium text-[#5C6577]">
                        Заготовка
                      </span>
                    )}
                    <span className="type-mono-meta hidden text-[0.75rem] text-[#5C6577] sm:inline">
                      · {project.releaseFormat}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-[1.125rem] leading-[1.3] font-semibold tracking-[-0.015em] text-[#0E1116]">
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      className="cursor-pointer text-left transition-colors duration-150 group-hover:text-[#0052FF] after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
                    >
                      {project.title}
                    </button>
                  </h3>

                  <p className="mt-1 text-[0.875rem] leading-[1.5] text-[#4A5262]">
                    {project.summary}
                  </p>
                </div>

                {/* Stack Chips */}
                <div className="flex flex-wrap gap-1.5 lg:w-64 lg:shrink-0 lg:justify-start">
                  {project.stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-[6px] bg-[#EBEEF3] px-2 py-0.5 text-[0.78rem] font-medium text-[#0E1116]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Open Action Cue */}
                <div className="shrink-0 lg:w-20 lg:text-right">
                  <span
                    aria-hidden="true"
                    className="project-card-cue text-[0.875rem] font-medium text-[#0E1116]"
                  >
                    Открыть
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Accessible Slide-Over Case Study Drawer */}
      <ProjectDrawer
        project={selectedProject}
        projects={drawerProjects}
        onClose={() => setSelectedProjectId(null)}
        onSelectProject={(id) => setSelectedProjectId(id)}
      />
    </div>
  );
}
