import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  PORTFOLIO_DATA,
  type AboutMilestone,
  type CertificateItem,
  type ExperienceCategory,
  type FanFolder,
  type MilestoneAchievement,
  type ProjectCardItem,
  type SkillLogoItem,
  type SocialItem,
} from '../data/portfolio';
import { supabase } from '../lib/supabase';

const ADMIN_EMAIL = 'edomaycos@gmail.com';
const YEAR_ORDER = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export interface MilestoneRecord extends MilestoneAchievement {
  id: string;
  year: string;
}

export interface PortfolioStateValue {
  profile: typeof PORTFOLIO_DATA.profile;
  socials: SocialItem[];
  folderFan: FanFolder[];
  skillLogos: SkillLogoItem[];
  aboutTimeline: AboutMilestone[];
  projects: ProjectCardItem[];
  certificates: CertificateItem[];
  projectCategories: typeof PORTFOLIO_DATA.projectCategories;
  experienceCategories: typeof PORTFOLIO_DATA.experienceCategories;
  isAdmin: boolean;
  userEmail: string | null;
  hasSeeded: boolean;
  showLoginModal: boolean;
  setShowLoginModal: (open: boolean) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  seedInitialData: () => Promise<void>;
  saveProfile: (nextProfile: typeof PORTFOLIO_DATA.profile) => Promise<void>;
  upsertProject: (project: ProjectCardItem) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  reorderProjects: (draggedId: string, targetId: string) => Promise<void>;
  upsertMilestone: (
    year: string,
    achievement: MilestoneAchievement,
    previousText?: string
  ) => Promise<void>;
  deleteMilestone: (year: string, text: string) => Promise<void>;
  upsertCertificate: (cert: CertificateItem) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;
}

const PortfolioContext = createContext<PortfolioStateValue | null>(null);

