import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, TrendingUp, Sparkles } from "lucide-react";
import { AgentCard, type Agent } from "../components/AgentCard";

const AGENTS: Agent[] = [
  {
    id: "1",
    name: "Refund Finder",
    description: "Automatically scans your purchase history, identifies eligible refunds, and drafts claim emails to send on your behalf.",
    category: "Finance",
    rating: 4.9,
    reviews: 2847,
    users: "12.4k",
    price: "15",
    icon: "💰",
    color: "#34d399",
    glow: "#34d399",
    tags: ["Email", "Finance", "Automation"],
    featured: true,
  },
  {
    id: "2",
    name: "Syllabus AI",
    description: "Parses any course syllabus and creates a personalized study schedule with smart reminders and resource recommendations.",
    category: "Education",
    rating: 4.8,
    reviews: 1923,
    users: "8.2k",
    price: "10",
    icon: "📚",
    color: "#818cf8",
    glow: "#818cf8",
    tags: ["Calendar", "Study", "Planning"],
    featured: true,
  },
  {
    id: "3",
    name: "Code Reviewer",
    description: "Reviews your pull requests for bugs, security issues, and code quality. Leaves actionable, opinionated GitHub comments.",
    category: "Dev Tools",
    rating: 4.7,
    reviews: 3102,
    users: "22.1k",
    price: "20",
    icon: "🔍",
    color: "#58a6ff",
    glow: "#58a6ff",
    tags: ["GitHub", "Code", "Security"],
  },
  {
    id: "4",
    name: "Legal Eagle",
    description: "Reads contracts and legal documents, highlights risky clauses, and generates a plain-English summary for non-lawyers.",
    category: "Legal",
    rating: 4.6,
    reviews: 891,
    users: "3.4k",
    price: "35",
    icon: "⚖️",
    color: "#f59e0b",
    glow: "#f59e0b",
    tags: ["PDF", "Contracts", "Analysis"],
  },
  {
    id: "5",
    name: "Travel Scout",
    description: "Finds the best flight deals, hotels, and itineraries based on your preferences. Books directly when you approve.",
    category: "Travel",
    rating: 4.8,
    reviews: 1456,
    users: "9.7k",
    price: "12",
    icon: "✈️",
    color: "#06b6d4",
    glow: "#06b6d4",
    tags: ["Booking", "Flights", "Hotels"],
  },
  {
    id: "6",
    name: "PR Ghostwriter",
    description: "Drafts professional press releases, media pitches, and LinkedIn posts based on your company news and target publications.",
    category: "Marketing",
    rating: 4.5,
    reviews: 567,
    users: "4.1k",
    price: "25",
    icon: "✍️",
    color: "#ec4899",
    glow: "#ec4899",
    tags: ["Writing", "PR", "LinkedIn"],
  },
  {
    id: "7",
    name: "DataWhiz",
    description: "Analyzes CSV/Excel files, generates insights, creates professional charts, and writes an executive summary report.",
    category: "Analytics",
    rating: 4.7,
    reviews: 2104,
    users: "15.6k",
    price: "18",
    icon: "📊",
    color: "#a78bfa",
    glow: "#a78bfa",
    tags: ["CSV", "Charts", "Reports"],
  },
  {
    id: "8",
    name: "Cold Outreach Pro",
    description: "Researches prospects, personalizes cold emails using LinkedIn/web data, and sends sequenced follow-ups automatically.",
    category: "Sales",
    rating: 4.4,
    reviews: 789,
    users: "5.2k",
    price: "22",
    icon: "📧",
    color: "#f97316",
    glow: "#f97316",
    tags: ["Email", "LinkedIn", "CRM"],
    featured: true,
  },
];

const CATEGORIES = ["All", "Finance", "Education", "Dev Tools", "Legal", "Travel", "Marketing", "Analytics", "Sales"];

export function Marketplace() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = AGENTS.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory = activeCategory === "All" || a.category === activeCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="flex-1 overflow-y-auto">
      <div
        className="sticky top-0 z-40 px-8 py-5"
        style={{
          background: "rgba(10, 12, 17, 0.8)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="flex-1">
            <h1 className="font-display text-2xl font-bold text-white tracking-tight">Agent Marketplace</h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(230,237,243,0.45)" }}>Discover and hire AI agents for any task</p>
          </div>
          <div
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full"
            style={{
              background: "rgba(56, 139, 253, 0.1)",
              border: "1px solid rgba(56, 139, 253, 0.2)",
              color: "#58a6ff",
            }}
          >
            <TrendingUp className="w-3 h-3" />
            {AGENTS.length} Agents Live
          </div>
        </div>

        <div className="flex gap-3">
          <div
            className="flex items-center gap-2 flex-1 rounded-xl px-3 py-2.5"
            style={{
              background: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <Search className="w-4 h-4 text-white/30 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agents..."
              className="flex-1 bg-transparent text-sm text-white/90 placeholder-white/25 outline-none"
            />
          </div>
          <button
            className="flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl transition-all"
            style={{
              background: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "rgba(255,255,255,0.5)",
            }}
          >
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        <div className="flex gap-2 mt-3 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-full transition-all"
              style={{
                background: activeCategory === cat
                  ? "rgba(56, 139, 253, 0.15)"
                  : "rgba(255, 255, 255, 0.04)",
                border: activeCategory === cat
                  ? "1px solid rgba(56, 139, 253, 0.3)"
                  : "1px solid rgba(255, 255, 255, 0.06)",
                color: activeCategory === cat ? "#58a6ff" : "rgba(255,255,255,0.4)",
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="px-8 py-6">
        {filtered.some((a) => a.featured) && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-yellow-400" />
              <h2 className="text-sm font-semibold text-white/70">Featured Agents</h2>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filtered.map((agent, i) => (
            <AgentCard key={agent.id} agent={agent} index={i} />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-4xl mb-3">🤖</div>
            <h3 className="text-sm font-semibold text-white/50 mb-1">No agents found</h3>
            <p className="text-xs text-white/30">Try a different search or category</p>
          </div>
        )}
      </div>
    </div>
  );
}
