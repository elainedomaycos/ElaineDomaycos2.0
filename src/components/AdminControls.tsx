import { useState, type FormEvent } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import type {
  CertificateItem,
  ExperienceCategory,
  MilestoneAchievement,
  ProjectCardItem,
  ProjectCategory,
} from '../data/portfolio';
import { uploadPortfolioMedia } from '../lib/supabase';
import './AdminControls.css';

export type AdminEditorTarget =
  | { kind: 'profile' }
  | { kind: 'project'; item?: ProjectCardItem }
  | { kind: 'milestone'; year?: string; item?: MilestoneAchievement }
  | { kind: 'certificate'; item?: CertificateItem }
  | null;

interface AdminControlsProps {
  editorTarget: AdminEditorTarget;
  onOpenEditor: (target: AdminEditorTarget) => void;
}

export function AdminControls({ editorTarget, onOpenEditor }: AdminControlsProps) {
  const {
    isAdmin,
    hasSeeded,
    showLoginModal,
    setShowLoginModal,
    signIn,
    signOut,
    seedInitialData,
    profile,
    saveProfile,
    upsertProject,
    upsertMilestone,
    upsertCertificate,
    projectCategories,
    experienceCategories,
  } = usePortfolio();

  const [loginEmail, setLoginEmail] = useState(profile.email);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setBusy(true);
    try {
      await signIn(loginEmail, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSeed = async () => {
    setBusy(true);
    try {
      await seedInitialData();
      alert('Initial portfolio data saved to Supabase!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to seed data');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {isAdmin && (
        <div className="admin-bar" role="region" aria-label="Admin controls">
          <span className="admin-badge">ADMIN MODE</span>
          <button
            type="button"
            className="admin-bar-btn"
            onClick={() => onOpenEditor({ kind: 'profile' })}
          >
            Edit Profile / CV
          </button>
          {!hasSeeded && (
            <button
              type="button"
              className="admin-bar-btn seed"
              disabled={busy}
              onClick={handleSeed}
            >
              {busy ? 'Seeding...' : 'Seed Data to DB'}
            </button>
          )}
          <button type="button" className="admin-bar-btn logout" onClick={signOut}>
            Sign Out
          </button>
        </div>
      )}

      {showLoginModal && !isAdmin && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Admin login"
          onClick={() => setShowLoginModal(false)}
        >
          <form
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleLogin}
          >
            <div className="admin-modal-head">
              <h2>ADMIN LOGIN</h2>
              <button
                type="button"
                className="proj-modal-close"
                onClick={() => setShowLoginModal(false)}
              >
                ×
              </button>
            </div>
            <div className="admin-modal-body">
              <label className="admin-field">
                Email
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </label>
              <label className="admin-field">
                Password
                <input
                  type="password"
                  required
                  placeholder="Enter your Supabase password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </label>
              {loginError && <p className="admin-error">{loginError}</p>}
              <div className="admin-modal-foot">
                <button
                  type="button"
                  className="proj-modal-secondary"
                  onClick={() => setShowLoginModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="proj-modal-primary" disabled={busy}>
                  {busy ? 'Signing in...' : 'Sign In'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {isAdmin && editorTarget && (
        <EntityEditorModal
          target={editorTarget}
          onClose={() => onOpenEditor(null)}
          profile={profile}
          projectCategories={projectCategories}
          experienceCategories={experienceCategories}
          onSaveProfile={saveProfile}
          onSaveProject={upsertProject}
          onSaveMilestone={upsertMilestone}
          onSaveCertificate={upsertCertificate}
        />
      )}
    </>
  );
}

interface EntityEditorModalProps {
  target: NonNullable<AdminEditorTarget>;
  onClose: () => void;
  profile: ReturnType<typeof usePortfolio>['profile'];
  projectCategories: ProjectCategory[];
  experienceCategories: ExperienceCategory[];
  onSaveProfile: (p: ReturnType<typeof usePortfolio>['profile']) => Promise<void>;
  onSaveProject: (p: ProjectCardItem) => Promise<void>;
  onSaveMilestone: (
    year: string,
    a: MilestoneAchievement,
    prevText?: string
  ) => Promise<void>;
  onSaveCertificate: (c: CertificateItem) => Promise<void>;
}

function EntityEditorModal({
  target,
  onClose,
  profile,
  projectCategories,
  experienceCategories,
  onSaveProfile,
  onSaveProject,
  onSaveMilestone,
  onSaveCertificate,
}: EntityEditorModalProps) {
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Profile state
  const [greeting, setGreeting] = useState(profile.greeting);
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [aboutBio, setAboutBio] = useState(profile.aboutBio);
  const [portraitImage, setPortraitImage] = useState(profile.portraitImage);
  const [cvUrl, setCvUrl] = useState(profile.cvUrl);

  // Project state
  const projInit = target.kind === 'project' ? target.item : undefined;
  const [pTitle, setPTitle] = useState(projInit?.title ?? '');
  const [pSub, setPSub] = useState(projInit?.subtitle ?? '');
  const [pCat, setPCat] = useState<Exclude<ProjectCategory, 'All'>>(
    projInit?.category ?? 'UI/UX'
  );
  const [pYear, setPYear] = useState(projInit?.year ?? '2026');
  const [pTools, setPTools] = useState((projInit?.tools ?? []).join(', '));
  const [pDesc, setPDesc] = useState(projInit?.description ?? '');
  const [pHighlights, setPHighlights] = useState(
    (projInit?.highlights ?? []).join('\n')
  );
  const [pImage, setPImage] = useState(projInit?.image ?? '');
  const [pShots, setPShots] = useState<string[]>(projInit?.screenshots ?? []);
  const [pLive, setPLive] = useState(projInit?.liveUrl ?? '');
  const [pGit, setPGit] = useState(projInit?.githubUrl ?? '');

  // Milestone state
  const mileInit = target.kind === 'milestone' ? target.item : undefined;
  const [mYear, setMYear] = useState(
    target.kind === 'milestone' ? target.year ?? '4th Year' : '4th Year'
  );
  const [mCat, setMCat] = useState<Exclude<ExperienceCategory, 'All'>>(
    mileInit?.category ?? 'Hackathons & Pitching'
  );
  const [mText, setMText] = useState(mileInit?.text ?? '');
  const [mImage, setMImage] = useState(mileInit?.image ?? '');

  // Certificate state
  const certInit = target.kind === 'certificate' ? target.item : undefined;
  const [cTitle, setCTitle] = useState(certInit?.title ?? '');
  const [cIssuer, setCIssuer] = useState(certInit?.issuer ?? '');
  const [cYear, setCYear] = useState(certInit?.year ?? '2026');
  const [cImage, setCImage] = useState(certInit?.image ?? '');

  const handleUpload = async (
    file: File | undefined,
    folder: 'profile' | 'projects' | 'milestones' | 'certificates',
    onUrl: (url: string) => void
  ) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadPortfolioMedia(file, folder);
      onUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (target.kind === 'profile') {
        await onSaveProfile({
          ...profile,
          greeting,
          name,
          role,
          aboutBio,
          portraitImage,
          cvUrl,
        });
      } else if (target.kind === 'project') {
        await onSaveProject({
          id: projInit?.id ?? `proj-${Date.now()}`,
          title: pTitle,
          subtitle: pSub,
          category: pCat,
          year: pYear,
          tools: pTools
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          description: pDesc,
          highlights: pHighlights
            .split('\n')
            .map((h) => h.trim())
            .filter(Boolean),
          image: pImage || undefined,
          screenshots: pShots.filter(Boolean),
          liveUrl: pLive || undefined,
          githubUrl: pGit || undefined,
        });
      } else if (target.kind === 'milestone') {
        await onSaveMilestone(
          mYear,
          { text: mText, category: mCat, image: mImage || undefined },
          mileInit?.text
        );
      } else if (target.kind === 'certificate') {
        await onSaveCertificate({
          id: certInit?.id ?? `cert-${Date.now()}`,
          title: cTitle,
          issuer: cIssuer,
          year: cYear,
          image: cImage || undefined,
        });
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <form className="admin-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="admin-modal-head">
          <h2>
            {target.kind === 'profile' && 'EDIT PROFILE & CV'}
            {target.kind === 'project' && (projInit ? 'EDIT PROJECT' : 'ADD PROJECT')}
            {target.kind === 'milestone' && (mileInit ? 'EDIT MILESTONE' : 'ADD MILESTONE')}
            {target.kind === 'certificate' && (certInit ? 'EDIT CERTIFICATE' : 'ADD CERTIFICATE')}
          </h2>
          <button type="button" className="proj-modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="admin-modal-body">
          <p className="admin-form-legend">
            Fields marked <span className="admin-req">*</span> are required.
          </p>

          {target.kind === 'profile' && (
            <>
              <label className="admin-field">
                <span className="admin-label-row">
                  Greeting <span className="admin-opt">(Optional)</span>
                </span>
                <input value={greeting} onChange={(e) => setGreeting(e.target.value)} />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Name <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <input value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Role <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <input value={role} onChange={(e) => setRole(e.target.value)} required />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  About Bio <span className="admin-opt">(Optional)</span>
                </span>
                <textarea rows={4} value={aboutBio} onChange={(e) => setAboutBio(e.target.value)} />
              </label>
              <div className="admin-field">
                <span className="admin-label-row">
                  ID Card Portrait Photo <span className="admin-opt">(Optional)</span>
                </span>
                <div className="admin-upload-row">
                  <label className="admin-upload-label">
                    {uploading ? 'Uploading...' : 'Upload Portrait'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'profile', setPortraitImage)}
                    />
                  </label>
                  <input value={portraitImage} onChange={(e) => setPortraitImage(e.target.value)} />
                </div>
              </div>
              <div className="admin-field">
                <span className="admin-label-row">
                  CV PDF <span className="admin-opt">(Optional)</span>
                </span>
                <div className="admin-upload-row">
                  <label className="admin-upload-label">
                    {uploading ? 'Uploading...' : 'Upload CV PDF'}
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'profile', setCvUrl)}
                    />
                  </label>
                  <input value={cvUrl} onChange={(e) => setCvUrl(e.target.value)} />
                </div>
              </div>
            </>
          )}

          {target.kind === 'project' && (
            <>
              <label className="admin-field">
                <span className="admin-label-row">
                  Title <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <input value={pTitle} onChange={(e) => setPTitle(e.target.value)} required />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Subtitle <span className="admin-opt">(Optional)</span>
                </span>
                <input value={pSub} onChange={(e) => setPSub(e.target.value)} />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Category <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <select
                  value={pCat}
                  onChange={(e) => setPCat(e.target.value as Exclude<ProjectCategory, 'All'>)}
                >
                  {projectCategories
                    .filter((c): c is Exclude<ProjectCategory, 'All'> => c !== 'All')
                    .map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                </select>
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Year <span className="admin-opt">(Optional)</span>
                </span>
                <input value={pYear} onChange={(e) => setPYear(e.target.value)} placeholder="2026" />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Tools (comma-separated) <span className="admin-opt">(Optional)</span>
                </span>
                <input value={pTools} onChange={(e) => setPTools(e.target.value)} placeholder="Figma, React, TypeScript" />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Description <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <textarea rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} required />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Key Highlights (one per line) <span className="admin-opt">(Optional)</span>
                </span>
                <textarea rows={3} value={pHighlights} onChange={(e) => setPHighlights(e.target.value)} />
              </label>
              <div className="admin-field">
                <span className="admin-label-row">
                  Cover Image <span className="admin-opt">(Optional)</span>
                </span>
                <div className="admin-upload-row">
                  <label className="admin-upload-label">
                    {uploading ? 'Uploading...' : 'Upload Cover'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'projects', setPImage)}
                    />
                  </label>
                  <input value={pImage} onChange={(e) => setPImage(e.target.value)} placeholder="Image URL" />
                </div>
              </div>
              <div className="admin-field">
                <span className="admin-label-row">
                  Modal Screenshots ({pShots.length}) <span className="admin-opt">(Optional)</span>
                </span>
                <div className="admin-upload-row">
                  <label className="admin-upload-label">
                    {uploading ? 'Uploading...' : '+ Add Screenshot'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleUpload(e.target.files?.[0], 'projects', (url) =>
                          setPShots((prev) => [...prev, url])
                        )
                      }
                    />
                  </label>
                  {pShots.length > 0 && (
                    <button
                      type="button"
                      className="admin-mini-btn danger"
                      onClick={() => setPShots([])}
                    >
                      Clear screenshots
                    </button>
                  )}
                </div>
              </div>
              <label className="admin-field">
                <span className="admin-label-row">
                  Live URL <span className="admin-opt">(Optional)</span>
                </span>
                <input value={pLive} onChange={(e) => setPLive(e.target.value)} placeholder="https://..." />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  GitHub URL <span className="admin-opt">(Optional)</span>
                </span>
                <input value={pGit} onChange={(e) => setPGit(e.target.value)} placeholder="https://github.com/..." />
              </label>
            </>
          )}

          {target.kind === 'milestone' && (
            <>
              <label className="admin-field">
                <span className="admin-label-row">
                  Year <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <select value={mYear} onChange={(e) => setMYear(e.target.value)}>
                  {['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Category <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <select
                  value={mCat}
                  onChange={(e) => setMCat(e.target.value as Exclude<ExperienceCategory, 'All'>)}
                >
                  {experienceCategories
                    .filter((c): c is Exclude<ExperienceCategory, 'All'> => c !== 'All')
                    .map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                </select>
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Achievement Text <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <textarea rows={3} value={mText} onChange={(e) => setMText(e.target.value)} required />
              </label>
              <div className="admin-field">
                <span className="admin-label-row">
                  Photo <span className="admin-opt">(Optional)</span>
                </span>
                <div className="admin-upload-row">
                  <label className="admin-upload-label">
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'milestones', setMImage)}
                    />
                  </label>
                  <input value={mImage} onChange={(e) => setMImage(e.target.value)} placeholder="Image URL" />
                </div>
              </div>
            </>
          )}

          {target.kind === 'certificate' && (
            <>
              <label className="admin-field">
                <span className="admin-label-row">
                  Certificate Title <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <input value={cTitle} onChange={(e) => setCTitle(e.target.value)} required />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Issuer <span className="admin-req" aria-hidden="true">*</span>
                </span>
                <input value={cIssuer} onChange={(e) => setCIssuer(e.target.value)} required />
              </label>
              <label className="admin-field">
                <span className="admin-label-row">
                  Year <span className="admin-opt">(Optional)</span>
                </span>
                <input value={cYear} onChange={(e) => setCYear(e.target.value)} placeholder="2026" />
              </label>
              <div className="admin-field">
                <span className="admin-label-row">
                  Certificate Image (Portrait or Landscape) <span className="admin-opt">(Optional)</span>
                </span>
                <div className="admin-upload-row">
                  <label className="admin-upload-label">
                    {uploading ? 'Uploading...' : 'Upload Certificate'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'certificates', setCImage)}
                    />
                  </label>
                  <input value={cImage} onChange={(e) => setCImage(e.target.value)} placeholder="Image URL" />
                </div>
              </div>
            </>
          )}

          {error && <p className="admin-error">{error}</p>}

          <div className="admin-modal-foot">
            <button type="button" className="proj-modal-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="proj-modal-primary" disabled={saving || uploading}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
