import type { SkillLogoId } from '../components/SkillLogo';

export interface SkillLogoItem {
  id: SkillLogoId;
  name: string;
}

export interface SocialItem {
  label: string;
  url: string;
  platform: 'linkedin' | 'github' | 'facebook' | 'email';
}

export interface FolderPic {
  name: string;
  image?: string;
}

export interface FanFolder {
  year: string;
  backColor: string;
  frontColor: string;
  textColor: string;
  pics: FolderPic[];
}

export type ProjectCategory =
  | 'All'
  | 'UI/UX'
  | 'Web Design'
  | 'Web Development'
  | 'App Development'
  | 'Desktop Application'
  | 'Mobile Application'
  | 'Analytics';

export interface ProjectCardItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  tools: string[];
  description: string;
  highlights?: string[];
  image?: string;
  screenshots?: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export interface ExperienceEntry {
  title: string;
  meta: string;
  description: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  image?: string;
}

export type ExperienceCategory =
  | 'All'
  | 'Hackathons & Pitching'
  | 'Student Leadership'
  | 'Community & Events';

export interface MilestoneAchievement {
  text: string;
  image?: string;
  category: Exclude<ExperienceCategory, 'All'>;
}

export interface AboutMilestone {
  year: string;
  achievements: MilestoneAchievement[];
}