function groupMilestones(rows: MilestoneRecord[]): AboutMilestone[] {
  const byYear = new Map<string, MilestoneAchievement[]>();
  for (const row of rows) {
    const list = byYear.get(row.year) ?? [];
    list.push({
      text: row.text,
      image: row.image,
      category: row.category as Exclude<ExperienceCategory, 'All'>,
    });
    byYear.set(row.year, list);
  }
  const years = Array.from(byYear.keys()).sort((a, b) => {
    const ia = YEAR_ORDER.indexOf(a);
    const ib = YEAR_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  return years.map((year) => ({
    year,
    achievements: byYear.get(year) ?? [],
  }));
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(PORTFOLIO_DATA.profile);
  const [socials, setSocials] = useState<SocialItem[]>(PORTFOLIO_DATA.socials);
  const [folderFan, setFolderFan] = useState<FanFolder[]>(PORTFOLIO_DATA.folderFan);
  const [skillLogos, setSkillLogos] = useState<SkillLogoItem[]>(PORTFOLIO_DATA.skillLogos);
  const [aboutTimeline, setAboutTimeline] = useState<AboutMilestone[]>(PORTFOLIO_DATA.aboutTimeline);
  const [projects, setProjects] = useState<ProjectCardItem[]>(PORTFOLIO_DATA.projects);
  const [certificates, setCertificates] = useState<CertificateItem[]>(PORTFOLIO_DATA.certificates);

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [hasSeeded, setHasSeeded] = useState<boolean>(true);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(() => {
    return window.location.hash === '#admin';
  });

  const isAdmin = userEmail?.toLowerCase() === ADMIN_EMAIL;

  // Ctrl+Shift+E shortcut for Admin Login
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setShowLoginModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auth session listener
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // Load live data from Supabase
  const loadFromSupabase = useCallback(async () => {
    if (!supabase) return;

    const [stateRes, projRes, mileRes, certRes] = await Promise.all([
      supabase.from('portfolio_state').select('*').eq('id', 'main').maybeSingle(),
      supabase.from('projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('milestones').select('*').order('sort_order', { ascending: true }),
      supabase.from('certificates').select('*').order('sort_order', { ascending: true }),
    ]);

    if (stateRes.data) {
      setHasSeeded(true);
      if (stateRes.data.profile) setProfile(stateRes.data.profile);
      if (stateRes.data.socials) setSocials(stateRes.data.socials);
      if (stateRes.data.folder_fan) setFolderFan(stateRes.data.folder_fan);
      if (stateRes.data.skill_logos) setSkillLogos(stateRes.data.skill_logos);
    } else if (!stateRes.error) {
      setHasSeeded(false);
    }

    if (projRes.data && projRes.data.length > 0) {
      setProjects(
        projRes.data.map((r) => ({
          id: r.id,
          title: r.title,
          subtitle: r.subtitle ?? '',
          category: r.category,
          year: r.year,
          tools: r.tools ?? [],
          description: r.description ?? '',
          highlights: r.highlights ?? [],
          image: r.image ?? undefined,
          screenshots: r.screenshots ?? [],
          liveUrl: r.live_url ?? undefined,
          githubUrl: r.github_url ?? undefined,
        }))
      );
    }

    if (mileRes.data && mileRes.data.length > 0) {
      setAboutTimeline(groupMilestones(mileRes.data as MilestoneRecord[]));
    }

    if (certRes.data && certRes.data.length > 0) {
      setCertificates(
        certRes.data.map((r) => ({
          id: r.id,
          title: r.title,
          issuer: r.issuer,
          year: r.year,
          image: r.image ?? undefined,
        }))
      );
    }
  }, []);

  useEffect(() => {
    loadFromSupabase();
  }, [loadFromSupabase]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase client is not configured.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    setShowLoginModal(false);
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  const seedInitialData = useCallback(async () => {
    if (!supabase) throw new Error('Supabase client is not configured.');

    const { error: stateErr } = await supabase.from('portfolio_state').upsert({
      id: 'main',
      profile,
      socials,
      folder_fan: folderFan,
      skill_logos: skillLogos,
    });
    if (stateErr) throw new Error(stateErr.message);

    if (projects.length > 0) {
      const { error } = await supabase.from('projects').upsert(
        projects.map((p, idx) => ({
          id: p.id,
          title: p.title,
          subtitle: p.subtitle,
          category: p.category,
          year: p.year,
          tools: p.tools,
          description: p.description,
          highlights: p.highlights ?? [],
          image: p.image ?? null,
          screenshots: p.screenshots ?? [],
          live_url: p.liveUrl ?? null,
          github_url: p.githubUrl ?? null,
          sort_order: idx,
        }))
      );
      if (error) throw new Error(error.message);
    }

    let mIdx = 0;
    const flatMilestones = aboutTimeline.flatMap((m) =>
      m.achievements.map((a) => ({
        id: `${m.year.toLowerCase().replace(/\s+/g, '-')}-${mIdx}`,
        year: m.year,
        category: a.category,
        text: a.text,
        image: a.image ?? null,
        sort_order: mIdx++,
      }))
    );
    if (flatMilestones.length > 0) {
      const { error } = await supabase.from('milestones').upsert(flatMilestones);
      if (error) throw new Error(error.message);
    }

    if (certificates.length > 0) {
      const { error } = await supabase.from('certificates').upsert(
        certificates.map((c, idx) => ({
          id: c.id,
          title: c.title,
          issuer: c.issuer,
          year: c.year,
          image: c.image ?? null,
          sort_order: idx,
        }))
      );
      if (error) throw new Error(error.message);
    }

    setHasSeeded(true);
    await loadFromSupabase();
  }, [aboutTimeline, certificates, folderFan, loadFromSupabase, profile, projects, skillLogos, socials]);

  const saveProfile = useCallback(
    async (nextProfile: typeof PORTFOLIO_DATA.profile) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await supabase.from('portfolio_state').upsert({
        id: 'main',
        profile: nextProfile,
        socials,
        folder_fan: folderFan,
        skill_logos: skillLogos,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
      setProfile(nextProfile);
      setHasSeeded(true);
    },
    [folderFan, skillLogos, socials]
  );

  const persistProjectOrder = useCallback(async (ordered: ProjectCardItem[]) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const rows = ordered.map((item, idx) => ({
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      category: item.category,
      year: item.year,
      tools: item.tools,
      description: item.description,
      highlights: item.highlights ?? [],
      image: item.image ?? null,
      screenshots: item.screenshots ?? [],
      live_url: item.liveUrl ?? null,
      github_url: item.githubUrl ?? null,
      sort_order: idx,
    }));
    const { error } = await supabase.from('projects').upsert(rows);
    if (error) throw new Error(error.message);
  }, []);

  const upsertProject = useCallback(
    async (project: ProjectCardItem) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const existingIdx = projects.findIndex((p) => p.id === project.id);
      const isNew = existingIdx < 0;
      const sortOrder = isNew ? 0 : existingIdx;

      const { error } = await supabase.from('projects').upsert({
        id: project.id,
        title: project.title,
        subtitle: project.subtitle,
        category: project.category,
        year: project.year,
        tools: project.tools,
        description: project.description,
        highlights: project.highlights ?? [],
        image: project.image ?? null,
        screenshots: project.screenshots ?? [],
        live_url: project.liveUrl ?? null,
        github_url: project.githubUrl ?? null,
        sort_order: sortOrder,
      });
      if (error) throw new Error(error.message);

      const nextProjects = isNew
        ? [project, ...projects]
        : projects.map((p) => (p.id === project.id ? project : p));

      setProjects(nextProjects);

      if (isNew && projects.length > 0) {
        await persistProjectOrder(nextProjects);
      }
    },
    [persistProjectOrder, projects]
  );

  const deleteProject = useCallback(async (id: string) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw new Error(error.message);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const reorderProjects = useCallback(
    async (draggedId: string, targetId: string) => {
      if (draggedId === targetId) return;
      const fromIdx = projects.findIndex((p) => p.id === draggedId);
      const toIdx = projects.findIndex((p) => p.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return;

      const previous = projects;
      const next = [...projects];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);

      setProjects(next);
      try {
        await persistProjectOrder(next);
      } catch (err) {
        setProjects(previous);
        throw err;
      }
    },
    [persistProjectOrder, projects]
  );

  const upsertMilestone = useCallback(
    async (year: string, achievement: MilestoneAchievement, previousText?: string) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const nextTimeline = aboutTimeline.map((m) => ({
        ...m,
        achievements: [...m.achievements],
      }));

      // Remove previous if editing/moving year
      if (previousText) {
        for (const m of nextTimeline) {
          m.achievements = m.achievements.filter((a) => a.text !== previousText);
        }
        await supabase.from('milestones').delete().eq('text', previousText);
      }

      const targetYear = nextTimeline.find((m) => m.year === year);
      if (targetYear) {
        targetYear.achievements.push(achievement);
      } else {
        nextTimeline.push({ year, achievements: [achievement] });
      }

      const id = `m-${Date.now()}`;
      const totalCount = nextTimeline.reduce((acc, m) => acc + m.achievements.length, 0);
      const { error } = await supabase.from('milestones').upsert({
        id,
        year,
        category: achievement.category,
        text: achievement.text,
        image: achievement.image ?? null,
        sort_order: totalCount,
      });
      if (error) throw new Error(error.message);

      setAboutTimeline(nextTimeline.filter((m) => m.achievements.length > 0));
    },
    [aboutTimeline]
  );

  const deleteMilestone = useCallback(async (year: string, text: string) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase
      .from('milestones')
      .delete()
      .eq('year', year)
      .eq('text', text);
    if (error) throw new Error(error.message);

    setAboutTimeline((prev) =>
      prev
        .map((m) =>
          m.year === year
            ? { ...m, achievements: m.achievements.filter((a) => a.text !== text) }
            : m
        )
        .filter((m) => m.achievements.length > 0)
    );
  }, []);

  const upsertCertificate = useCallback(
    async (cert: CertificateItem) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const existingIdx = certificates.findIndex((c) => c.id === cert.id);
      const sortOrder = existingIdx >= 0 ? existingIdx : certificates.length;

      const { error } = await supabase.from('certificates').upsert({
        id: cert.id,
        title: cert.title,
        issuer: cert.issuer,
        year: cert.year,
        image: cert.image ?? null,
        sort_order: sortOrder,
      });
      if (error) throw new Error(error.message);

      setCertificates((prev) =>
        existingIdx >= 0
          ? prev.map((c) => (c.id === cert.id ? cert : c))
          : [...prev, cert]
      );
    },
    [certificates]
  );

  const deleteCertificate = useCallback(async (id: string) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('certificates').delete().eq('id', id);
    if (error) throw new Error(error.message);
    setCertificates((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        profile,
        socials,
        folderFan,
        skillLogos,
        aboutTimeline,
        projects,
        certificates,
        projectCategories: PORTFOLIO_DATA.projectCategories,
        experienceCategories: PORTFOLIO_DATA.experienceCategories,
        isAdmin,
        userEmail,
        hasSeeded,
        showLoginModal,
        setShowLoginModal,
        signIn,
        signOut,
        seedInitialData,
        saveProfile,
        upsertProject,
        deleteProject,
        reorderProjects,
        upsertMilestone,
        deleteMilestone,
        upsertCertificate,
        deleteCertificate,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
