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
    environment: "AI-Powered Fintech Platform · Production",
    category: "Backend · Partner Workspace · Application Engine · Automation",
    status: "Production",
    timeframe: "2024 — 2026",
    role: "Software Engineer & Forward Deployed Engineer",
    impactBadge: "830+ production commits across 4 systems",
    summary:
      "End-to-end engineering across Vula's SME funding ecosystem—building conflict-safe CRM syncs, signed webhook pipelines, high-density investment workspaces, dynamic application forms, and automated deck pipelines.",
    highlights: [
      "Backend & Integrations",
      "Partner Portal",
      "SME Forms & Admin",
      "Scraping & Decks",
    ],
    subsections: [
      {
        id: "backend",
        label: "Backend & Integrations",
        badge: "200+ commits · vula-backend",
        role: "Backend & FDE",
        problem:
          "Investment partners work across external CRMs, email inboxes, and meeting tools. Naive syncing overwrites analyst notes, drops webhook retries, or forces brittle partner-specific forks.",
        contributions: [
          "Engineered diff-only bi-directional CRM sync that pushes only fields changed inside Vula and explicitly protects analyst-authored notes from overwrite.",
          "Implemented HMAC-signed webhook verification and delivery-ID tracking for external meeting-intelligence pipelines updating deal fields and decision timelines.",
          "Built the Forward-to-Vula email-to-deal inlet, deal enrichment flows, and file provenance tracking across deal documents.",
          "Shipped custom integration keys APIs, configurable partner mappings, shared custom deal sorting, and OpenTelemetry chart failure alerting.",
        ],
        technologies: [
          "Bun",
          "TypeScript",
          "Express",
          "Prisma",
          "PostgreSQL",
          "Redis",
          "BullMQ",
          "Mastra",
          "LangGraph",
          "MCP SDK",
          "OpenTelemetry",
        ],
        flow: {
          title: "Conflict-Safe Webhook & CRM Sync Flow",
          nodes: [
            {
              id: "inlet",
              label: "Signed Webhook / Email",
              sublabel: "Meeting Intel · Forward-to-Vula",
              detail:
                "External events arrive via HMAC-signed webhooks or inbound deal-forwarding email.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "verify",
              label: "Valid Signature & New ID?",
              sublabel: "HMAC + Delivery Deduplication",
              detail:
                "Rejects spoofed payloads and deduplicates replayed delivery IDs before touching state.",
              kind: "decision",
              row: 1,
              col: "center",
            },
            {
              id: "worker",
              label: "Bun API → BullMQ Worker",
              sublabel: "Field-Level Diff & Mapping",
              detail:
                "Offloads sync and enrichment jobs to Redis-backed workers and computes exact changed fields.",
              kind: "process",
              row: 2,
              col: "center",
            },
            {
              id: "note-check",
              label: "Analyst Note Edited?",
              sublabel: "Ownership Guardrail",
              detail:
                "Checks field ownership so automated pushes never clobber manual analyst edits in the CRM.",
              kind: "decision",
              row: 3,
              col: "center",
            },
            {
              id: "preserve",
              label: "Lock & Preserve Note",
              sublabel: "Audit Log Only",
              detail:
                "Keeps human-authored CRM notes intact and records the sync event in PostgreSQL.",
              kind: "store",
              row: 4,
              col: "left",
            },
            {
              id: "push",
              label: "Push Changed Fields",
              sublabel: "External CRM + Timeline",
              detail:
                "Pushes only modified structured fields to the external CRM and updates Vula's decision timeline.",
              kind: "output",
              row: 4,
              col: "right",
            },
          ],
          edges: [
            { from: "inlet", to: "verify", label: "Verify" },
            { from: "verify", to: "worker", label: "Valid · Enqueue", tone: "accent" },
            { from: "worker", to: "note-check", label: "Compute Diff" },
            { from: "note-check", to: "preserve", label: "YES · Skip", tone: "muted" },
            { from: "note-check", to: "push", label: "NO · Sync Diff", tone: "accent" },
          ],
        },
        decisions: [
          {
            decision: "Diff-only outbound CRM pushes with note protection",
            why: "Eliminated destructive overwrites of manual analyst work—the fastest way to build lasting partner trust in automation.",
          },
          {
            decision: "Dual-process API + BullMQ worker topology",
            why: "Keeps partner UI latency predictable while heavy sync, enrichment, and AI workflows retry cleanly off the HTTP path.",
          },
        ],
      },
      {
        id: "portal",
        label: "Partner Portal",
        badge: "357+ commits · partner-portal-frontend",
        role: "Frontend & Product Engineer",
        problem:
          "Investment teams switch rapidly between pipeline tables, committee meetings, and historical decisions. Fragmented panels caused context loss and divergent deal state.",
        contributions: [
          "Unified scattered meeting drawers into one shared meeting panel accessible from anywhere in the product while preserving state across page refreshes.",
          "Built deal decision timelines, organisation deal history blocks, landscape comparison cards, and the Latest Action tab with history side-panels.",
          "Shipped inline organisation & contact search inside pipeline tables, safe deal transfers, configurable deal-rail sorting, and custom integration key UI.",
          "Hardened quality with Husky pre-commit test checks, Storybook component extraction, Playwright E2E tests, and Grafana Faro tracing.",
        ],
        technologies: [
          "React 18",
          "TypeScript",
          "Vite",
          "Tailwind CSS",
          "Radix UI",
          "dnd-kit",
          "Nivo / D3",
          "Auth0",
          "Grafana Faro",
          "Storybook",
          "Playwright",
        ],
        flow: {
          title: "Unified Investment & Meeting Decision Flow",
          nodes: [
            {
              id: "scope",
              label: "Auth0 Partner Scope",
              sublabel: "Custom Config · Deal Rail",
              detail:
                "Loads partner-specific sorting rules, currency prefixes, and table configurations.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "table",
              label: "Pipeline & Shared Deal Rail",
              sublabel: "Inline Org Search · Transfers",
              detail:
                "Analysts search organisations, inspect landscapes, and select deals without losing table context.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "meeting",
              label: "Unified Meeting Panel",
              sublabel: "Refresh-Safe Workspace",
              detail:
                "Opens the same canonical meeting experience from any route with persisted state.",
              kind: "process",
              row: 2,
              col: "center",
            },
            {
              id: "decision",
              label: "Committee Decision Made?",
              sublabel: "Approve / Decline / Follow-up",
              detail:
                "Routes formal status transitions through the canonical deal-status pipeline instead of local notes.",
              kind: "decision",
              row: 3,
              col: "center",
            },
            {
              id: "status",
              label: "Canonical Status + Timeline",
              sublabel: "Deal History Updated",
              detail:
                "Updates pipeline stage, logs decline reasons, and appends structured decision history.",
              kind: "output",
              row: 4,
              col: "left",
            },
            {
              id: "actions",
              label: "Latest Action & Open Qs",
              sublabel: "Side-Panel Tracker",
              detail:
                "Captures editable open questions and action items for the next review cycle.",
              kind: "store",
              row: 4,
              col: "right",
            },
          ],
          edges: [
            { from: "scope", to: "table", label: "Partner Rules" },
            { from: "table", to: "meeting", label: "Shared Rail", tone: "accent" },
            { from: "meeting", to: "decision", label: "Review" },
            { from: "decision", to: "status", label: "YES · Transition", tone: "accent" },
            { from: "decision", to: "actions", label: "OPEN · Track", tone: "muted" },
          ],
        },
        decisions: [
          {
            decision: "One shared meeting panel & deal rail across all routes",
            why: "Removed duplicate state and guaranteed identical behaviour whether opened from a deal page or meeting dashboard.",
          },
          {
            decision: "Send meeting decisions through the canonical status pipeline",
            why: "Ensures committee notes and live pipeline stages never drift apart.",
          },
        ],
      },
      {
        id: "applicant-admin",
        label: "SME Forms & Admin",
        badge: "275+ commits · vula-landing & vula-admin",
        role: "Full-Stack / Frontend Engineer",
        problem:
          "Funding programmes require deeply conditional multi-step forms, resilient uploads, and embedded e-signatures—while staff needed safe admin GUIs instead of manual config edits.",
        contributions: [
          "Engineered conditional question parsing, currency persistence, configurable word-count limits, submission queuing, and embedded e-signature flows in vula-landing.",
          "Extracted form question types into Storybook, migrated to clean absolute imports, and eliminated race-prone form useEffect loops.",
          "Built post-investment editor GUIs, section-type selectors, partner/product banner controls, and unified staging/production routing in vula-admin.",
        ],
        technologies: [
          "React",
          "TypeScript",
          "Vite",
          "TanStack Query",
          "React Hook Form",
          "Auth0",
          "AWS S3",
          "Embedded e-Sign",
          "Storybook",
        ],
        flow: {
          title: "Schema-Driven Application & Admin Flow",
          nodes: [
            {
              id: "admin",
              label: "Vula Admin Console",
              sublabel: "Banners · Post-Inv · Sections",
              detail:
                "Internal operators configure programme sections, banners, and post-investment templates safely.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "parser",
              label: "Conditional Form Engine",
              sublabel: "RHF · Word Limits · Currency",
              detail:
                "Evaluates question visibility rules and renders compact multi-step SME funding forms.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "field-type",
              label: "Document or Agreement Step?",
              sublabel: "Input Routing",
              detail:
                "Splits standard form inputs from S3 file uploads and embedded e-signature handoffs.",
              kind: "decision",
              row: 2,
              col: "center",
            },
            {
              id: "esign",
              label: "S3 Upload & Embedded e-Sign",
              sublabel: "Signed Artifacts",
              detail:
                "Handles multipart document storage and embedded founder e-signature completion.",
              kind: "store",
              row: 3,
              col: "left",
            },
            {
              id: "queue",
              label: "Resilient Submission Queue",
              sublabel: "Recovery & Holding Screen",
              detail:
                "Queues submissions safely with token holding screens so founders never lose completed work.",
              kind: "output",
              row: 3,
              col: "right",
            },
          ],
          edges: [
            { from: "admin", to: "parser", label: "Programme Schema" },
            { from: "parser", to: "field-type", label: "Evaluate" },
            { from: "field-type", to: "esign", label: "YES · Adapter", tone: "accent" },
            { from: "field-type", to: "queue", label: "SUBMIT · Enqueue", tone: "accent" },
            { from: "esign", to: "queue", label: "Attach Proof", tone: "muted" },
          ],
        },
        decisions: [
          {
            decision: "Let React Hook Form own field state except explicit custom adapters",
            why: "Stopped render thrashing and eliminated subtle state loss on conditional funding questions.",
          },
          {
            decision: "Unify environment-switching endpoints in vula-admin",
            why: "Eliminated CORS and misrouting risks when switching between staging and production.",
          },
        ],
      },
      {
        id: "automation",
        label: "Scraping & Decks",
        badge: "Python 3.11 · vula-scraper",
        role: "Systems & Automation Engineer",
        problem:
          "Analysts spent hours manually collecting external web data and pasting figures into PowerPoint templates—where split XML runs silently broke placeholder injection.",
        contributions: [
          "Contributed to Python 3.11 + Playwright Chromium extraction and PowerPoint template injection (ppt_injector.py).",
          "Added new partner presentation templates and fixed curly-brace parsing and missing-placeholder injection bugs.",
        ],
        technologies: [
          "Python 3.11",
          "Playwright",
          "ppt_injector",
          "Black",
          "pre-commit",
        ],
        flow: {
          title: "Headless Extraction & Slide Injection Flow",
          nodes: [
            {
              id: "crawl",
              label: "Playwright Chromium",
              sublabel: "Dynamic Page Capture",
              detail:
                "Renders JavaScript-heavy target pages reliably in headless Chromium.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "parse",
              label: "Structured Extractor",
              sublabel: "Normalized Payload",
              detail:
                "Extracts and cleans structured fields ready for slide template binding.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "guard",
              label: "Clean Template Tokens?",
              sublabel: "Curly-Brace Guard",
              detail:
                "Detects malformed or missing placeholders before binary PPTX XML replacement.",
              kind: "decision",
              row: 2,
              col: "center",
            },
            {
              id: "fallback",
              label: "Sanitize / Escape Braces",
              sublabel: "Zero Broken Tokens",
              detail:
                "Safely resolves edge-case braces and absent keys so generated slides stay clean.",
              kind: "store",
              row: 3,
              col: "left",
            },
            {
              id: "deck",
              label: "Injected Partner Deck",
              sublabel: "ppt_injector.py Output",
              detail:
                "Produces ready-to-review formatted presentations with verified placeholders.",
              kind: "output",
              row: 3,
              col: "right",
            },
          ],
          edges: [
            { from: "crawl", to: "parse", label: "DOM Capture" },
            { from: "parse", to: "guard", label: "Validate" },
            { from: "guard", to: "fallback", label: "EDGE CASE", tone: "muted" },
            { from: "guard", to: "deck", label: "CLEAN · Inject", tone: "accent" },
            { from: "fallback", to: "deck", label: "Re-bind", tone: "accent" },
          ],
        },
        decisions: [
          {
            decision: "Tighten placeholder validation inside ppt_injector.py",
            why: "Prevented raw curly-brace tokens from leaking into analyst-facing decks when upstream fields were sparse.",
          },
        ],
      },
    ],
    links: {
      note: "Private production repositories (vula-africa). Descriptions omit proprietary partner data.",
    },
  },
  {
    slug: "swapshelf",
    index: "02",
    title: "SwapShelf",
    environment: "Independent Venture · Lagos, Nigeria",
    category: "Product Engineering · Atomic Postgres State Machine",
    status: "MVP",
    timeframe: "2026",
    role: "Creator & Solo Full-Stack Engineer",
    impactBadge: "SQL & 2-user Playwright E2E verified",
    summary:
      "Invite-only mobile web app letting Nigerian console gamers swap, lend, or fairly sell physical game discs inside trusted friend circles—without vendor markups.",
    highlights: [
      "Atomic trade_action() RPC",
      "Supabase RLS",
      "Two-Way Swap Matches",
      "Zero-API WhatsApp Nudges",
    ],
    subsections: [
      {
        id: "core",
        label: "Full Product & State Machine",
        badge: "Next.js 16 · Supabase · MVP",
        role: "Solo Builder",
        problem:
          "Finished PS4/PS5 discs sit idle while trade-in shops offer lowball margins. P2P trade apps either over-build payment escrow too early or allow contradictory ownership states.",
        contributions: [
          "Ran structured product discovery, competitor analysis, and disciplined v1 scoping before writing code.",
          "Designed a single atomic PostgreSQL function (trade_action()) enforcing every swap, sale, and deposit-tracked loan transition under Row-Level Security.",
          "Built two-way wishlist match detection ('wants one of yours ⇄') and zero-API WhatsApp nudge links tailored to how Nigerian friend groups coordinate.",
          "Authored rollback-verified SQL rule tests (test:db) plus a two-user headless Playwright E2E smoke test covering complete swap and loan lifecycles.",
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
          title: "Database-Enforced Trade Decision Flow",
          nodes: [
            {
              id: "req",
              label: "Swap / Lend / Sell Request",
              sublabel: "Next.js 16 Mobile Web",
              detail:
                "Circle member initiates a trade from a friend's shelf or a two-way wishlist match.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "rls",
              label: "Supabase OTP & Circle RLS",
              sublabel: "Actor & Circle Check",
              detail:
                "Database-level Row-Level Security guarantees only circle members can view or act on trades.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "rpc",
              label: "trade_action() Postgres RPC",
              sublabel: "Single Atomic Gatekeeper",
              detail:
                "Every state transition executes through one transactional SQL function—no client-side spoofing.",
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
                "Transfers disc ownership or closes loan cleanly in one transaction, with WhatsApp nudge option.",
              kind: "output",
              row: 4,
              col: "left",
            },
            {
              id: "pause",
              label: "Pause & Flag Trade",
              sublabel: "Safe Hold + WhatsApp Nudge",
              detail:
                "Freezes ownership changes immediately and lets friends resolve via pre-filled WhatsApp message.",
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
            why: "Friends already transfer cash instantly via Nigerian bank apps; tracking confirmations delivers accountability with zero payment-ops overhead.",
          },
          {
            decision: "Enforce every trade rule inside one Postgres RPC function",
            why: "Makes illegal state transitions impossible at the database boundary and verifiable with fast SQL tests.",
          },
        ],
      },
    ],
    links: {
      note: "Local v1 MVP built and tested; preparing initial friend-circle rollout.",
    },
  },
  {
    slug: "doc-gen",
    index: "03",
    title: "Doc-Gen",
    environment: "Open Source · Public Monorepo",
    category: "AI Pipeline · Inspectable PDF Chunking & RAG",
    status: "Open Source",
    timeframe: "2025",
    role: "Creator & Systems Engineer",
    impactBadge: "Public TypeScript monorepo",
    summary:
      "Minimal pnpm monorepo for PDF upload, deterministic chunk storage, inspectable chunk debugging, instruction-guided summarization, and grounded RAG Q&A.",
    highlights: [
      "PDF Multipart Ingestion",
      "SQLite Chunk Store",
      "Inspectable Chunks API",
      "Grounded RAG Q&A",
    ],
    subsections: [
      {
        id: "pipeline",
        label: "PDF Ingestion & RAG API",
        badge: "Public Repo · pnpm Monorepo",
        role: "Creator",
        problem:
          "Most RAG prototypes treat chunking as an opaque black box—making it painful to tell whether a bad answer came from the model prompt or broken document splitting.",
        contributions: [
          "Built a clean pnpm workspace (@doc-gen/backend, @doc-gen/frontend, @doc-gen/shared) with shared TypeScript contracts.",
          "Implemented multipart PDF upload, pdf-parse text extraction, and SQLite chunk persistence via better-sqlite3.",
          "Exposed chunk inspection (/api/documents/:id/chunks) alongside instruction-driven summarization and grounded Q&A endpoints.",
        ],
        technologies: [
          "TypeScript",
          "Express",
          "SQLite (better-sqlite3)",
          "OpenAI SDK",
          "pdf-parse",
          "Multer",
          "pnpm Workspaces",
        ],
        flow: {
          title: "Transparent PDF Chunking & RAG Flow",
          nodes: [
            {
              id: "upload",
              label: "POST /api/documents",
              sublabel: "Multipart PDF Upload",
              detail:
                "Accepts raw PDF files via Multer and registers a document record.",
              kind: "input",
              row: 0,
              col: "center",
            },
            {
              id: "extract",
              label: "pdf-parse & Chunker",
              sublabel: "Deterministic Boundaries",
              detail:
                "Extracts document text and splits it into indexed, addressable chunks.",
              kind: "process",
              row: 1,
              col: "center",
            },
            {
              id: "sqlite",
              label: "SQLite Chunk Store",
              sublabel: "better-sqlite3",
              detail:
                "Persists documents and ordered chunks locally for zero-infrastructure inspection.",
              kind: "store",
              row: 2,
              col: "center",
            },
            {
              id: "mode",
              label: "Requested Operation?",
              sublabel: "Debug vs. Synthesize",
              detail:
                "Routes either to raw chunk inspection or OpenAI-backed synthesis over grounded chunks.",
              kind: "decision",
              row: 3,
              col: "center",
            },
            {
              id: "inspect",
              label: "Inspect Raw Chunks",
              sublabel: "GET /:id/chunks",
              detail:
                "Lets engineers verify exact split boundaries before blaming model quality.",
              kind: "output",
              row: 4,
              col: "left",
            },
            {
              id: "rag",
              label: "Summary & Grounded Q&A",
              sublabel: "OpenAI SDK · Custom Prompt",
              detail:
                "Runs custom-instruction summaries or question answering grounded directly in stored chunks.",
              kind: "output",
              row: 4,
              col: "right",
            },
          ],
          edges: [
            { from: "upload", to: "extract", label: "Parse PDF" },
            { from: "extract", to: "sqlite", label: "Persist Chunks", tone: "accent" },
            { from: "sqlite", to: "mode", label: "Retrieve" },
            { from: "mode", to: "inspect", label: "DEBUG · Chunks", tone: "muted" },
            { from: "mode", to: "rag", label: "QUERY · LLM", tone: "accent" },
          ],
        },
        decisions: [
          {
            decision: "Make chunk inspection a first-class API endpoint",
            why: "Most RAG bugs originate in chunk boundaries; inspecting chunks directly turns guesswork into fast diagnosis.",
          },
          {
            decision: "Use SQLite (better-sqlite3) for local chunk persistence",
            why: "Keeps setup instant with zero external vector-DB overhead while validating chunking and Q&A ergonomics.",
          },
        ],
      },
    ],
    links: {
      repo: {
        label: "github.com/unegbuclinton/document-gen",
        href: "https://github.com/unegbuclinton/document-gen",
      },
      note: "Public repository on GitHub.",
    },
  },
];
