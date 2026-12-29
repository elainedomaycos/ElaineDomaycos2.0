import { useCallback, useEffect, useRef, useState } from 'react';
import { AccordionFolders, type SectionKey } from './components/AccordionFolders';
import { AdminControls, type AdminEditorTarget } from './components/AdminControls';
import { FolderFan } from './components/FolderFan';
import { HeroDecorations } from './components/HeroDecorations';
import { LoadingScreen } from './components/LoadingScreen';
import { usePortfolio } from './context/PortfolioContext';
import type { SocialItem } from './data/portfolio';

const NAV_ITEMS: { key: SectionKey; label: string }[] = [
  { key: 'about', label: 'About' },
  { key: 'projects', label: 'Projects' },
  { key: 'experience', label: 'Experience' },
  { key: 'certificates', label: 'Certificates' },
  { key: 'contact', label: 'Contact' },
];

function SocialSvg({ platform }: { platform: SocialItem['platform'] }) {
  if (platform === 'linkedin') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
      </svg>
    );
  }
  if (platform === 'github') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.48 2 2 6.58 2 12.22c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.23 10.23 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z" />
      </svg>
    );
  }
  if (platform === 'facebook') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
      <path d="M3 6h18v12H3zM3 7l9 7 9-7" />
    </svg>
  );
}

