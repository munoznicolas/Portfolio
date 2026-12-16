export interface SiteConfig {
  authorName: string;
  username: string;
  roleTitle: string;
  specialization: string;
  location: string;
  siteUrl: string;
  defaultTitle: string;
  defaultDescription: string;
  headline: string;
  bio: string;
  githubUrl: string;
  linkedinUrl: string;
  email: string;
  repoBaseUrl: string;
  wipOverlay: boolean;
}

export const siteConfig: SiteConfig = {
  authorName: "Nicolas Muñoz",
  username: "munoznicolas",
  roleTitle: "Software Developer",
  specialization: "Software Developer | Backend Engineering, .NET, Distributed Systems & Enterprise Integration",
  location: "Buenos Aires, Argentina",
  siteUrl: "https://munoznicolas.github.io/Portfolio",
  defaultTitle: "Nicolas Muñoz | Software Developer - Backend & Systems Integration",
  defaultDescription: "Portfolio of Nicolas Muñoz (munoznicolas), Software Developer specializing in .NET, backend engineering, distributed systems, and enterprise integration.",
  headline: "Building reliable systems and exploring what AI makes possible.",
  bio: "Software Developer based in Buenos Aires specializing in backend engineering, .NET, distributed systems, and enterprise integration. From customer-facing enterprise platforms at Accenture to edge computer vision and real-time multiplayer engines, I ship verifiable, maintainable software.",
  githubUrl: "https://github.com/munoznicolas",
  linkedinUrl: "https://www.linkedin.com/in/nicolasarielmunoz",
  email: "munoz_nicolas@hotmail.com",
  repoBaseUrl: "https://github.com/munoznicolas",
  wipOverlay: true,
};