export const PORTFOLIO_DATA = {
  profile: {
    brand: 'PORTFOLIO®',
    greeting: "Mabuhay! I’m",
    tag: 'Your next designer',
    name: 'Elaine Domaycos',
    role: 'UI/UX Designer & Project Manager',
    email: 'edomaycos@gmail.com',
    formEndpoint: 'https://formsubmit.co/ajax/edomaycos@gmail.com',
    cvUrl: '/Elaine-Domaycos-CV.pdf',
    portraitImage: '/id%20pic.png',
    aboutBio:
      'I’m Ma. Kassandra Elaine G. Domaycos, a fourth-year BSIT student at Batangas State University TNEU - Mabini Campus, and a consistent Dean’s Lister. I enjoy turning ideas into digital solutions that make everyday tasks easier and solve real problems. Through my experience in UI/UX design, web and system development, and business analytics, I’ve worked on projects that combine creativity and technology. Joining hackathons has also given me the opportunity to work with different teams, think on my feet, and develop solutions to real-world challenges. Beyond my technical work, my experience in student leadership has taught me to take initiative, work with others, and turn ideas into action.',
  },

  experienceCategories: [
    'All',
    'Hackathons & Pitching',
    'Student Leadership',
    'Community & Events',
  ] as ExperienceCategory[],

  aboutTimeline: [
    {
      year: '1st Year',
      achievements: [
        {
          text: 'Champion / 1st Place, SUCCESS Program Startup Pitching Competition at the Technovation Summit, Steer Hub, BatStateU Alangilan.',
          image: '/gallery/SUCCESS.jpeg',
          category: 'Hackathons & Pitching',
        },
        {
          text: 'Student Organization Leadership Award.',
          image: '/gallery/Student Organization Leadership Award.jpg',
          category: 'Student Leadership',
        },
      ],
    },
    {
      year: '2nd Year',
      achievements: [
        {
          text: 'Mabini Campus delegate, Learning Express Program 2025.',
          image: '/gallery/Mabini Campus delegate, Learning Express Program 2025..jfif',
          category: 'Community & Events',
        },
        {
          text: 'TIP 2025 resource speaker.',
          image: '/gallery/TIP 2025.jpg',
          category: 'Community & Events',
        },
        {
          text: 'SSC Mabini Committee Chairperson on Publicity; CICS 2nd Year Representative.',
          image: '/gallery/SSC Mabini Committee Chairperson on Publicity; CICS 2nd Year Representative..jpg',
          category: 'Student Leadership',
        },
        {
          text: 'DevCon 2024 Participant.',
          image: '/gallery/DevCon 2024 Participant..jpg',
          category: 'Community & Events',
        },
        {
          text: 'WOSAS & WOCEE Participant.',
          image: '/gallery/WOSAS & WOCEE Participant..jfif',
          category: 'Community & Events',
        },
      ],
    },
    {
      year: '3rd Year',
      achievements: [
        {
          text: 'President, CICS Mabini Student Council (2025–2026).',
          image: '/gallery/President, CICS Mabini Student Council (2025–2026)..jpg',
          category: 'Student Leadership',
        },
        {
          text: 'SSC Mabini Committee Chairperson on Student Activities.',
          image: '/gallery/SSC Mabini Committee Chairperson on Student Activities..jpg',
          category: 'Student Leadership',
        },
        {
          text: 'Top 5 Finalist, 1st Naga City Mayoral Hackathon.',
          image: '/gallery/Top 5 Finalist, 1st Naga City Mayoral Hackathon..jpeg',
          category: 'Hackathons & Pitching',
        },
        {
          text: 'Philippine Innovation Conference 2025.',
          image: '/gallery/Philippine Innovation Conference 2025..jpg',
          category: 'Community & Events',
        },
      ],
    },
    {
      year: '4th Year',
      achievements: [
        {
          text: 'Top 46, EGov Hackathon 2026.',
          image: '/gallery/Top 46, EGov Hackathon 2026..jpeg',
          category: 'Hackathons & Pitching',
        },
        {
          text: 'Top 20, Cryptita Plays Builder Showcase × WOCEE 2026 and Blockchain 4 Youth Innovation Award.',
          image: '/gallery/Top 20, Cryptita Plays Builder Showcase × WOCEE 2026 and Blockchain 4 Youth Innovation Award..JPEG',
          category: 'Hackathons & Pitching',
        },
        {
          text: 'Participant, GINHAWA Student Well-being Summit 2026.',
          image: '/gallery/Participant, GINHAWA Student Well-being Summit 2026..JPEG',
          category: 'Community & Events',
        },
        {
          text: 'Top 10 Finalist, UP Los Baños AgriHackathon 2026.',
          image: '/gallery/Top 10 Finalist, UP Los Baños AgriHackathon 2026..jpg',
          category: 'Hackathons & Pitching',
        },
        {
          text: 'CICS MSC VPEA; SSC Committee Chairperson on Student Services.',
          image: '/gallery/CICS MSC VPEA; SSC Committee Chairperson on Student Services..jpeg',
          category: 'Student Leadership',
        },
        {
          text: 'DevCon Laguna UI/UX Designer; DevCon Kids Laguna Volunteer; DevCon Laguna Mabini Campus Representative.',
          image: '/gallery/DevCon Laguna UIUX Designer; DevCon Kids Laguna Volunteer; DevCon Laguna Mabini Campus Representative..jpg',
          category: 'Community & Events',
        },
        {
          text: 'Founder Institute Fellow.',
          image: '/gallery/Founder Institute Fellow..jpeg',
          category: 'Community & Events',
        },
      ],
    },
  ] as AboutMilestone[],

  socials: [
    {
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/ma-kassandra-elaine-domaycos/',
      platform: 'linkedin',
    },
    {
      label: 'GitHub',
      url: 'https://github.com/elainedomaycos',
      platform: 'github',
    },
    {
      label: 'Facebook',
      url: 'https://www.facebook.com/elaine.domaycos.1',
      platform: 'facebook',
    },
    {
      label: 'Email',
      url: 'mailto:edomaycos@gmail.com',
      platform: 'email',
    },
  ] as SocialItem[],

  folderFan: [
    {
      year: '2023',
      backColor: '#8B90A0',
      frontColor: '#B9BCC6',
      textColor: '#111218',
      pics: [
        { name: 'Student Organization Leadership Award', image: '/gallery/Student Organization Leadership Award.jpg' },
        { name: 'SUCCESS startup pitch', image: '/gallery/SUCCESS.jpeg' },
        { name: 'Learning Express', image: '/gallery/Mabini Campus delegate, Learning Express Program 2025..jfif' },
      ],
    },
    {
      year: '2025',
      backColor: '#0E1C7A',
      frontColor: '#1B36E3',
      textColor: '#ffffff',
      pics: [
        { name: 'Conference group', image: '/gallery/IMG_6812.jpeg' },
        { name: 'Award recognition', image: '/gallery/IMG_8166.JPEG' },
        { name: 'Top 20 innovation showcase', image: '/gallery/Top 20, Cryptita Plays Builder Showcase × WOCEE 2026 and Blockchain 4 Youth Innovation Award..JPEG' },
      ],
    },
    {
      year: '2024',
      backColor: '#3552F0',
      frontColor: '#5B78FF',
      textColor: '#ffffff',
      pics: [
        { name: 'Student conference', image: '/gallery/_DSC5234.JPEG' },
        { name: 'SUCCESS startup pitch', image: '/gallery/SUCCESS.jpeg' },
        { name: 'DevCon Laguna', image: '/gallery/DevCon Laguna UIUX Designer; DevCon Kids Laguna Volunteer; DevCon Laguna Mabini Campus Representative..jpg' },
      ],
    },
  ] as FanFolder[],

  projectCategories: [
    'All',
    'UI/UX',
    'Web Design',
    'Web Development',
    'App Development',
    'Desktop Application',
    'Mobile Application',
    'Analytics',
  ] as ProjectCategory[],

  projects: [
    {
      id: 'proj-1',
      title: 'Project One',
      subtitle: 'Mobile App Redesign & Prototype',
      category: 'UI/UX',
      year: '2026',
      tools: ['Figma', 'Prototyping', 'User Research'],
      description:
        '[Describe the problem you solved, your design process, and the final impact of this project.]',
      highlights: [
        'Streamlined onboarding and core user flows',
        'Designed reusable component library in Figma',
      ],
      liveUrl: 'https://github.com/elainedomaycos',
      githubUrl: 'https://github.com/elainedomaycos',
    },
    {
      id: 'proj-2',
      title: 'Project Two',
      subtitle: 'Interactive Web Application',
      category: 'Web Development',
      year: '2025',
      tools: ['React', 'TypeScript', 'CSS'],
      description:
        '[Describe the web/app build, key features, and your role in leading or developing it.]',
      highlights: [
        'Responsive interface across desktop and mobile',
        'Clean, accessible component architecture',
      ],
      liveUrl: 'https://github.com/elainedomaycos',
      githubUrl: 'https://github.com/elainedomaycos',
    },
    {
      id: 'proj-3',
      title: 'Project Three',
      subtitle: 'Business Analytics Dashboard',
      category: 'Analytics',
      year: '2025',
      tools: ['Power BI', 'Orange', 'Data Viz'],
      description:
        '[Describe the dataset, insights uncovered, and how your dashboard helped decision-making.]',
      highlights: [
        'Interactive KPI breakdowns and trend views',
        'Actionable visual storytelling for stakeholders',
      ],
      liveUrl: 'https://github.com/elainedomaycos',
    },
  ] as ProjectCardItem[],

  experience: [
    {
      title: 'UI/UX Designer',
      meta: '[Company, years]',
      description: '[What you led or designed]',
    },
    {
      title: 'Project Manager',
      meta: '[Company, years]',
      description: '[What you led or designed]',
    },
  ] as ExperienceEntry[],

  certificates: [
    {
      id: 'cert-1',
      title: '[Certificate Title One]',
      issuer: '[Issuing Organization]',
      year: '2026',
    },
    {
      id: 'cert-2',
      title: '[Certificate Title Two]',
      issuer: '[Issuing Organization]',
      year: '2025',
    },
    {
      id: 'cert-3',
      title: '[Certificate Title Three]',
      issuer: '[Issuing Organization]',
      year: '2025',
    },
  ] as CertificateItem[],

  skillLogos: [
    { id: 'figma', name: 'Figma' },
    { id: 'photoshop', name: 'Photoshop' },
    { id: 'canva', name: 'Canva' },
    { id: 'html', name: 'HTML' },
    { id: 'css', name: 'CSS' },
    { id: 'react', name: 'React' },
    { id: 'javascript', name: 'JavaScript' },
    { id: 'typescript', name: 'TypeScript' },
    { id: 'github', name: 'GitHub' },
    { id: 'flutter', name: 'Flutter' },
    { id: 'java', name: 'Java' },
    { id: 'tailwind', name: 'Tailwind' },
    { id: 'orange', name: 'Orange' },
    { id: 'powerbi', name: 'Power BI' },
  ] as SkillLogoItem[],
};
