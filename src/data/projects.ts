export type FlowNodeKind = "input" | "process" | "decision" | "store" | "output";
export type FlowCol = "left" | "center" | "right";

export interface FlowNode {
  id: string;
  label: string;
  sublabel: string;
  detail: string;
  kind: FlowNodeKind;
  row: number;
  col: FlowCol;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  tone?: "default" | "accent" | "muted";
}

export interface FlowDiagramSpec {
  title: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export interface ProjectDecision {
  decision: string;
  why: string;
}

export interface WorkSubsection {
  id: string;
  label: string;
  badge: string;
  role: string;
  problem: string;
  contributions: string[];
  technologies: string[];
  flow: FlowDiagramSpec;
  decisions: ProjectDecision[];
}

export interface ProjectWorkEnvironment {
  slug: string;
  index: string;
  title: string;
  environment: string;
  category: string;
  status: "Production" | "MVP" | "Open Source";
  timeframe: string;
  role: string;
  impactBadge: string;
  summary: string;
  highlights: string[];
  subsections: WorkSubsection[];
  links: {
    live?: { label: string; href: string };
    repo?: { label: string; href: string };
    note?: string;
  };
}

export const projects: ProjectWorkEnvironment[] = [
  {
    slug: "vula",
    index: "01",
    title: "Vula",
    environment: "AI Fintech · Production",
    category: "Workflows · AI & Agentic Systems · Integrations · Engineering Tooling",
    status: "Production",
    timeframe: "2024 — 2026",
    role: "Software Engineer & Forward Deployed Engineer",
    impactBadge: "Core Platform · AI · FDE",
    summary:
      "Vula is an AI fintech building AI infrastructure to help African financial institutions run better operations while connecting small and medium businesses (SMEs) across Africa with the best funding options, working to close the $400B funding gap in the African market.",
    highlights: [
      "Workflows & Kanban",
      "AI & Agentic Systems",
      "CRM & Meeting Integrations",
      "Quality & Engineering Tooling",
    ],
    subsections: [
      {
        id: "workflows",
        label: "Workflows & Kanban",
        badge: "Investment Operations · Product",
        role: "Forward Deployed & Product Engineer",
        problem:
          "Investment teams managed applications across scattered spreadsheets, fragmented deal views, and inconsistent review habits, slowing down screening and funding decisions.",
        contributions: [
          "Mapped out investment teams' daily processes and turned them into standardized workflows, making applications easier to manage and helping teams make better decisions faster.",
          "Built and maintained the Kanban feature in the system to help users stay organized as they work across different deals and products.",
          "Unified meeting workspaces, deal decision timelines, and inline organisation search so analysts keep full deal context during reviews.",
        ],
        technologies: [
          "React 18",
          "TypeScript",
          "Vite",
          "Tailwind CSS",
          "Radix UI",
          "dnd-kit",
          "Auth0",
        ],
        flow: {
          title: "Investment Workflow & Kanban Decision Flow",
          nodes: [
            {
              id: "intake",
              label: "SME Applications & Deals",
              sublabel: "Multi Product Pipeline",
              detail:
                "Incoming SME funding applications and partner deals enter a standardized operational workflow.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "kanban",
              label: "Kanban & Standardized Stages",
              sublabel: "Across Deals · Across Products",
              detail:
                "Teams organize deals across products and stages using drag and drop Kanban boards and custom rails.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "review",
              label: "Investment Team Review",
              sublabel: "Unified Meeting Workspace",
              detail:
                "Analysts and committees evaluate deal context, history, and open questions in one workspace.",
              kind: "process",
              row: 2,
              col: "center",
            },
            {
              id: "decision",
              label: "Decision Reached?",
              sublabel: "Advance / Decline / Follow Up",
              detail:
                "Standardized decision checkpoints keep every team member aligned on stage transitions.",
              kind: "decision",
              row: 3,
              col: "center",
            },
            {
              id: "advance",
              label: "Stage & Timeline Updated",
              sublabel: "Canonical Deal Status",
              detail:
                "Moves the deal across the Kanban board and records structured decision history automatically.",
              kind: "output",
              row: 4,
              col: "left",
            },
            {
              id: "followup",
              label: "Action Items & Next Steps",
              sublabel: "Tracked in Workspace",
              detail:
                "Logs follow up questions and analyst tasks without losing deal context between meetings.",
              kind: "store",
              row: 4,
              col: "right",
            },
          ],
          edges: [
            { from: "intake", to: "kanban", label: "Standardize" },
            { from: "kanban", to: "review", label: "Organize & Track", tone: "accent" },
            { from: "review", to: "decision", label: "Evaluate" },
            { from: "decision", to: "advance", label: "YES · Move Stage", tone: "accent" },
            { from: "decision", to: "followup", label: "OPEN · Follow Up", tone: "muted" },
          ],
        },
        decisions: [
          {
            decision: "Turn observed team processes into configurable platform workflows",
            why: "Standardizing how investment teams manage applications accelerated review velocity without forcing rigid, generic workarounds.",
          },
          {
            decision: "Anchor Kanban transitions to the canonical deal status pipeline",
            why: "Ensures board views, meeting panels, and deal timelines always reflect one source of truth.",
          },
        ],
      },
      {
        id: "ai-systems",
        label: "AI & Agentic Systems",
        badge: "Agentic Harness · Due Diligence AI",
        role: "AI Systems & Full Stack Engineer",
        problem:
          "Investment analysts spent hours manually synthesizing deal documents into screening memos and due diligence papers, while scattered AI prompts became difficult to maintain across deals.",
        contributions: [
          "Built a harness agentic system that lets users query data across deals and platform capabilities, making Vula's agentic system standardized and maintainable.",
          "Built AI features that draft screening and due diligence papers and maintain a running report on each deal.",
          "Structured context retrieval, typed tool boundaries, and observability so AI outputs stay grounded in real deal records.",
        ],
        technologies: [
          "TypeScript",
          "Bun",
          "Mastra",
          "LangGraph",
          "Anthropic SDK",
          "OpenAI SDK",
          "MCP SDK",
          "PostgreSQL",
          "OpenTelemetry",
        ],
        flow: {
          title: "Agentic Harness & Running Deal Report Flow",
          nodes: [
            {
              id: "context",
              label: "Data & Docs Across Deals",
              sublabel: "Applications · Notes · Files",
              detail:
                "Consolidates structured deal records, documents, and historical context across the portfolio.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "harness",
              label: "Standardized Agentic Harness",
              sublabel: "Tools · Capabilities · Guardrails",
              detail:
                "Provides one maintainable runtime for routing user queries, invoking scoped tools, and enforcing schemas.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "intent",
              label: "User Query or Paper Draft?",
              sublabel: "Capability Routing",
              detail:
                "Dispatches either interactive queries across deals or structured investment paper generation.",
              kind: "decision",
              row: 2,
              col: "center",
            },
            {
              id: "query",
              label: "Insights Across Deals",
              sublabel: "Grounded Answers",
              detail:
                "Answers plain language questions across deals and platform capabilities with clear provenance.",
              kind: "output",
              row: 3,
              col: "left",
            },
            {
              id: "papers",
              label: "Screening & DD Running Report",
              sublabel: "Living Deal Dossier",
              detail:
                "Drafts screening and due diligence papers and keeps each deal's running report updated as new data arrives.",
              kind: "output",
              row: 3,
              col: "right",
            },
          ],
          edges: [
            { from: "context", to: "harness", label: "Grounded Context" },
            { from: "harness", to: "intent", label: "Route Capability", tone: "accent" },
            { from: "intent", to: "query", label: "QUERY · Across Deals", tone: "accent" },
            { from: "intent", to: "papers", label: "DRAFT · Memo / DD", tone: "accent" },
          ],
        },
        decisions: [
          {
            decision: "Standardize AI capabilities behind a single agentic harness",
            why: "Replaced scattered prompt scripts with a composable, maintainable architecture where new tools spanning deals can be added safely.",
          },
          {
            decision: "Maintain a running report per deal rather than static drafts written once",
            why: "Deal context evolves across calls and documents, so keeping reports continuously updated saves analysts repeated manual rewrites.",
          },
        ],
      },
      {
        id: "integrations",
        label: "CRM & Meeting Integrations",
        badge: "Webhooks · Sync Automations",
        role: "Backend & Forward Deployed Engineer",
        problem:
          "Clients already relied on external CRMs and meeting tools. Without automated syncing, teams had to duplicate deal updates manually or risked overwriting analyst notes with naive syncs.",
        contributions: [
          "Integrated clients' CRM and meeting tools with Vula through webhooks and automations so deal data stays in sync without manual entry.",
          "Engineered two way CRM synchronization that sends only the diffs that updates changed structured fields while protecting manual analyst notes from accidental overwrite.",
          "Implemented signed webhook verification, delivery ID deduplication, email to deal ingestion, and configurable partner integration keys.",
        ],
        technologies: [
          "Bun",
          "TypeScript",
          "Express",
          "Prisma",
          "PostgreSQL",
          "Redis",
          "BullMQ",
          "Webhooks",
          "OpenTelemetry",
        ],
        flow: {
          title: "CRM & Meeting Automation Sync Flow",
          nodes: [
            {
              id: "inlet",
              label: "Client CRM & Meeting Tools",
              sublabel: "Webhooks · Automations",
              detail:
                "Captures deal changes and meeting intelligence automatically without manual copy-pasting.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "verify",
              label: "Valid Signature & New Event?",
              sublabel: "Webhook Verification",
              detail:
                "Verifies signed payloads and deduplicates retries so every sync remains idempotent.",
              kind: "decision",
              row: 1,
              col: "center",
            },
            {
              id: "worker",
              label: "Bun API → BullMQ Worker",
              sublabel: "Field Level Diff & Mapping",
              detail:
                "Processes sync jobs asynchronously using configurable partner field mappings.",
              kind: "process",
              row: 2,
              col: "center",
            },
            {
              id: "note-check",
              label: "Manual Analyst Note?",
              sublabel: "Overwrite Guardrail",
              detail:
                "Protects CRM notes written by people while letting structured deal fields stay automatically synchronized.",
              kind: "decision",
              row: 3,
              col: "center",
            },
            {
              id: "preserve",
              label: "Preserve Manual Context",
              sublabel: "Audit Logged",
              detail:
                "Leaves manual analyst commentary untouched and logs the sync checkpoint.",
              kind: "store",
              row: 4,
              col: "left",
            },
            {
              id: "push",
              label: "Sync Deal Fields",
              sublabel: "Vula ⇄ Client CRM",
              detail:
                "Keeps deal records aligned across Vula and client CRMs with zero manual reentry.",
              kind: "output",
              row: 4,
              col: "right",
            },
          ],
          edges: [
            { from: "inlet", to: "verify", label: "Webhook" },
            { from: "verify", to: "worker", label: "Valid · Enqueue", tone: "accent" },
            { from: "worker", to: "note-check", label: "Compute Diff" },
            { from: "note-check", to: "preserve", label: "YES · Protect", tone: "muted" },
            { from: "note-check", to: "push", label: "NO · Sync Diff", tone: "accent" },
          ],
        },
        decisions: [
          {
            decision: "Outbound CRM pushes carry only the diffs, with explicit note protection",
            why: "Automated syncing only works when teams trust it will never erase manual notes written before an investment committee call.",
          },
          {
            decision: "Queue webhook and sync workloads through BullMQ workers",
            why: "Keeps partner UIs responsive while providing automatic retries and observability for external API hiccups.",
          },
        ],
      },
      {
        id: "quality-tooling",
        label: "Storybook & Playwright",
        badge: "Testing Culture · E2E Reliability",
        role: "Frontend & Quality Engineering",
        problem:
          "Shipping fast across complex deal workspaces and funding forms risked UI regressions and made it slow to review or demo new interface states in isolation.",
        contributions: [
          "Introduced and integrated Storybook so components can be tested in isolation, building a team culture where engineers use Storybook to test and demo new features.",
          "Introduced Playwright into the team's tooling for end to end testing, strengthening maintainability and product reliability.",
          "Paired component stories and E2E suites with precommit checks so regressions are caught before reaching partner teams.",
        ],
        technologies: [
          "Storybook",
          "Playwright",
          "TypeScript",
          "React",
          "Vite",
          "Husky",
          "Grafana Faro",
        ],
        flow: {
          title: "Component Isolation & E2E Quality Flow",
          nodes: [
            {
              id: "feature",
              label: "New UI / Workflow Feature",
              sublabel: "Deal Views · Forms · Kanban",
              detail:
                "Engineers build new components and user flows across Vula's web applications.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "storybook",
              label: "Storybook Isolation & Demos",
              sublabel: "Visual Review · Edge States",
              detail:
                "Components are tested in isolation and demoed directly to the team across empty, loading, and dense states.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "playwright",
              label: "Playwright E2E Suite",
              sublabel: "Critical User Journeys",
              detail:
                "Exercises real browser workflows from start to finish to verify reliability across releases.",
              kind: "process",
              row: 2,
              col: "center",
            },
            {
              id: "gate",
              label: "All Checks Green?",
              sublabel: "Stories · Unit · E2E",
              detail:
                "Prevents broken flows and UI regressions from reaching production investment teams.",
              kind: "decision",
              row: 3,
              col: "center",
            },
            {
              id: "catch",
              label: "Catch & Fix Early",
              sublabel: "Fast Iteration Loop",
              detail:
                "Surfaces visual and behavioral bugs locally before review or deployment.",
              kind: "store",
              row: 4,
              col: "left",
            },
            {
              id: "ship",
              label: "Confident Production Ship",
              sublabel: "Maintainable Release",
              detail:
                "Delivers reliable updates backed by living component documentation and E2E coverage.",
              kind: "output",
              row: 4,
              col: "right",
            },
          ],
          edges: [
            { from: "feature", to: "storybook", label: "Isolate & Demo" },
            { from: "storybook", to: "playwright", label: "Verify Flows", tone: "accent" },
            { from: "playwright", to: "gate", label: "Run Suite" },
            { from: "gate", to: "catch", label: "FAIL · Fix", tone: "muted" },
            { from: "gate", to: "ship", label: "PASS · Release", tone: "accent" },
          ],
        },
        decisions: [
          {
            decision: "Adopt Storybook for both isolated testing and team feature demos",
            why: "Made UI reviews faster and encouraged the whole team to think in reusable, well tested states.",
          },
          {
            decision: "Introduce Playwright for real browser coverage from start to finish",
            why: "Unit tests alone miss real breaks in workflows with many steps; Playwright protects critical deal and application journeys.",
          },
        ],
      },
    ],
    links: {
      note: "Private production repositories (Vula). Details shared without proprietary partner data.",
    },
  },
  {
    slug: "nicelyformed",
    index: "02",
    title: "Nicelyformed",
    environment: "AI Form Builder · Production",
    category: "UI Architecture · Block Registry · Testing · Customer Discovery",
    status: "Production",
    timeframe: "Product Engineering",
    role: "Frontend Engineer",
    impactBadge: "UI Architecture · Playwright & Jest",
    summary:
      "Nicelyformed is an AI form builder that makes creating structured, responsive forms effortless using natural language.",
    highlights: [
      "Block Registry Architecture",
      "UI & Feature Integration",
      "Playwright & Jest Testing",
      "Customer Feedback Loops",
    ],
    subsections: [
      {
        id: "core",
        label: "UI Architecture & Block Registry",
        badge: "AI Form Builder · Frontend",
        role: "Frontend Engineer",
        problem:
          "Translating plain language prompts into editable, predictable forms requires an extensible element system and tight feedback loops with real form creators.",
        contributions: [
          "Led user interface implementation and product feature integration, iterating rapidly from real customer feedback.",
          "Collaborated on architecting the block registry and composable element system powering dynamic form creation.",
          "Authored UI and functional test suites with Playwright and Jest to keep form authoring reliable across releases.",
          "Joined customer feedback calls directly to identify user pain points and streamline the overall authoring experience.",
        ],
        technologies: [
          "React",
          "TypeScript",
          "Playwright",
          "Jest",
          "Block Registry",
          "AI Form Generation",
        ],
        flow: {
          title: "Plain Language Form & Block Registry Flow",
          nodes: [
            {
              id: "prompt",
              label: "Natural Language Prompt",
              sublabel: "Creator Intent",
              detail:
                "Users describe the form they need in plain language rather than assembling fields from scratch.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "registry",
              label: "Block Registry & Elements",
              sublabel: "Composable Schema Map",
              detail:
                "Resolves generated form structures against a typed registry of reusable form blocks and elements.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "canvas",
              label: "Interactive Form Builder UI",
              sublabel: "Live Edit · Feature Integration",
              detail:
                "Renders editable blocks smoothly so users can refine layout, fields, and copy with minimal friction.",
              kind: "process",
              row: 2,
              col: "center",
            },
            {
              id: "check",
              label: "UX & Regression Check",
              sublabel: "Playwright · Jest · Calls",
              detail:
                "Combines automated UI/functional tests with insights from live customer feedback calls.",
              kind: "decision",
              row: 3,
              col: "center",
            },
            {
              id: "refine",
              label: "Streamline Friction Points",
              sublabel: "Customer Driven Iteration",
              detail:
                "Turns pain points surfaced on user calls directly into cleaner interactions and block defaults.",
              kind: "store",
              row: 4,
              col: "left",
            },
            {
              id: "release",
              label: "Reliable Form Experience",
              sublabel: "Tested Production Ship",
              detail:
                "Delivers dependable form creation from plain language backed by Playwright and Jest coverage.",
              kind: "output",
              row: 4,
              col: "right",
            },
          ],
          edges: [
            { from: "prompt", to: "registry", label: "Map Blocks" },
            { from: "registry", to: "canvas", label: "Render Elements", tone: "accent" },
            { from: "canvas", to: "check", label: "Validate" },
            { from: "check", to: "refine", label: "FEEDBACK · Simplify", tone: "muted" },
            { from: "check", to: "release", label: "VERIFIED · Ship", tone: "accent" },
          ],
        },
        decisions: [
          {
            decision: "Architect form elements through a centralized block registry",
            why: "Made adding new field types and rendering schemas generated by AI consistent, modular, and maintainable.",
          },
          {
            decision: "Pair customer feedback calls directly with Playwright & Jest coverage",
            why: "Ensured usability improvements solved real creator friction without introducing regressions into existing form flows.",
          },
        ],
      },
    ],
    links: {
      note: "Product engineering contributions at Nicelyformed.",
    },
  },
  {
    slug: "biggorillaapps",
    index: "03",
    title: "BigGorillaApps",
    environment: "Digital Product Agency · Production",
    category: "Reusable UI · State & API Integration · Performance · Testing",
    status: "Production",
    timeframe: "Agency Engineering",
    role: "Frontend Engineer",
    impactBadge: "Reusable UI · Performance · Testing",
    summary:
      "BigGorillaApps is a digital agency helping teams and founders build strong, reliable software and digital products.",
    highlights: [
      "Reusable UI Systems",
      "API & State Management",
      "Component & UI Testing",
      "Performance Optimization",
    ],
    subsections: [
      {
        id: "core",
        label: "UI Systems, Integrations & Performance",
        badge: "Client Products · Frontend",
        role: "Frontend Engineer",
        problem:
          "Shipping reliable software across multiple client products demands reusable UI foundations, resilient API error handling, and consistent runtime performance.",
        contributions: [
          "Developed clean, reusable UI components and shared interface patterns to accelerate delivery across client applications.",
          "Implemented component testing, UI testing, and graceful error handling flows so edge cases fail safely.",
          "Handled API integrations and predictable client state management across complex features spanning many screens.",
          "Diagnosed and optimized application rendering and runtime performance for faster, more responsive user experiences.",
        ],
        technologies: [
          "React",
          "TypeScript",
          "API Integration",
          "State Management",
          "Component Testing",
          "Performance Optimization",
        ],
        flow: {
          title: "Reusable UI & Reliable Delivery Flow",
          nodes: [
            {
              id: "components",
              label: "Reusable UI Components",
              sublabel: "Consistent Design Primitives",
              detail:
                "Builds modular, composable interface components engineered for reuse across client features.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "state-api",
              label: "API & State Layer",
              sublabel: "Data Fetching · Sync",
              detail:
                "Connects backend endpoints cleanly with predictable client state and loading transitions.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "guard",
              label: "Error or Bottleneck Detected?",
              sublabel: "Testing & Profiling",
              detail:
                "Component tests, UI tests, and performance checks catch failures and slow renders early.",
              kind: "decision",
              row: 2,
              col: "center",
            },
            {
              id: "resilience",
              label: "Graceful Error Handling",
              sublabel: "Recoverable UI States",
              detail:
                "Prevents broken screens by handling API failures and invalid states cleanly.",
              kind: "store",
              row: 3,
              col: "left",
            },
            {
              id: "optimize",
              label: "Optimized Client Product",
              sublabel: "Fast · Tested · Maintainable",
              detail:
                "Delivers responsive client applications, ready for production, with fewer rerenders and solid test coverage.",
              kind: "output",
              row: 3,
              col: "right",
            },
          ],
          edges: [
            { from: "components", to: "state-api", label: "Wire Data" },
            { from: "state-api", to: "guard", label: "Test & Profile", tone: "accent" },
            { from: "guard", to: "resilience", label: "ERROR · Recover", tone: "muted" },
            { from: "guard", to: "optimize", label: "OPTIMIZED · Ship", tone: "accent" },
          ],
        },
        decisions: [
          {
            decision: "Prioritize component reusability and explicit error states from the start",
            why: "Reduced duplicated UI code across features and kept client products resilient under flaky network or API responses.",
          },
          {
            decision: "Treat performance profiling and UI testing as part of delivery",
            why: "Caught unnecessary rerenders and UI regressions early instead of accumulating technical debt after launch.",
          },
        ],
      },
    ],
    links: {
      note: "Client product engineering at BigGorillaApps.",
    },
  },
  {
    slug: "swapshelf",
    index: "04",
    title: "SwapShelf",
    environment: "Independent Venture · Lagos, Nigeria",
    category: "Product Engineering · Atomic Postgres State Machine",
    status: "MVP",
    timeframe: "2026",
    role: "Creator & Solo Full Stack Engineer",
    impactBadge: "SQL & 2-user Playwright E2E verified",
    summary:
      "SwapShelf is an open mobile web app that lets console gamers swap, lend, or fairly sell physical game discs directly with other gamers, without vendor markups.",
    highlights: [
      "Atomic trade_action() RPC",
      "Supabase RLS",
      "Two Way Swap Matches",
      "WhatsApp Nudges, No API Needed",
    ],
    subsections: [
      {
        id: "core",
        label: "Full Product & State Machine",
        badge: "Next.js 16 · Supabase · MVP",
        role: "Solo Builder",
        problem:
          "Finished PS4/PS5 discs sit idle while trade in shops offer lowball margins. Peer to peer trade apps either overbuild payment escrow too early or allow contradictory ownership states.",
        contributions: [
          "Ran structured product discovery, competitor analysis, and disciplined v1 scoping before writing code.",
          "Designed a single atomic PostgreSQL function (trade_action()) enforcing every swap, sale, and loan transition (with deposits tracked) under Row-Level Security.",
          "Built two way wishlist match detection ('wants one of yours ⇄') and WhatsApp nudge links that need no API tailored to how Nigerian gamers coordinate exchanges.",
          "Authored SQL rule tests verified by rollback (test:db) plus a headless Playwright E2E smoke test covering complete swap and loan lifecycles.",
        ],
        technologies: [
          "Next.js 16",
          "React 19",
          "TypeScript",
          "Tailwind v4",
          "Supabase",
          "PostgreSQL",
          "Row-Level Security",
          "Playwright",
        ],
        flow: {
          title: "Trade Decision Flow Enforced by the Database",
          nodes: [
            {
              id: "req",
              label: "Swap / Lend / Sell Request",
              sublabel: "Next.js 16 Mobile Web",
              detail:
                "A gamer initiates a trade from another player's shelf or a two way wishlist match.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "rls",
              label: "Supabase Auth & RLS",
              sublabel: "Actor & Ownership Check",
              detail:
                "Row-Level Security in the database guarantees only authorized trade participants can mutate active trades.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "rpc",
              label: "trade_action() Postgres RPC",
              sublabel: "Single Atomic Gatekeeper",
              detail:
                "Every state transition executes through one transactional SQL function, so the client cannot spoof it.",
              kind: "process",
              row: 2,
              col: "center",
            },
            {
              id: "confirm",
              label: "Both Parties Confirmed?",
              sublabel: "Mutual Handover / Deposit",
              detail:
                "Checks mutual receipt (or deposit + return for loans) and whether either side flagged a dispute.",
              kind: "decision",
              row: 3,
              col: "center",
            },
            {
              id: "transfer",
              label: "Atomic Ownership Flip",
              sublabel: "Discs Updated in DB",
              detail:
                "Transfers disc ownership or closes the loan cleanly in one transaction, with a WhatsApp nudge option.",
              kind: "output",
              row: 4,
              col: "left",
            },
            {
              id: "pause",
              label: "Pause & Flag Trade",
              sublabel: "Safe Hold + WhatsApp Nudge",
              detail:
                "Freezes ownership changes immediately and lets participants resolve via a prefilled WhatsApp message.",
              kind: "store",
              row: 4,
              col: "right",
            },
          ],
          edges: [
            { from: "req", to: "rls", label: "Session" },
            { from: "rls", to: "rpc", label: "Authorized", tone: "accent" },
            { from: "rpc", to: "confirm", label: "Validate Transition" },
            { from: "confirm", to: "transfer", label: "YES · Commit", tone: "accent" },
            { from: "confirm", to: "pause", label: "FLAGGED · Hold", tone: "muted" },
          ],
        },
        decisions: [
          {
            decision: "Record deposit confirmations instead of holding money in v1",
            why: "Gamers already transfer cash instantly via Nigerian bank apps; tracking confirmations delivers accountability with zero payment operations overhead.",
          },
          {
            decision: "Enforce every trade rule inside one Postgres RPC function",
            why: "Makes illegal state transitions impossible at the database boundary and verifiable with fast SQL tests.",
          },
        ],
      },
    ],
    links: {
      note: "v1 MVP built and tested with SQL and Playwright suites; preparing public rollout.",
    },
  },
];
