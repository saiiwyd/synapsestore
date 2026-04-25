import { db, agentsTable, type InsertAgent } from "./index";

const AGENTS: InsertAgent[] = [
  {
    id: "1",
    name: "Refund Finder",
    description:
      "Automatically scans your purchase history, identifies eligible refunds, and drafts claim emails to send on your behalf.",
    category: "Finance",
    rating: "4.9",
    reviews: 2847,
    userCount: "12.4k",
    price: 15,
    icon: "💰",
    color: "#34d399",
    glow: "#34d399",
    tags: ["Email", "Finance", "Automation"],
    featured: true,
  },
  {
    id: "2",
    name: "Syllabus AI",
    description:
      "Parses any course syllabus and creates a personalized study schedule with smart reminders and resource recommendations.",
    category: "Education",
    rating: "4.8",
    reviews: 1923,
    userCount: "8.2k",
    price: 10,
    icon: "📚",
    color: "#818cf8",
    glow: "#818cf8",
    tags: ["Calendar", "Study", "Planning"],
    featured: true,
  },
  {
    id: "3",
    name: "Code Reviewer",
    description:
      "Reviews your pull requests for bugs, security issues, and code quality. Leaves actionable, opinionated GitHub comments.",
    category: "Dev Tools",
    rating: "4.7",
    reviews: 3102,
    userCount: "22.1k",
    price: 20,
    icon: "🔍",
    color: "#58a6ff",
    glow: "#58a6ff",
    tags: ["GitHub", "Code", "Security"],
    featured: false,
  },
  {
    id: "4",
    name: "Legal Eagle",
    description:
      "Reads contracts and legal documents, highlights risky clauses, and generates a plain-English summary for non-lawyers.",
    category: "Legal",
    rating: "4.6",
    reviews: 891,
    userCount: "3.4k",
    price: 35,
    icon: "⚖️",
    color: "#f59e0b",
    glow: "#f59e0b",
    tags: ["PDF", "Contracts", "Analysis"],
    featured: false,
  },
  {
    id: "5",
    name: "Travel Scout",
    description:
      "Finds the best flight deals, hotels, and itineraries based on your preferences. Books directly when you approve.",
    category: "Travel",
    rating: "4.8",
    reviews: 1456,
    userCount: "9.7k",
    price: 12,
    icon: "✈️",
    color: "#06b6d4",
    glow: "#06b6d4",
    tags: ["Booking", "Flights", "Hotels"],
    featured: false,
  },
  {
    id: "6",
    name: "PR Ghostwriter",
    description:
      "Drafts professional press releases, media pitches, and LinkedIn posts based on your company news and target publications.",
    category: "Marketing",
    rating: "4.5",
    reviews: 567,
    userCount: "4.1k",
    price: 25,
    icon: "✍️",
    color: "#ec4899",
    glow: "#ec4899",
    tags: ["Writing", "PR", "LinkedIn"],
    featured: false,
  },
  {
    id: "7",
    name: "DataWhiz",
    description:
      "Analyzes CSV/Excel files, generates insights, creates professional charts, and writes an executive summary report.",
    category: "Analytics",
    rating: "4.7",
    reviews: 2104,
    userCount: "15.6k",
    price: 18,
    icon: "📊",
    color: "#a78bfa",
    glow: "#a78bfa",
    tags: ["CSV", "Charts", "Reports"],
    featured: false,
  },
  {
    id: "8",
    name: "Cold Outreach Pro",
    description:
      "Researches prospects, personalizes cold emails using LinkedIn/web data, and sends sequenced follow-ups automatically.",
    category: "Sales",
    rating: "4.4",
    reviews: 789,
    userCount: "5.2k",
    price: 22,
    icon: "📧",
    color: "#f97316",
    glow: "#f97316",
    tags: ["Email", "LinkedIn", "CRM"],
    featured: true,
  },
];

async function main() {
  console.log(`Seeding ${AGENTS.length} agents...`);
  for (const agent of AGENTS) {
    await db
      .insert(agentsTable)
      .values(agent)
      .onConflictDoUpdate({
        target: agentsTable.id,
        set: {
          name: agent.name,
          description: agent.description,
          category: agent.category,
          rating: agent.rating,
          reviews: agent.reviews,
          userCount: agent.userCount,
          price: agent.price,
          icon: agent.icon,
          color: agent.color,
          glow: agent.glow,
          tags: agent.tags,
          featured: agent.featured,
        },
      });
  }
  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
