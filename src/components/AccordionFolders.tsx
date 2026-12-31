import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import type {
  CertificateItem,
  ExperienceCategory,
  ProjectCardItem,
  ProjectCategory,
} from '../data/portfolio';
import type { AdminEditorTarget } from './AdminControls';
import { SkillLogo } from './SkillLogo';

export type SectionKey = 'about' | 'projects' | 'experience' | 'certificates' | 'contact';

const PROJECTS_PER_PAGE = 4;
const CERTIFICATES_PER_PAGE = 8;

interface AccordionFoldersProps {
  openKeys: SectionKey[];
  onToggle: (key: SectionKey) => void;
  onFirstReveal: () => void;
  onOpenEditor: (target: AdminEditorTarget) => void;
}

export function AccordionFolders({
  openKeys,
  onToggle,
  onFirstReveal,
  onOpenEditor,
}: AccordionFoldersProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isPulledUp, setIsPulledUp] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('All');
  const [projectPage, setProjectPage] = useState(1);
  const [certificatePage, setCertificatePage] = useState(1);
  const [selectedProject, setSelectedProject] = useState<ProjectCardItem | null>(null);
  const draggedProjectIdRef = useRef<string | null>(null);
  const [draggedProjectId, setDraggedProjectId] = useState<string | null>(null);
  const [dragOverProjectId, setDragOverProjectId] = useState<string | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);
  const [experienceFilter, setExperienceFilter] = useState<ExperienceCategory>('All');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isSlidePaused, setIsSlidePaused] = useState(false);
  const [likedSlides, setLikedSlides] = useState<Record<number, boolean>>({});
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    type: 'idle' | 'sending' | 'success' | 'error';
    text: string;
  }>({ type: 'idle', text: '' });
  const {
    profile,
    aboutTimeline,
    experienceCategories,
    projectCategories,
    projects,
    certificates,
    socials,
    skillLogos,
    isAdmin,
    deleteProject,
    reorderProjects,
    deleteMilestone,
    deleteCertificate,
  } = usePortfolio();

  const slides = aboutTimeline.flatMap((milestone) =>
    milestone.achievements.map((item) => ({
      year: milestone.year,
      text: item.text,
      image: item.image,
    }))
  );

  const activeSlide = slides[activeSlideIndex] ?? slides[0];

  useEffect(() => {
    if (openKeys.length > 0) {
      setIsPulledUp(true);
    }
  }, [openKeys]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsPulledUp(true);
          onFirstReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onFirstReveal]);

  useEffect(() => {
    if (!openKeys.includes('experience') || isSlidePaused || slides.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [openKeys, isSlidePaused, slides.length]);

  useEffect(() => {
    if (openKeys.length > 0) {
      setIsPulledUp(true);
    }
  }, [openKeys]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsPulledUp(true);
          onFirstReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onFirstReveal]);

  useEffect(() => {
    if (!selectedProject && !selectedCertificate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
        setSelectedCertificate(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject, selectedCertificate]);

  const filteredProjects = projects.filter(
    (p) => projectFilter === 'All' || p.category === projectFilter
  );
  const totalProjectPages = Math.max(1, Math.ceil(filteredProjects.length / PROJECTS_PER_PAGE));
  const safeProjectPage = Math.min(projectPage, totalProjectPages);
  const paginatedProjects = filteredProjects.slice(
    (safeProjectPage - 1) * PROJECTS_PER_PAGE,
    safeProjectPage * PROJECTS_PER_PAGE
  );
  const totalCertificatePages = Math.max(1, Math.ceil(certificates.length / CERTIFICATES_PER_PAGE));
  const safeCertificatePage = Math.min(certificatePage, totalCertificatePages);
  const paginatedCertificates = certificates.slice(
    (safeCertificatePage - 1) * CERTIFICATES_PER_PAGE,
    safeCertificatePage * CERTIFICATES_PER_PAGE
  );

  const handleReorderProjects = async (draggedId: string, targetId: string) => {
    try {
      await reorderProjects(draggedId, targetId);
    } catch (err) {
      window.alert(
        err instanceof Error
          ? `Could not save project order: ${err.message}`
          : 'Could not save project order.'
      );
    }
  };

  const toggle = (key: SectionKey) => {
    onToggle(key);
  };

  const handleCardMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 10, y: -ny * 10 });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback handled by mailto link
    }
  };

  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus({ type: 'sending', text: 'Sending your message...' });
    const formData = new FormData(e.currentTarget);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          message: contactMsg,
          website: String(formData.get('website') ?? ''),
        }),
      });

      if (!res.ok) {
        if (res.status === 400) {
          throw new Error('Please check your name, email, and message, then try again.');
        }
        if (res.status === 502) {
          throw new Error(`The email service rejected the message. You can email ${profile.email} directly.`);
        }
        throw new Error(`Could not reach the form server right now. You can email ${profile.email} directly.`);
      }

      setFormStatus({
        type: 'success',
        text: `Message sent to ${profile.email}! Thank you for reaching out.`,
      });
      setContactName('');
      setContactEmail('');
      setContactMsg('');
    } catch (error) {
      setFormStatus({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : `Could not reach the form server right now. You can email ${profile.email} directly.`,
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      className={isPulledUp ? 'pulled-up' : ''}
      aria-label="Portfolio sections"
    >
      {/* About me */}
      <div
        id="sec-about"
        className={`sec ${openKeys.includes('about') ? 'on' : ''}`}
        style={{ '--c': '#E8E9EC', '--t': '#111218', '--l': '6vw' } as CSSProperties}
      >
        <button
          type="button"
          className="tab"
          aria-expanded={openKeys.includes('about')}
          onClick={() => toggle('about')}
        >
          About me
        </button>
        <div className="body">
          <div>
            <div className="about-layout">
              <div className="about-copy">
                <p className="about-kicker">
                  HI! I&apos;m{' '}
                  <span className="sel-highlight">
                    ELAINE
                    <span className="sel-bar left" aria-hidden="true" />
                    <span className="sel-bar right" aria-hidden="true" />
                  </span>
                  , a UI/UX Designer &amp; Project Manager based in{' '}
                  <span className="sel-dashed">
                    BATANGAS.
                    <i aria-hidden="true" />
                    <i aria-hidden="true" />
                    <i aria-hidden="true" />
                    <i aria-hidden="true" />
                  </span>
                </p>
                <div className="about-content">
                  <p className="about-bio">{profile.aboutBio}</p>

                  <div className="about-skills-block">
                    <h3 className="about-skills-title">Skills</h3>
                    <div className="about-skills-grid" aria-label="Skills and tools">
                      {skillLogos.map((skill) => (
                        <div key={skill.id} className="skill-tile" title={skill.name}>
                          <SkillLogo id={skill.id} />
                          <span>{skill.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="id-badge-wrap">
                <svg
                  className="id-lanyard-svg"
                  viewBox="0 0 360 165"
                  aria-hidden="true"
                >
                  <path
                    id="aboutStrapL"
                    d="M65 -10 C 85 55 135 110 172 155"
                    fill="none"
                    stroke="#1B36E3"
                    strokeWidth="30"
                  />
                  <path
                    id="aboutStrapR"
                    d="M188 155 C 225 110 275 55 295 -10"
                    fill="none"
                    stroke="#1B36E3"
                    strokeWidth="30"
                  />
                  <text fontSize="13" fontWeight="800" fill="#ffffff" letterSpacing="2" dy="4">
                    <textPath href="#aboutStrapL" startOffset="10">
                      PORTFOLIO • PORTFOLIO
                    </textPath>
                  </text>
                  <text fontSize="13" fontWeight="800" fill="#ffffff" letterSpacing="2" dy="4">
                    <textPath href="#aboutStrapR" startOffset="10">
                      PORTFOLIO • PORTFOLIO
                    </textPath>
                  </text>
                  <rect x="164" y="139" width="32" height="26" rx="6" fill="#111218" />
                </svg>

                <div
                  className="id-card-body"
                  style={{
                    transform: `perspective(800px) rotate(2deg) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
                  }}
                  onPointerMove={handleCardMove}
                  onPointerLeave={() => setTilt({ x: 0, y: 0 })}
                >
                  <div className="id-slot" aria-hidden="true" />

                  <div className="id-header-row">
                    <svg
                      aria-hidden="true"
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      stroke="#ffffff"
                      strokeWidth="3"
                      strokeLinecap="round"
                    >
                      <path d="M12 3v18M3 12h18M6 6l12 12M18 6L6 18" />
                    </svg>
                    <span className="id-badge-title">CREATIVE ID</span>
                  </div>

                  <div className="id-photo-box">
                    {profile.portraitImage ? (
                      <img src={profile.portraitImage} alt={profile.name} />
                    ) : (
                      <span>Your photo</span>
                    )}
                  </div>

                  <div className="id-footer-row">
                    <div className="id-meta">
                      <div className="id-name">{profile.name}</div>
                      <div className="id-sub">UI/UX Designer · ID: ED-2026</div>
                    </div>

                    <svg
                      aria-hidden="true"
                      width="56"
                      height="56"
                      viewBox="0 0 14 14"
                      className="id-qr"
                      fill="#111218"
                    >
                      <path d="M0 0h5v5H0zM9 0h5v5H9zM0 9h5v5H0zM6 1h2v2H6zM6 6h3v2H6zM10 7h2v3h-2zM7 10h2v4H7zM11 12h3v2h-3zM2 6h2v2H2z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Projects */}
      <div
        id="sec-projects"
        className={`sec ${openKeys.includes('projects') ? 'on' : ''}`}
        style={{ '--c': '#5B78FF', '--t': '#fff', '--l': '58vw' } as CSSProperties}
      >
        <button
          type="button"
          className="tab"
          aria-expanded={openKeys.includes('projects')}
          onClick={() => toggle('projects')}
        >
          Projects
        </button>
        <div className="body">
          <div>
            <div className="proj-section">
              {isAdmin && (
                <div className="admin-inline-bar">
                  <button
                    type="button"
                    className="admin-add-btn"
                    onClick={() => onOpenEditor({ kind: 'project' })}
                  >
                    + Add Project
                  </button>
                </div>
              )}

              <div className="proj-filters" role="group" aria-label="Filter projects">
                {projectCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`proj-filter-btn ${projectFilter === cat ? 'active' : ''}`}
                    aria-pressed={projectFilter === cat}
                    onClick={() => {
                      setProjectFilter(cat);
                      setProjectPage(1);
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="proj-stage">
                {filteredProjects.length > PROJECTS_PER_PAGE && (
                  <button
                    type="button"
                    className="proj-page-arrow prev"
                    disabled={safeProjectPage <= 1}
                    onClick={() => setProjectPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous projects page"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                      <rect x="9" y="2" width="2" height="2" />
                      <rect x="7" y="4" width="2" height="2" />
                      <rect x="5" y="6" width="2" height="4" />
                      <rect x="7" y="10" width="2" height="2" />
                      <rect x="9" y="12" width="2" height="2" />
                    </svg>
                  </button>
                )}

                <div className="proj-grid">
                {paginatedProjects.map((proj, idx) => {
                  const filteredIdx = (safeProjectPage - 1) * PROJECTS_PER_PAGE + idx;
                  return (
                  <div
                    key={proj.id}
                    className={`proj-card-wrap ${isAdmin ? 'is-admin' : ''} ${
                      draggedProjectId === proj.id ? 'is-dragging' : ''
                    } ${
                      dragOverProjectId === proj.id && draggedProjectId !== proj.id
                        ? 'is-drag-over'
                        : ''
                    }`}
                    draggable={isAdmin}
                    onDragStart={(e) => {
                      if (!isAdmin) return;
                      draggedProjectIdRef.current = proj.id;
                      setDraggedProjectId(proj.id);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', proj.id);
                    }}
                    onDragOver={(e) => {
                      const activeId = draggedProjectIdRef.current;
                      if (!isAdmin || !activeId || activeId === proj.id) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverProjectId !== proj.id) {
                        setDragOverProjectId(proj.id);
                      }
                    }}
                    onDragLeave={(e) => {
                      if (
                        dragOverProjectId === proj.id &&
                        !e.currentTarget.contains(e.relatedTarget as Node)
                      ) {
                        setDragOverProjectId(null);
                      }
                    }}
                    onDrop={(e) => {
                      if (!isAdmin) return;
                      e.preventDefault();
                      const sourceId =
                        draggedProjectIdRef.current || e.dataTransfer.getData('text/plain');
                      draggedProjectIdRef.current = null;
                      setDraggedProjectId(null);
                      setDragOverProjectId(null);
                      if (sourceId && sourceId !== proj.id) {
                        void handleReorderProjects(sourceId, proj.id);
                      }
                    }}
                    onDragEnd={() => {
                      draggedProjectIdRef.current = null;
                      setDraggedProjectId(null);
                      setDragOverProjectId(null);
                    }}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      className="proj-card"
                      onClick={() => setSelectedProject(proj)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedProject(proj);
                        }
                      }}
                      aria-label={`View ${proj.title} details`}
                    >
                      <span className="proj-handle corner tl" aria-hidden="true" />
                      <span className="proj-handle corner tr" aria-hidden="true" />
                      <span className="proj-handle corner bl" aria-hidden="true" />
                      <span className="proj-handle corner br" aria-hidden="true" />
                      <span className="proj-handle edge top" aria-hidden="true" />
                      <span className="proj-handle edge bottom" aria-hidden="true" />
                      <span className="proj-handle edge left" aria-hidden="true" />
                      <span className="proj-handle edge right" aria-hidden="true" />

                      <div className="proj-card-media">
                        <span className="proj-card-tag">
                          {proj.category} · {proj.year}
                        </span>
                        {proj.image ? (
                          <img
                            src={proj.image}
                            alt={proj.title}
                            className="proj-card-bg"
                            draggable={false}
                          />
                        ) : (
                          <div className="proj-card-wireframe" aria-hidden="true">
                            <span className="wf-bar" />
                            <span className="wf-block" />
                            <span className="wf-row">
                              <i />
                              <i />
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="proj-card-body">
                        <h3>{proj.title}</h3>
                        <p className="proj-card-sub">{proj.subtitle}</p>
                        <p className="proj-card-desc">{proj.description}</p>

                        <div className="proj-card-foot">
                          <span className="proj-card-tools">
                            {proj.tools.slice(0, 2).join(' · ')}
                          </span>
                          <span className="proj-card-cta">
                            View Project <span aria-hidden="true">›</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="admin-card-tools">
                        <button
                          type="button"
                          className="admin-mini-btn admin-move-btn"
                          disabled={filteredIdx === 0}
                          onClick={() =>
                            void handleReorderProjects(proj.id, filteredProjects[filteredIdx - 1].id)
                          }
                          aria-label={`Move ${proj.title} earlier`}
                          title="Move left / earlier"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          className="admin-mini-btn admin-move-btn"
                          disabled={filteredIdx === filteredProjects.length - 1}
                          onClick={() =>
                            void handleReorderProjects(proj.id, filteredProjects[filteredIdx + 1].id)
                          }
                          aria-label={`Move ${proj.title} later`}
                          title="Move right / later"
                        >
                          →
                        </button>
                        <button
                          type="button"
                          className="admin-mini-btn"
                          onClick={() => onOpenEditor({ kind: 'project', item: proj })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-mini-btn danger"
                          onClick={() => {
                            if (window.confirm(`Delete "${proj.title}"?`)) {
                              deleteProject(proj.id);
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                  );
                })}
                </div>

                {filteredProjects.length > PROJECTS_PER_PAGE && (
                  <button
                    type="button"
                    className="proj-page-arrow next"
                    disabled={safeProjectPage >= totalProjectPages}
                    onClick={() => setProjectPage((p) => Math.min(totalProjectPages, p + 1))}
                    aria-label="Next projects page"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                      <rect x="5" y="2" width="2" height="2" />
                      <rect x="7" y="4" width="2" height="2" />
                      <rect x="9" y="6" width="2" height="4" />
                      <rect x="7" y="10" width="2" height="2" />
                      <rect x="5" y="12" width="2" height="2" />
                    </svg>
                  </button>
                )}
              </div>

              {filteredProjects.length > PROJECTS_PER_PAGE && (
                <nav className="proj-pagination" aria-label="Projects pagination">
                  <div className="proj-page-nums">
                    {Array.from({ length: totalProjectPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        className={`proj-page-num ${safeProjectPage === pageNum ? 'active' : ''}`}
                        aria-label={`Page ${pageNum}`}
                        title={`Page ${pageNum}`}
                        aria-current={safeProjectPage === pageNum ? 'page' : undefined}
                        onClick={() => setProjectPage(pageNum)}
                      />
                    ))}
                  </div>
                </nav>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Experience */}
      <div
        id="sec-experience"
        className={`sec ${openKeys.includes('experience') ? 'on' : ''}`}
        style={{ '--c': '#1B36E3', '--l': '28vw' } as CSSProperties}
      >
        <button
          type="button"
          className="tab"
          aria-expanded={openKeys.includes('experience')}
          onClick={() => toggle('experience')}
        >
          Experience
        </button>
        <div className="body">
          <div>
            <div className="exp-layout">
              {/* Left: Landscape Social-Media Photo Slideshow */}
              <div
                className="exp-social-card"
                onMouseEnter={() => setIsSlidePaused(true)}
                onMouseLeave={() => setIsSlidePaused(false)}
              >
                <div className="exp-social-head">
                  <div className="exp-social-user">
                    <span className="exp-avatar-ring">
                      <img src={profile.portraitImage} alt={profile.name} />
                    </span>
                    <div>
                      <div className="exp-handle">elainedomaycos</div>
                      <div className="exp-sub-year">{activeSlide?.year}</div>
                    </div>
                  </div>
                  <span className="exp-dots" aria-hidden="true">•••</span>
                </div>

                <div className="exp-social-media">
                  {activeSlide?.image ? (
                    <img
                      key={activeSlide.image}
                      src={activeSlide.image}
                      alt={activeSlide.text}
                    />
                  ) : (
                    <div className="exp-social-placeholder">Photo</div>
                  )}

                  <button
                    type="button"
                    className="exp-slide-nav prev"
                    aria-label="Previous experience photo"
                    onClick={() => {
                      setIsSlidePaused(true);
                      setActiveSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
                    }}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="exp-slide-nav next"
                    aria-label="Next experience photo"
                    onClick={() => {
                      setIsSlidePaused(true);
                      setActiveSlideIndex((prev) => (prev + 1) % slides.length);
                    }}
                  >
                    ›
                  </button>

                  <span className="exp-slide-counter">
                    {activeSlideIndex + 1} / {slides.length}
                  </span>
                </div>

                <div className="exp-social-actions">
                  <div className="exp-action-left">
                    <button
                      type="button"
                      className={`exp-icon-btn ${likedSlides[activeSlideIndex] ? 'liked' : ''}`}
                      aria-label="Like milestone"
                      aria-pressed={!!likedSlides[activeSlideIndex]}
                      onClick={() =>
                        setLikedSlides((prev) => ({
                          ...prev,
                          [activeSlideIndex]: !prev[activeSlideIndex],
                        }))
                      }
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill={likedSlides[activeSlideIndex] ? '#E03E3E' : 'none'} stroke={likedSlides[activeSlideIndex] ? '#E03E3E' : 'currentColor'} strokeWidth="2">
                        <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6.5 5.5 5.5 0 0 1 21.5 12C19 16.5 12 21 12 21Z" />
                      </svg>
                    </button>
                    <span className="exp-icon-static" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-2.9-.4-4.1-1L3 21l1.9-5.1A8.5 8.5 0 1 1 21 11.5Z" />
                      </svg>
                    </span>
                    <span className="exp-icon-static" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7Z" />
                      </svg>
                    </span>
                  </div>
                  <span className="exp-icon-static" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16Z" />
                    </svg>
                  </span>
                </div>

                <p className="exp-social-caption">
                  <strong>elainedomaycos</strong> {activeSlide?.text}
                </p>
              </div>

              {/* Right: Category-Filtered Scrollable Timeline */}
              <div className="exp-timeline-panel">
                {isAdmin && (
                  <div className="admin-inline-bar">
                    <button
                      type="button"
                      className="admin-add-btn"
                      onClick={() => onOpenEditor({ kind: 'milestone' })}
                    >
                      + Add Milestone
                    </button>
                  </div>
                )}
                <div className="exp-controls" role="group" aria-label="Filter experience by category">
                  {experienceCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`exp-mode-btn ${experienceFilter === cat ? 'active' : ''}`}
                      aria-pressed={experienceFilter === cat}
                      onClick={() => setExperienceFilter(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="exp-timeline-scroll">
                  <ol className="exp-roadmap" aria-label="Academic and leadership milestones">
                    {aboutTimeline
                      .map((milestone) => ({
                        ...milestone,
                        achievements: milestone.achievements.filter(
                          (a) => experienceFilter === 'All' || a.category === experienceFilter
                        ),
                      }))
                      .filter((milestone) => milestone.achievements.length > 0)
                      .map((milestone) => (
                        <li key={milestone.year}>
                          <button
                            type="button"
                            className={`exp-year-heading ${
                              activeSlide?.year === milestone.year ? 'active' : ''
                            }`}
                            onClick={() => {
                              const firstItem = milestone.achievements[0];
                              const idx = slides.findIndex(
                                (s) => s.year === milestone.year && s.text === firstItem?.text
                              );
                              if (idx !== -1) {
                                setIsSlidePaused(true);
                                setActiveSlideIndex(idx);
                              }
                            }}
                          >
                            {milestone.year}
                          </button>

                          <ul>
                            {milestone.achievements.map((achievement) => {
                              const slideIdx = slides.findIndex(
                                (s) => s.year === milestone.year && s.text === achievement.text
                              );
                              const isActive = slideIdx === activeSlideIndex;
                              return (
                                <li key={achievement.text}>
                                  <button
                                    type="button"
                                    className={`exp-bullet-btn ${isActive ? 'active' : ''}`}
                                    aria-current={isActive ? 'true' : undefined}
                                    onClick={() => {
                                      if (slideIdx !== -1) {
                                        setIsSlidePaused(true);
                                        setActiveSlideIndex(slideIdx);
                                      }
                                    }}
                                  >
                                    {achievement.text}
                                    {isActive && (
                                      <>
                                        <span className="exp-sel-bar left" aria-hidden="true" />
                                        <span className="exp-sel-bar right" aria-hidden="true" />
                                      </>
                                    )}
                                  </button>
                                  {isAdmin && (
                                    <span className="admin-card-tools" style={{ display: 'inline-flex', marginLeft: 8 }}>
                                      <button
                                        type="button"
                                        className="admin-mini-btn"
                                        onClick={() =>
                                          onOpenEditor({
                                            kind: 'milestone',
                                            year: milestone.year,
                                            item: achievement,
                                          })
                                        }
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        className="admin-mini-btn danger"
                                        onClick={() => {
                                          if (window.confirm('Delete this milestone?')) {
                                            deleteMilestone(milestone.year, achievement.text);
                                          }
                                        }}
                                      >
                                        ×
                                      </button>
                                    </span>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </li>
                      ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Certificates */}
      <div
        id="sec-certificates"
        className={`sec ${openKeys.includes('certificates') ? 'on' : ''}`}
        style={{ '--c': '#0E1C7A', '--t': '#fff', '--l': '52vw' } as CSSProperties}
      >
        <button
          type="button"
          className="tab"
          aria-expanded={openKeys.includes('certificates')}
          onClick={() => toggle('certificates')}
        >
          Certificates
        </button>
        <div className="body">
          <div>
            <div className="cert-section">
              {isAdmin && (
                <div className="admin-inline-bar">
                  <button
                    type="button"
                    className="admin-add-btn"
                    onClick={() => onOpenEditor({ kind: 'certificate' })}
                  >
                    + Add Certificate
                  </button>
                </div>
              )}

              <div className="cert-stage">
                {certificates.length > CERTIFICATES_PER_PAGE && (
                  <button
                    type="button"
                    className="proj-page-arrow prev"
                    disabled={safeCertificatePage <= 1}
                    onClick={() => setCertificatePage(Math.max(1, safeCertificatePage - 1))}
                    aria-label="Previous certificates page"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                      <rect x="9" y="2" width="2" height="2" />
                      <rect x="7" y="4" width="2" height="2" />
                      <rect x="5" y="6" width="2" height="4" />
                      <rect x="7" y="10" width="2" height="2" />
                      <rect x="9" y="12" width="2" height="2" />
                    </svg>
                  </button>
                )}

                <div className="cert-grid">
                {paginatedCertificates.map((cert) => (
                  <div key={cert.id}>
                    <button
                      type="button"
                      className="cert-card"
                      onClick={() => setSelectedCertificate(cert)}
                      aria-label={`View ${cert.title} certificate`}
                    >
                      <div className="cert-media">
                        <span className="cert-tag">
                          {cert.issuer} · {cert.year}
                        </span>
                        {cert.image ? (
                          <img src={cert.image} alt={cert.title} />
                        ) : (
                          <div className="cert-placeholder" aria-hidden="true">
                            Certificate
                          </div>
                        )}
                      </div>
                      <div className="cert-body">
                        <h3>{cert.title}</h3>
                        <span className="cert-view-hint">
                          View Certificate <span aria-hidden="true">›</span>
                        </span>
                      </div>
                    </button>

                    {isAdmin && (
                      <div className="admin-card-tools">
                        <button
                          type="button"
                          className="admin-mini-btn"
                          onClick={() => onOpenEditor({ kind: 'certificate', item: cert })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-mini-btn danger"
                          onClick={() => {
                            if (window.confirm(`Delete "${cert.title}"?`)) {
                              deleteCertificate(cert.id);
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                </div>

                {certificates.length > CERTIFICATES_PER_PAGE && (
                  <button
                    type="button"
                    className="proj-page-arrow next"
                    disabled={safeCertificatePage >= totalCertificatePages}
                    onClick={() => setCertificatePage(Math.min(totalCertificatePages, safeCertificatePage + 1))}
                    aria-label="Next certificates page"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                      <rect x="5" y="2" width="2" height="2" />
                      <rect x="7" y="4" width="2" height="2" />
                      <rect x="9" y="6" width="2" height="4" />
                      <rect x="7" y="10" width="2" height="2" />
                      <rect x="5" y="12" width="2" height="2" />
                    </svg>
                  </button>
                )}
              </div>

              {certificates.length > CERTIFICATES_PER_PAGE && (
                <nav className="proj-pagination" aria-label="Certificates pagination">
                  <div className="proj-page-nums">
                    {Array.from({ length: totalCertificatePages }, (_, index) => index + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        className={`proj-page-num ${safeCertificatePage === pageNum ? 'active' : ''}`}
                        aria-label={`Page ${pageNum}`}
                        title={`Page ${pageNum}`}
                        aria-current={safeCertificatePage === pageNum ? 'page' : undefined}
                        onClick={() => setCertificatePage(pageNum)}
                      />
                    ))}
                  </div>
                </nav>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contact */}
      <div
        id="sec-contact"
        className={`sec ${openKeys.includes('contact') ? 'on' : ''}`}
        style={{ '--c': '#111218', '--t': '#fff', '--l': '18vw' } as CSSProperties}
      >
        <button
          type="button"
          className="tab"
          aria-expanded={openKeys.includes('contact')}
          onClick={() => toggle('contact')}
        >
          Contact
        </button>
        <div className="body">
          <div>
            <div className="contact-layout">
              <div className="contact-info">
                <h2 className="contact-heading">Let&apos;s work together.</h2>
                <p className="contact-lead">
                  Have a project, UI/UX collaboration, or opportunity in mind? Drop a message or reach out directly.
                </p>

                <div className="contact-direct">
                  <div className="contact-email-row">
                    <a href={`mailto:${profile.email}`} className="contact-email-link">
                      {profile.email}
                    </a>
                    <button
                      type="button"
                      className="contact-copy-btn"
                      onClick={handleCopyEmail}
                    >
                      {copiedEmail ? 'Copied ✓' : 'Copy'}
                    </button>
                  </div>

                  <div className="contact-social-links">
                    {socials
                      .filter((s) => s.platform !== 'email')
                      .map((s) => (
                        <a
                          key={s.platform}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="contact-social-pill"
                        >
                          {s.label} ↗
                        </a>
                      ))}
                  </div>
                </div>
              </div>

              <form className="contact-form" onSubmit={handleContactSubmit}>
                <div className="contact-honeypot" aria-hidden="true">
                  <label>
                    Website
                    <input name="website" type="text" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <label className="contact-label">
                  Name
                  <input
                    className="contact-input"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </label>

                <label className="contact-label">
                  Email
                  <input
                    className="contact-input"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </label>

                <label className="contact-label">
                  Message
                  <textarea
                    className="contact-textarea"
                    rows={4}
                    required
                    placeholder="Tell me about your project or role..."
                    value={contactMsg}
                    onChange={(e) => setContactMsg(e.target.value)}
                  />
                </label>

                <button
                  type="submit"
                  className="contact-submit"
                  disabled={formStatus.type === 'sending'}
                >
                  {formStatus.type === 'sending' ? 'Sending...' : 'Send message ↗'}
                </button>

                {formStatus.text && (
                  <p role="status" className="contact-status">
                    {formStatus.text}{' '}
                    {formStatus.type === 'error' && (
                      <a
                        href={`mailto:${profile.email}?subject=${encodeURIComponent(
                          `Portfolio Inquiry from ${contactName || 'Visitor'}`
                        )}&body=${encodeURIComponent(contactMsg)}`}
                      >
                        Open email app ↗
                      </a>
                    )}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>

      {selectedProject && (
        <div
          className="proj-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="proj-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div className="proj-modal-frame" onClick={(e) => e.stopPropagation()}>
            <span className="proj-handle corner tl" aria-hidden="true" />
            <span className="proj-handle corner tr" aria-hidden="true" />
            <span className="proj-handle corner bl" aria-hidden="true" />
            <span className="proj-handle corner br" aria-hidden="true" />
            <span className="proj-handle edge top" aria-hidden="true" />
            <span className="proj-handle edge bottom" aria-hidden="true" />
            <span className="proj-handle edge left" aria-hidden="true" />
            <span className="proj-handle edge right" aria-hidden="true" />

            <div className="proj-modal">
            <div className="proj-modal-topbar">
              <span className="proj-modal-topbar-label">
                PROJECT // {selectedProject.category.toUpperCase()} · {selectedProject.year}
              </span>
              <button
                type="button"
                className="proj-modal-close"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
              >
                ×
              </button>
            </div>

            <div className="proj-modal-inner">
              <div className="proj-modal-header">
                <div className="proj-modal-icon">
                  {selectedProject.image ? (
                    <img src={selectedProject.image} alt="" />
                  ) : (
                    <span>{selectedProject.title.slice(0, 2).toUpperCase()}</span>
                  )}
                </div>

                <div className="proj-modal-head-info">
                  <h2 id="proj-modal-title">{selectedProject.title}</h2>
                  <p className="proj-modal-sub">{selectedProject.subtitle}</p>
                </div>

                <div className="proj-modal-actions">
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="proj-modal-primary"
                    >
                      Open Project ↗
                    </a>
                  )}
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="proj-modal-secondary"
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              </div>

              <div className="proj-modal-shots" aria-label="Project screenshots">
                {(selectedProject.screenshots?.length
                  ? selectedProject.screenshots
                  : [selectedProject.image || '', '', '']
                ).map((shot, i) => (
                  <div key={i} className="proj-shot">
                    {shot ? (
                      <img src={shot} alt={`${selectedProject.title} screenshot ${i + 1}`} />
                    ) : (
                      <span>Screenshot {i + 1}</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="proj-modal-body">
                <h3>
                  <span className="sel-highlight">
                    About this project
                    <span className="sel-bar left" aria-hidden="true" />
                    <span className="sel-bar right" aria-hidden="true" />
                  </span>
                </h3>
                <p>{selectedProject.description}</p>

                {selectedProject.highlights && selectedProject.highlights.length > 0 && (
                  <div className="proj-modal-subblock">
                    <h4>Key highlights</h4>
                    <ul className="proj-modal-highlights">
                      {selectedProject.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="proj-modal-subblock">
                  <h4>Tools used</h4>
                  <div className="proj-modal-tools">
                    {selectedProject.tools.map((tool) => (
                      <span key={tool}>{tool}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>
        </div>
      )}
      {selectedCertificate && (
        <div
          className="proj-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          onClick={() => setSelectedCertificate(null)}
        >
          <div className="cert-modal" onClick={(e) => e.stopPropagation()}>
            <div className="proj-modal-topbar">
              <span className="proj-modal-topbar-label">
                CERTIFICATE // {selectedCertificate.issuer.toUpperCase()} · {selectedCertificate.year}
              </span>
              <button
                type="button"
                className="proj-modal-close"
                aria-label="Close certificate preview"
                onClick={() => setSelectedCertificate(null)}
              >
                ×
              </button>
            </div>

            <div className="cert-modal-inner">
              <h2 id="cert-modal-title" className="cert-modal-title">
                {selectedCertificate.title}
              </h2>

              <div className="cert-modal-stage">
                {selectedCertificate.image ? (
                  <img
                    src={selectedCertificate.image}
                    alt={selectedCertificate.title}
                    className="cert-modal-img"
                  />
                ) : (
                  <div className="cert-modal-empty">
                    Certificate preview will appear here once an image is added.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
