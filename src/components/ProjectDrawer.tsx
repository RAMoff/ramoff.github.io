import { useCallback, useEffect, useRef, useState } from 'react';
import { PLATFORM_META, type Project } from '../data/projects';

interface ProjectDrawerProps {
  project: Project | null;
  projects: Project[];
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
}

type SlideDirection = 'next' | 'prev' | null;

const EXIT_DURATION_MS = 210;

function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function ProjectDrawer({
  project,
  projects,
  onClose,
  onSelectProject,
}: ProjectDrawerProps) {
  const [renderedProject, setRenderedProject] = useState<Project | null>(project);
  const [isVisible, setIsVisible] = useState(false);
  const [slideState, setSlideState] = useState<{
    id: string;
    direction: SlideDirection;
  }>({ id: project?.id ?? '', direction: null });

  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const openRafRef = useRef<number | null>(null);
  const pendingDirectionRef = useRef<SlideDirection>(null);
  const wasOpenRef = useRef(false);

  const isOpen = Boolean(project);
  const displayProject = project ?? renderedProject;

  const currentIndex = displayProject
    ? projects.findIndex((item) => item.id === displayProject.id)
    : -1;
  const canNavigate = projects.length > 1 && currentIndex !== -1;

  const prevProject = canNavigate
    ? projects[(currentIndex - 1 + projects.length) % projects.length]
    : null;
  const nextProject = canNavigate
    ? projects[(currentIndex + 1) % projects.length]
    : null;

  const handleNavigate = useCallback(
    (target: Project | null, direction: 'next' | 'prev') => {
      if (!target || !isOpen) return;
      pendingDirectionRef.current = direction;
      onSelectProject(target.id);
    },
    [isOpen, onSelectProject],
  );

  // Orchestrate smooth interruptible enter (260ms) & exit (200ms) + directional slot slide
  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (openRafRef.current !== null) {
      window.cancelAnimationFrame(openRafRef.current);
      openRafRef.current = null;
    }

    if (project) {
      const wasAlreadyOpen = wasOpenRef.current;
      wasOpenRef.current = true;
      setRenderedProject(project);

      if (wasAlreadyOpen) {
        const direction = pendingDirectionRef.current;
        pendingDirectionRef.current = null;
        setSlideState({ id: project.id, direction });
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
        setIsVisible(true);
      } else {
        pendingDirectionRef.current = null;
        setSlideState({ id: project.id, direction: null });
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
          setIsVisible(true);
        } else {
          // Double rAF guarantees initial closed transform paints before transitioning open
          openRafRef.current = window.requestAnimationFrame(() => {
            openRafRef.current = window.requestAnimationFrame(() => {
              setIsVisible(true);
              openRafRef.current = null;
            });
          });
        }
      }
      return;
    }

    const shouldAnimateOut = wasOpenRef.current;
    wasOpenRef.current = false;
    pendingDirectionRef.current = null;
    setIsVisible(false);

    if (!shouldAnimateOut) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRenderedProject(null);
      setSlideState({ id: '', direction: null });
      return;
    }

    closeTimerRef.current = window.setTimeout(() => {
      setRenderedProject(null);
      setSlideState({ id: '', direction: null });
      closeTimerRef.current = null;
    }, EXIT_DURATION_MS);
  }, [project]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      if (openRafRef.current !== null) {
        window.cancelAnimationFrame(openRafRef.current);
      }
    };
  }, []);

  // Scroll lock & focus restoration tied strictly to logical open state
  useEffect(() => {
    if (!isOpen) return;

    skipFocusRestoreRef.current = false;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = prevOverflow;
      if (!skipFocusRestoreRef.current && previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  // Escape, ArrowLeft/ArrowRight navigation & Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft' && prevProject) {
        event.preventDefault();
        handleNavigate(prevProject, 'prev');
        return;
      }

      if (event.key === 'ArrowRight' && nextProject) {
        event.preventDefault();
        handleNavigate(nextProject, 'next');
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, prevProject, nextProject, onClose, handleNavigate]);

  if (!displayProject) return null;

  const platformMeta = PLATFORM_META[displayProject.platform];
  const drawerState = isVisible ? 'open' : 'closed';
  const slotSlideClass =
    slideState.id === displayProject.id && slideState.direction === 'next'
      ? 'drawer-slot-next'
      : slideState.id === displayProject.id && slideState.direction === 'prev'
        ? 'drawer-slot-prev'
        : '';

  const handleJumpToGuide = () => {
    skipFocusRestoreRef.current = true;
    onClose();
    window.requestAnimationFrame(() => {
      const target = document.getElementById('template-guide');
      if (target) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end ${isOpen ? '' : 'pointer-events-none'}`}
      role="presentation"
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      {/* Backdrop */}
      <div
        data-state={drawerState}
        className="drawer-backdrop fixed inset-0 bg-[#0E1116]/45 backdrop-blur-[2px]"
        onClick={() => isOpen && onClose()}
        aria-hidden="true"
      />

      {/* Slide-over Panel */}
      <div
        ref={panelRef}
        data-state={drawerState}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-project-title"
        className="drawer-panel relative z-10 flex h-full w-full max-w-[680px] flex-col border-l border-[#DFE3EA] bg-[#FFFFFF]"
      >
        {/* Sticky Top Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#DFE3EA] bg-[#FFFFFF] px-5 py-3.5 sm:px-7">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="type-mono-meta text-[#5C6577]">{displayProject.slotCode}</span>
            <span
              className="rounded-[6px] px-2.5 py-0.5 text-[0.75rem] font-medium"
              style={{
                color: platformMeta.pillInk,
                backgroundColor: platformMeta.pillBg,
              }}
            >
              {platformMeta.label}
            </span>
            {displayProject.isTemplate && (
              <span className="rounded-[6px] border border-[#DFE3EA] bg-[#F5F6F8] px-2 py-0.5 text-[0.75rem] font-medium text-[#5C6577]">
                Заготовка
              </span>
            )}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Закрыть карточку проекта"
            className="press-tactile-icon inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[#DFE3EA] bg-[#FFFFFF] text-[#0E1116] hover:border-[#C3CAD6] hover:bg-[#EBEEF3]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-x-hidden overflow-y-auto px-5 pt-5 pb-6 sm:px-7 sm:pt-5 sm:pb-7"
        >
          <div key={displayProject.id} className={slotSlideClass}>
            {/* Pure Unobstructed Preview */}
            <div className="aspect-video w-full overflow-hidden rounded-[8px] border border-[#DFE3EA] bg-[#12161F]">
              <img
                src={displayProject.image}
                alt={displayProject.imageAlt}
                width={1280}
                height={720}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Title & Meta */}
            <div className="mt-6">
              <h2
                id="drawer-project-title"
                className="text-[1.5rem] leading-[1.18] font-semibold tracking-[-0.02em] text-[#0E1116] sm:text-[1.75rem]"
              >
                {displayProject.title}
              </h2>
              <p className="type-mono-meta mt-2 text-[#5C6577]">
                {displayProject.releaseFormat} · {displayProject.year}
              </p>
              <p className="mt-3 text-[1rem] leading-[1.6] text-[#4A5262]">
                {displayProject.summary}
              </p>
            </div>

            {/* Problem & Engineering Solution */}
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-[10px] border border-[#DFE3EA] bg-[#F5F6F8]/80 p-4 sm:p-5">
                <h3 className="text-[0.875rem] font-semibold text-[#0E1116]">Задача</h3>
                <p className="mt-2 text-[0.9375rem] leading-[1.58] text-[#4A5262]">
                  {displayProject.problem}
                </p>
              </div>

              <div className="rounded-[10px] border border-[#DFE3EA] bg-[#F5F6F8]/80 p-4 sm:p-5">
                <h3 className="text-[0.875rem] font-semibold text-[#0E1116]">
                  Инженерное решение
                </h3>
                <p className="mt-2 text-[0.9375rem] leading-[1.58] text-[#4A5262]">
                  {displayProject.solution}
                </p>
              </div>
            </div>

            {/* Implemented Highlights */}
            <div className="mt-7">
              <h3 className="text-[0.9375rem] font-semibold text-[#0E1116]">
                Что реализовано
              </h3>
              <ul className="mt-3 space-y-2.5">
                {displayProject.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-[0.9375rem] leading-[1.55] text-[#4A5262]"
                  >
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px]"
                      style={{ backgroundColor: platformMeta.accentColor }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Stack & Format */}
            <div className="mt-7 border-t border-[#DFE3EA] pt-6">
              <h3 className="text-[0.9375rem] font-semibold text-[#0E1116]">
                Стек и формат
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {displayProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-[6px] bg-[#EBEEF3] px-2.5 py-1 text-[0.8125rem] font-medium text-[#0E1116]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Area (Template Callout vs Real Links) */}
            <div className="mt-7">
              {displayProject.isTemplate ? (
                <div className="rounded-[10px] border border-[#DFE3EA] bg-[#F5F6F8] p-4 sm:p-5">
                  <p className="text-[0.9375rem] leading-[1.58] text-[#4A5262]">
                    Это карточка-заготовка. Когда добавите реальный проект, здесь
                    появятся активные кнопки «Открыть сайт / Скачать релиз» и
                    «Исходный код».
                  </p>
                  <p className="type-mono-meta mt-2.5 text-[0.78rem] text-[#5C6577]">
                    {displayProject.replaceHint}
                  </p>
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={handleJumpToGuide}
                      className="btn-primary w-full sm:w-auto"
                    >
                      Как вставить свой проект
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  {isSafeHttpUrl(displayProject.liveUrl) && (
                    <a
                      href={displayProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary w-full sm:w-auto"
                    >
                      Открыть проект
                    </a>
                  )}
                  {isSafeHttpUrl(displayProject.downloadUrl) && (
                    <a
                      href={displayProject.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={
                        isSafeHttpUrl(displayProject.liveUrl)
                          ? 'btn-secondary w-full sm:w-auto'
                          : 'btn-primary w-full sm:w-auto'
                      }
                    >
                      Скачать релиз
                    </a>
                  )}
                  {isSafeHttpUrl(displayProject.repoUrl) && (
                    <a
                      href={displayProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary w-full sm:w-auto"
                    >
                      Репозиторий на GitHub
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Prev / Next Slot Navigation */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#DFE3EA] bg-[#F5F6F8] px-4 py-3 sm:px-7">
          <button
            type="button"
            disabled={!prevProject}
            onClick={() => handleNavigate(prevProject, 'prev')}
            className="drawer-nav-prev press-tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[8px] border border-[#DFE3EA] bg-[#FFFFFF] px-3.5 text-[0.875rem] font-medium text-[#0E1116] hover:border-[#C3CAD6] hover:bg-[#EBEEF3] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="nav-arrow-prev" aria-hidden="true">←</span>
            <span>Предыдущий слот</span>
          </button>

          {currentIndex !== -1 && (
            <span className="type-mono-meta hidden text-[#5C6577] sm:inline">
              {currentIndex + 1} / {projects.length}
            </span>
          )}

          <button
            type="button"
            disabled={!nextProject}
            onClick={() => handleNavigate(nextProject, 'next')}
            className="drawer-nav-next press-tactile inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[8px] border border-[#DFE3EA] bg-[#FFFFFF] px-3.5 text-[0.875rem] font-medium text-[#0E1116] hover:border-[#C3CAD6] hover:bg-[#EBEEF3] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Следующий слот</span>
            <span className="nav-arrow-next" aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
