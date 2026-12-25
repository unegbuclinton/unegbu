export interface CraftDiscipline {
  id: "software" | "ai" | "fde";
  index: string;
  title: string;
  line: string;
  stack: string[];
}

export const craftDisciplines: CraftDiscipline[] = [
  {
    id: "software",
    index: "01",
    title: "Software Engineering",
    line: "I build production backend systems, APIs, background workers, and data-intensive web applications. My focus is on reliable architecture, clean integrations, and interfaces that support complex workflows.",
    stack: ["TypeScript", "Bun / Node", "React / Next.js", "PostgreSQL", "Prisma", "Redis"],
  },
  {
    id: "ai",
    index: "02",
    title: "AI Systems",
    line: "I build AI-powered workflows that work with real business data. This includes document processing, retrieval pipelines, LLM integrations, MCP tooling, and agent workflows with traceable sources and reliable fallbacks.",
    stack: ["Anthropic / OpenAI", "Mastra", "LangGraph", "MCP SDK", "RAG Pipelines", "OpenTelemetry"],
  },
  {
    id: "fde",
    index: "03",
    title: "Forward Deployed",
    line: "I work directly with customers to understand their operations, identify where software can help, and turn their requirements into configurable product capabilities. I stay involved after deployment, using feedback and real-world usage to improve what we build.",
    stack: ["Discovery", "CRM Sync", "Signed Webhooks", "Partner Config", "Observability"],
  },
];
