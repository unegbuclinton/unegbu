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
    label: "Open to select conversations",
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
      label: "Building and shipping across Vula's backend, partner portal, and applicant-facing systems.",
    },
    {
      value: "End-to-End Ownership",
      label: "From understanding requirements and designing APIs to building, deploying, and iterating on production software.",
    },
    {
      value: "Lagos → Global",
      label: "Building fintech, integration, and AI systems for organisations working across emerging markets.",
    },
  ],
  about: {
    lead: "Good software starts by watching how people actually work—then removing the friction without breaking their trust.",
    paragraphs: [
      "I'm Clinton, a Software Engineer and Forward Deployed Engineer in Lagos. Over the last two years at Vula, I've worked across the full surface of an AI-powered fintech platform connecting African SMEs and funders—shipping conflict-safe CRM syncs, signed webhook pipelines, high-density investment workspaces, and multi-stage application engines.",
      "I like problems where business reality and technical constraints collide. Whether it's protecting an analyst's manual CRM notes during automated syncs, modeling peer-to-peer game swaps in a single atomic Postgres function, or wiring LLM tooling with clear guardrails, I care about software that stays reliable after launch day. Off the keyboard, you'll usually find me across a chessboard.",
    ],
  },
  contact: {
    eyebrow: "Contact",
    heading: "Let's build something that actually works.",
    body: "Open to conversations around software engineering, Forward Deployed Engineering, applied AI systems, and hard technical problems.",
  },
  seo: {
    title: "Clinton Unegbu — Software Engineer & Forward Deployed Engineer",
    description:
      "I turn complex problems into working software. Portfolio of Clinton Unegbu — Software Engineer, Forward Deployed Engineer, and AI Systems Builder in Lagos, Nigeria.",
    siteUrl: "https://clintonunegbu.dev",
  },
} as const;
