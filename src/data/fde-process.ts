export interface FdeStage {
  number: string;
  id: string;
  title: string;
  shortTag: string;
  /** First-person personal narrative for this stage */
  narrative: string;
  deliverable: string;
  /** SVG viewBox coordinates (1000 x 260) for staggered left-to-right vertical flow */
  x: number;
  y: number;
  /** Fraction along the path (0..1) where the live lightning pulse arrives */
  hitAt: number;
}

export interface FdeThread {
  id: string;
  from: string;
  to: string;
  label: string;
  /** First-person narrative explaining what happens in the transition between the two stages */
  narrative: string;
}

export const fdeStages: FdeStage[] = [
  {
    number: "01",
    id: "discover",
    title: "Discover",
    shortTag: "Understand the Workflow",
    narrative:
      "In the discovery phase, I sit directly with the team to understand how they actually work: their spreadsheets, forwarded emails, and the quiet workarounds nobody writes into a ticket.",
    deliverable: "Workflow Map",
    x: 102,
    y: 58,
    hitAt: 0.04,
  },
  {
    number: "02",
    id: "diagnose",
    title: "Diagnose",
    shortTag: "Identify the Real Problem",
    narrative:
      "I dig into the real APIs, schemas, and failure modes so I'm solving the structural bottleneck, not just slapping UI on top of a broken process.",
    deliverable: "Constraint Audit",
    x: 262,
    y: 204,
    hitAt: 0.22,
  },
  {
    number: "03",
    id: "design",
    title: "Design",
    shortTag: "Define the Solution",
    narrative:
      "I turn one partner's messy reality into a clean, configurable contract, deciding clearly where automation should run and where humans keep final control.",
    deliverable: "Integration Spec",
    x: 422,
    y: 58,
    hitAt: 0.42,
  },
  {
    number: "04",
    id: "build",
    title: "Build",
    shortTag: "Build and Validate",
    narrative:
      "I build and wire working vertical slices across backend, database, and UI early, so stakeholders react to real behaviour instead of abstract slides.",
    deliverable: "Tested Slice",
    x: 578,
    y: 204,
    hitAt: 0.62,
  },
  {
    number: "05",
    id: "deploy",
    title: "Deploy",
    shortTag: "Ship to Production",
    narrative:
      "I roll out into live environments with OpenTelemetry traces, failure alerts, and safe fallbacks, so we see issues before the team ever feels them.",
    deliverable: "Live Release",
    x: 738,
    y: 58,
    hitAt: 0.80,
  },
  {
    number: "06",
    id: "iterate",
    title: "Iterate",
    shortTag: "Improve Through Feedback",
    narrative:
      "After launch, I watch how people actually use it, cut whatever friction remains, and promote proven patterns back into the core platform.",
    deliverable: "Durable Adoption",
    x: 898,
    y: 204,
    hitAt: 0.96,
  },
];

export const fdeThreads: FdeThread[] = [
  {
    id: "discover-diagnose",
    from: "discover",
    to: "diagnose",
    label: "Trace friction",
    narrative:
      "Moving from Discover to Diagnose, I take what I saw in stakeholder sessions and trace it straight through logs, schemas, and third-party APIs to pinpoint what's truly failing.",
  },
  {
    id: "diagnose-design",
    from: "diagnose",
    to: "design",
    label: "Set boundaries",
    narrative:
      "Between Diagnose and Design, I filter out noise, separating the 20% of technical changes that remove 80% of daily pain and avoiding brittle one-off partner hacks.",
  },
  {
    id: "design-build",
    from: "design",
    to: "build",
    label: "Lock contracts",
    narrative:
      "Before writing full code, I align with the team on data shapes, idempotency, and override rules so backend, frontend, and partner expectations match from day one.",
  },
  {
    id: "build-deploy",
    from: "build",
    to: "deploy",
    label: "Verify & wire",
    narrative:
      "Heading into Deploy, I pair automated tests with real staging checks and instrumentation so shipping to production is calm, predictable, and reversible.",
  },
  {
    id: "deploy-iterate",
    from: "deploy",
    to: "iterate",
    label: "Close the loop",
    narrative:
      "Once live, I compare real telemetry and candid team feedback against the original problem, iterating fast until the old spreadsheet workaround disappears for good.",
  },
];
