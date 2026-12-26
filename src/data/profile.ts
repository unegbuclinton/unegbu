export interface AvailabilityConfig {
  active: boolean;
  label: string;
  detail: string;
}

export interface SocialLink {
  id: "github" | "linkedin" | "email";
  label: string;
  handle: string;
  href: string;
  external: boolean;
}

export const profile = {
  name: "Clinton Unegbu",
  monogram: "CU",
  shortName: "Clinton",
  roleLine: "Software Engineer · Forward Deployed Engineer · AI Systems",
  headline: {
    lead: "I turn complex problems",
    emphasis: "into working software",
  },
  subheadline:
    "I build backend systems, product interfaces, and applied AI workflows around real business problems. I work closely with teams to understand their operations, translate their needs into software, and make sure what we build works in practice.",
  location: {
    city: "Lagos",
    country: "Nigeria",
    timezone: "Africa/Lagos",
    timezoneLabel: "WAT · UTC+1",
    coordinates: "6.5244° N, 3.3792° E",
  },
  availability: {
    active: true,
    label: "Building something interesting? Let's talk.",
    detail: "Senior Engineering · Forward Deployed · Applied AI",
  } satisfies AvailabilityConfig,
  email: "unegbuclinton5@gmail.com",
  socials: [
    {
      id: "github",
      label: "GitHub",
      handle: "github.com/unegbuclinton",
      href: "https://github.com/unegbuclinton",
      external: true,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "linkedin.com/in/clinton-unegbu",
      href: "https://linkedin.com/in/clinton-unegbu",
      external: true,
    },
    {
      id: "email",
      label: "Email",
      handle: "unegbuclinton5@gmail.com",
      href: "mailto:unegbuclinton5@gmail.com",
      external: false,
    },
  ] satisfies SocialLink[],
  highlights: [
    {
      value: "Production Engineering",
      label: "Building and running production backends, partner portals, and products customers use every day.",
    },
    {
      value: "Full Ownership",
      label: "From understanding requirements and designing APIs to building, deploying, and iterating on production software.",
    },
    {
      value: "Lagos → Global",
      label: "Building fintech, integration, and AI systems for organisations working across emerging markets.",
    },
  ],
  about: {
    lead: "Good software starts by watching how people actually work, then removing the friction without breaking their trust.",
    paragraphs: [
      "I'm Clinton, a Software Engineer and Forward Deployed Engineer based in Lagos. I turn complex operational problems into reliable software and own the work end to end, from understanding the workflow to shipping the backend, interface, integrations, and AI features that solve it.",
      "I start with how people actually work, protect the data they depend on, and build systems that hold up after launch, with clear failure modes and firm guardrails around automation.",
      "My core stack is TypeScript and Postgres: APIs and data models, system integrations, product interfaces built around complex decisions, and LLM tooling. Off the keyboard, I'm usually at a chessboard.",
    ],
  },
  contact: {
    eyebrow: "Contact",
    heading: "Let's build something that actually works.",
    body: "Open to conversations around software engineering, Forward Deployed Engineering, applied AI systems, and hard technical problems.",
  },
  seo: {
    title: "Clinton Unegbu | Software Engineer & Forward Deployed Engineer",
    description:
      "I turn complex problems into working software. Portfolio of Clinton Unegbu, Software Engineer, Forward Deployed Engineer, and AI Systems Builder in Lagos, Nigeria.",
    siteUrl: "https://clintonunegbu.dev",
  },
} as const;
