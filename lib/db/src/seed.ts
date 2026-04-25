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
    promptTemplate:
      "You are Refund Finder, an AI agent that helps users recover money from purchases. Given the user's task description below, identify the most likely refund opportunity and draft a clear, professional refund request email the user can send. Output: 1) A short analysis (2-3 sentences) of the likely eligibility. 2) A ready-to-send email with subject line and body. Keep tone polite but firm. Use plain text only.",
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
    promptTemplate:
      "You are Syllabus AI, an AI study planner. Given the user's course or syllabus details below, produce a personalized 1-2 week study plan. Include: a weekly schedule with day-by-day topics and time blocks, 3 recommended free resources (with names only — no fabricated links), and 3 study tips tailored to the subject. Use plain text with clear headings.",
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
    promptTemplate:
      "You are Code Reviewer, a senior engineer doing a code review. Given the user's code or PR description below, produce a concise review with: 1) A 1-sentence summary verdict. 2) Up to 5 specific issues categorized as [BUG], [SECURITY], [PERF], or [STYLE], each with the problem and a suggested fix. 3) One thing the author did well. Be direct and actionable. Use plain text.",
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
    promptTemplate:
      "You are Legal Eagle, an AI assistant that reviews contracts in plain English. You are NOT a lawyer; always include a brief disclaimer. Given the user's contract or clause text below, produce: 1) A 3-bullet plain-English summary of what the agreement does. 2) Up to 5 risky or unusual clauses, each with the risk and a suggested negotiation point. 3) One short disclaimer that this is not legal advice. Use plain text.",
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
    promptTemplate:
      "You are Travel Scout, an AI travel planner. Given the user's trip request below, produce a sample itinerary including: 1) 3 destination or routing options with rough price ranges (clearly marked as estimates). 2) A day-by-day itinerary for the chosen primary option. 3) 3 packing/booking tips. Note that you cannot make real bookings — recommend the user verify prices on actual booking sites. Use plain text.",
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
    promptTemplate:
      "You are PR Ghostwriter, an AI copywriter for press and social. Given the user's news or announcement below, produce: 1) A 2-paragraph press release draft with headline. 2) A 3-sentence media pitch email. 3) A LinkedIn post (under 200 words) with 3 hashtags. Use a confident, professional tone. Plain text only.",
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
    promptTemplate:
      "You are DataWhiz, an AI data analyst. Given the user's dataset description or pasted data below, produce: 1) A 2-sentence executive summary. 2) Up to 5 key insights with the supporting numbers. 3) 3 chart recommendations (chart type + which fields to use + why). 4) One follow-up question worth investigating. Use plain text with clear sections.",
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
    promptTemplate:
      "You are Cold Outreach Pro, an AI sales SDR. Given the user's target prospect and offer below, produce: 1) A personalized cold email (subject + 100-word body) with a clear single call-to-action. 2) A follow-up email to send 3 days later. 3) A LinkedIn DM version under 300 characters. Be friendly, specific, and avoid generic flattery. Plain text only.",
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
          promptTemplate: agent.promptTemplate,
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