export function App() {
  const { profile, socials } = usePortfolio();
  const [openSections, setOpenSections] = useState<SectionKey[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [editorTarget, setEditorTarget] = useState<AdminEditorTarget>(null);
  const [showBackTop, setShowBackTop] = useState(false);
  const isTransitioningRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);
  const [showLoader, setShowLoader] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('elaine_env_intro') !== '1';
    } catch {
      return true;
    }
  });

  const animateScrollTo = useCallback((targetY: number, duration = 700) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo(0, targetY);
      return;
    }

    isTransitioningRef.current = true;
    const startY = window.scrollY;
    const diff = targetY - startY;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY + diff * eased);
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        window.setTimeout(() => {
          isTransitioningRef.current = false;
        }, 80);
      }
    };

    window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > window.innerHeight * 0.7);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const pullToSection = useCallback(
    (key: SectionKey, delay = 140) => {
      window.setTimeout(() => {
        const el = document.getElementById(`sec-${key}`);
        if (!el) return;
        const targetY = Math.max(
          window.innerHeight,
          Math.round(el.getBoundingClientRect().top + window.scrollY - 62)
        );
        animateScrollTo(targetY);
      }, delay);
    },
    [animateScrollTo]
  );

  useEffect(() => {
    const isInsideInnerScroll = (target: EventTarget | null, deltaY: number) => {
      if (!(target instanceof Element)) return false;
      const scrollBox = target.closest('.exp-timeline-scroll, .proj-modal, .cert-modal');
      if (!scrollBox) return false;
      const { scrollTop, scrollHeight, clientHeight } = scrollBox;
      if (deltaY > 0) return scrollTop + clientHeight < scrollHeight - 2;
      if (deltaY < 0) return scrollTop > 2;
      return false;
    };

    const getSnapTargets = () => {
      const raw = [0, window.innerHeight];
      openSections.forEach((key) => {
        const el = document.getElementById(`sec-${key}`);
        if (el) {
          raw.push(
            Math.max(
              window.innerHeight,
              Math.round(el.getBoundingClientRect().top + window.scrollY - 62)
            )
          );
        }
      });
      raw.sort((a, b) => a - b);
      return raw.filter((val, idx) => idx === 0 || val - raw[idx - 1] > 40);
    };

    const handleDirectionalStep = (deltaY: number, target: EventTarget | null, prevent?: () => void) => {
      if (isInsideInnerScroll(target, deltaY)) return;
      const y = window.scrollY;
      const targets = getSnapTargets();

      if (deltaY > 0) {
        const next = targets.find((t) => t > y + 28);
        const onSnapPoint = targets.some((t) => Math.abs(y - t) <= 32);
        if (next !== undefined && (y < 40 || onSnapPoint)) {
          prevent?.();
          animateScrollTo(next);
        }
      } else if (deltaY < 0) {
        const prev = [...targets].reverse().find((t) => t < y - 28);
        const onSnapPoint = targets.some((t) => Math.abs(y - t) <= 32);
        if (prev !== undefined && onSnapPoint) {
          prevent?.();
          animateScrollTo(prev);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (showLoader) return;
      if (isTransitioningRef.current) {
        e.preventDefault();
        return;
      }
      if (Math.abs(e.deltaY) < 12) return;
      handleDirectionalStep(e.deltaY, e.target, () => e.preventDefault());
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (showLoader || isTransitioningRef.current || touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY;
      if (endY === undefined) return;
      const deltaY = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (Math.abs(deltaY) < 36) return;
      handleDirectionalStep(deltaY, e.target);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [animateScrollTo, openSections, showLoader]);

  const handleToggleSection = useCallback(
    (key: SectionKey) => {
      setOpenSections((prev) => {
        const isOpening = !prev.includes(key);
        if (isOpening) {
          pullToSection(key, 140);
          return [...prev, key];
        }
        return prev.filter((k) => k !== key);
      });
    },
    [pullToSection]
  );

  const handleFirstReveal = useCallback(() => {
    setOpenSections((prev) => (prev.length === 0 ? ['contact'] : prev));
  }, []);

  const handleNavClick = useCallback(
    (key: SectionKey) => {
      setMobileMenuOpen(false);
      setOpenSections((prev) => (prev.includes(key) ? prev : [...prev, key]));
      pullToSection(key, 90);
    },
    [pullToSection]
  );

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
    try {
      sessionStorage.setItem('elaine_env_intro', '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <>
      {showLoader && <LoadingScreen onComplete={handleLoaderComplete} />}

      <div className="home-screen">
        <HeroDecorations />
        <header className="site-header">
          <div className="nav-notch">
            <nav className="top-nav" aria-label="Primary navigation">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`top-nav-btn ${openSections.includes(item.key) ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              className="nav-hamburger"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              )}
            </button>
          </div>

          {mobileMenuOpen && (
            <nav className="mobile-nav-menu" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`mobile-nav-btn ${openSections.includes(item.key) ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}
        </header>

        <section className="hero" id="home">
          <p className="hi">{profile.greeting}</p>
          <div className="figma">
            <span className="tag">{profile.tag}</span>
            <h1>{profile.name}</h1>
            <i />
            <i />
            <i />
            <i />
          </div>
          <p className="role">{profile.role}</p>

          <div className="actions">
            <a className="cv" href={profile.cvUrl} download>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download CV
            </a>

            <div className="social-row">
              {socials.map((soc) => (
                <a
                  key={soc.platform}
                  className="soc"
                  href={soc.url}
                  target={soc.platform === 'email' ? undefined : '_blank'}
                  rel={soc.platform === 'email' ? undefined : 'noopener noreferrer'}
                  aria-label={soc.label}
                  title={soc.label}
                >
                  <SocialSvg platform={soc.platform} />
                </a>
              ))}
            </div>
          </div>

          <FolderFan />
        </section>
      </div>

      <main className="tabs-curtain">
        <AccordionFolders
          openKeys={openSections}
          onToggle={handleToggleSection}
          onFirstReveal={handleFirstReveal}
          onOpenEditor={setEditorTarget}
        />
      </main>

      <AdminControls editorTarget={editorTarget} onOpenEditor={setEditorTarget} />

      {showBackTop && (
        <button
          type="button"
          className="back-to-top"
          aria-label="Back to top"
          onClick={() => animateScrollTo(0)}
        >
          ↑ Top
        </button>
      )}

      <footer className="site-footer">
        <span>
          Let’s work together.{' '}
          <a href={`mailto:${profile.email}`}>Email me</a>
        </span>
        <button
          type="button"
          className="replay-intro"
          onClick={() => setShowLoader(true)}
        >
          Replay intro
        </button>
      </footer>
    </>
  );
}

export default App;
