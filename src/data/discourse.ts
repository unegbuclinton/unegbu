export type DiscourseCategory = "Engineering" | "FDE" | "AI Systems" | "Product";

export interface DiscourseEntry {
  slug: string;
  index: string;
  title: string;
  category: DiscourseCategory;
  date: string;
  readTime: string;
  excerpt: string;
  /** Full paragraphs rendered in the interactive Discourse Reading Sheet */
  body: string[];
  /** Optional external link (e.g. GitHub repo, X thread, or Substack) */
  externalLink?: {
    label: string;
    href: string;
  };
}

/**
 * Add new essays, notes, or conversations directly to this array.
 * Each entry automatically appears in the Discourse section and opens
 * in the interactive Reading Sheet—no new page routes required.
 */
export const discourseEntries: DiscourseEntry[] = [
  {
    slug: "diff-only-syncing-and-human-trust",
    index: "D—01",
    title: "Why syncing only the diffs matters more than \"real time\"",
    category: "Engineering",
    date: "Nov 2026",
    readTime: "3 min",
    excerpt:
      "Nothing destroys trust in an integration faster than silently overwriting an analyst's manual CRM note. Notes on field ownership and syncing that survives conflicts.",
    body: [
      "When teams ask for a two way CRM sync, they usually say they want it \"real time.\" What they actually need, and only discover the first time an integration goes wrong, is a sync that respects human edits.",
      "While engineering bi-directional CRM synchronization at Vula, the most important rule wasn't speed. It was field-level ownership: push only the exact fields Vula changed, and never overwrite an analyst's manual notes in their external CRM.",
      "Overwriting the full record are tempting because they take half an hour to ship. They also silently erase context a deal lead wrote five minutes before an investment committee call. Once that happens twice, operators stop trusting the platform and go back to copy-pasting.",
      "Designing around explicit diffs, signed webhook verification, and delivery ID deduplication takes more discipline up front, but it's the difference between an integration demo and infrastructure people actually rely on.",
    ],
  },
  {
    slug: "fde-is-not-ticket-taking",
    index: "D—02",
    title: "Forward Deployed Engineering starts before the ticket exists",
    category: "FDE",
    date: "Oct 2026",
    readTime: "4 min",
    excerpt:
      "Why watching how an investment team actually runs a meeting reveals better architecture than a two page feature request ever will.",
    body: [
      "A common misconception is that Forward Deployed Engineering is just full stack engineering with more client calls. In practice, the entire leverage comes from closing the distance between operational reality and technical design.",
      "When a stakeholder asks for a new button or export, the real story is usually hiding two steps upstream: a table that forces them to open three tabs to check an organisation's deal history, or a meeting panel that resets its state on refresh.",
      "My habit in discovery is simple: sit with the team, watch the workaround they already invented, and ask what breaks if we automate it. Nine times out of ten, the cleanest engineering answer isn't a hack built for one partner; it's a configurable platform primitive that makes the product sharper for everyone.",
    ],
  },
  {
    slug: "state-machines-in-postgres-first",
    index: "D—03",
    title: "Put your state machine in Postgres first",
    category: "Product",
    date: "Dec 2026",
    readTime: "3 min",
    excerpt:
      "Building SwapShelf reinforced a simple rule: when multiple parties have to confirm an exchange, enforce every legal transition inside one atomic SQL function.",
    body: [
      "While building SwapShelf, an open mobile web app for console gamers to swap, lend, and sell physical discs directly with one another, I wanted the v1 architecture to stay ruthlessly lean: Next.js, Supabase, and zero custom backend services.",
      "The temptation in a Supabase app with heavy client logic is to scatter status checks across React handlers. The risk is obvious: a race condition or forged request flips disc ownership before both parties confirm receipt.",
      "Instead, every swap, sale, and loan transition (with deposits tracked) goes through a single Postgres function, trade_action(), guarded by Row-Level Security. One function checks who is allowed to act, validates the current state, and commits ownership atomically, and the entire rule set runs in milliseconds inside SQL tests verified by rollback.",
    ],
  },
  {
    slug: "keep-ai-experiments-honest",
    index: "D—04",
    title: "Why I isolate AI experiments from production apps",
    category: "AI Systems",
    date: "Sep 2026",
    readTime: "3 min",
    excerpt:
      "LLMs make impressive prototypes easy and dependable systems hard. Why I separate exploratory AI sandboxes and inspect raw chunks before shipping.",
    body: [
      "It has never been easier to wire an LLM call into a product and get a dazzling demo in twenty minutes. It is still very hard to make that workflow predictable, debuggable, and worth keeping six months later.",
      "That's why I maintain a strictly isolated AI Lab workspace with explicit graduation criteria: every experiment starts with a clear hypothesis and stays out of production codebases until accuracy, latency, failure modes, and cost are repeatable.",
      "Even in smaller open source explorations like Doc-Gen, the first debugging feature I built wasn't a clever prompt; it was a plain GET /chunks endpoint. Most RAG failures begin at chunk boundaries, not inside the model. Making systems inspectable beats hoping prompts behave.",
    ],
    externalLink: {
      label: "Inspect Doc-Gen on GitHub",
      href: "https://github.com/unegbuclinton/document-gen",
    },
  },
];
