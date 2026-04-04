import { useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, TrendingUp, Sparkles, Flame } from "lucide-react";
import { AgentCard, type Agent } from "../components/AgentCard";

const AGENTS: Agent[] = [
  {
    id: "1", name: "Refund Finder",
    description: "Automatically scans your purchase history, identifies eligible refunds, and drafts claim emails to send on your behalf.",
    category: "Finance", rating: 4.9, reviews: 2847, users: "12.4k", price: "15",
    icon: "💰", color: "#34d399", glow: "#34d399",
    tags: ["Email", "Finance", "Automation"], featured: true,
  },
  {
    id: "2", name: "Syllabus AI",
    description: "Parses any course syllabus and creates a personalized study schedule with smart reminders and resource recommendations.",
    category: "Education", rating: 4.8, reviews: 1923, users: "8.2k", price: "10",
    icon: "📚", color: "#818cf8", glow: "#818cf8",
    tags: ["Calendar", "Study", "Planning"], featured: true,
  },
  {
    id: "3", name: "Code Reviewer",
    description: "Reviews your pull requests for bugs, security issues, and code quality. Leaves actionable, opinionated GitHub comments.",
    category: "Dev Tools", rating: 4.7, reviews: 3102, users: "22.1k", price: "20",
    icon: "🔍", color: "#58a6ff", glow: "#58a6ff",
    tags: ["GitHub", "Code", "Security"],
  },
  {
    id: "4", name: "Legal Eagle",
    description: "Reads contracts and legal documents, highlights risky clauses, and generates a plain-English summary for non-lawyers.",
    category: "Legal", rating: 4.6, reviews: 891, users: "3.4k", price: "35",
    icon: "⚖️", color: "#f59e0b", glow: "#f59e0b",
    tags: ["PDF", "Contracts", "Analysis"],
  },
  {
    id: "5", name: "Travel Scout",
    description: "Finds the best flight deals, hotels, and itineraries based on your preferences. Books directly when you approve.",
    category: "Travel", rating: 4.8, reviews: 1456, users: "9.7k", price: "12",
    icon: "✈️", color: "#06b6d4", glow: "#06b6d4",
    tags: ["Booking", "Flights", "Hotels"],
  },
  {
    id: "6", name: "PR Ghostwriter",
    description: "Drafts professional press releases, media pitches, and LinkedIn posts based on your company news and target publications.",
    category: "Marketing", rating: 4.5, reviews: 567, users: "4.1k", price: "25",
    icon: "✍️", color: "#ec4899", glow: "#ec4899",
    tags: ["Writing", "PR", "LinkedIn"],
  },
  {
    id: "7", name: "DataWhiz",
    description: "Analyzes CSV/Excel files, generates insights, creates professional charts, and writes an executive summary report.",
    category: "Analytics", rating: 4.7, reviews: 2104, users: "15.6k", price: "18",
    icon: "📊", color: "#a78bfa", glow: "#a78bfa",
    tags: ["CSV", "Charts", "Reports"],
  },
  {
    id: "8", name: "Cold Outreach Pro",
    description: "Researches prospects, personalizes cold emails using LinkedIn/web data, and sends sequenced follow-ups automatically.",
    category: "Sales", rating: 4.4, reviews: 789, users: "5.2k", price: "22",
    icon: "📧", color: "#f97316", glow: "#f97316",
    tags: ["Email", "LinkedIn", "CRM"], featured: true,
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
    const matchCat = activeCategory === "All" || a.category === activeCategory;
    return matchSearch && matchCat;
  });

  const featured = filtered.filter((a) => a.featured);
  const rest = filtered.filter((a) => !a.featured);

  return (
    <div
      className="flex-1 overflow-y-auto relative"
      style={{
        background:
          "radial-gradient(ellipse 130% 55% at 50% -5%, rgba(88,70,164,0.45) 0%, transparent 55%)," +
          "radial-gradient(ellipse 70% 40% at 85% 8%, rgba(56,139,253,0.15) 0%, transparent 45%)," +
          "radial-gradient(ellipse 50% 35% at 15% 18%, rgba(124,58,237,0.12) 0%, transparent 45%)," +
          "#0a0c12",
      }}
    >
      {/* Subtle dot grid overlay */}
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />

      {/* Page header */}
      <div
        className="sticky top-0 z-30 relative"
        style={{
          background: "rgba(10,12,18,0.75)",
          backdropFilter: "blur(28px) saturate(180%)",
          WebkitBackdropFilter: "blur(28px) saturate(180%)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="max-w-screen-xl mx-auto px-6 pt-5 pb-4">
          {/* Title row */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs font-medium" style={{ color: "rgba(230,237,243,0.35)" }}>AgentHub</span>
                <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
                <span className="text-xs font-semibold" style={{ color: "rgba(230,237,243,0.65)" }}>Marketplace</span>
              </div>
              <h1 className="font-display text-xl font-bold text-white tracking-tight">Browse AI Agents</h1>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                style={{
                  background: "rgba(56,139,253,0.1)",
                  border: "1px solid rgba(56,139,253,0.2)",
                  color: "#58a6ff",
                }}
              >
                <Flame className="w-3 h-3" />
                {AGENTS.length} Live
              </div>
            </div>
          </div>

          {/* Search + filter row */}
          <div className="flex items-center gap-3 mb-3">
            <div
              className="flex items-center gap-2 flex-1 rounded-lg px-3 py-2"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <Search className="w-3.5 h-3.5 shrink-0" style={{ color: "rgba(110,118,129,0.6)" }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search agents by name or description..."
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: "rgba(230,237,243,0.85)", caretColor: "#388bfd" }}
              />
            </div>
            <button
              className="flex items-center gap-1.5 text-sm px-3.5 py-2 rounded-lg transition-all hover:bg-white/5"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(230,237,243,0.5)",
              }}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
            </button>
          </div>

          {/* Category pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-full transition-all"
                  style={{
                    background: active ? "rgba(56,139,253,0.15)" : "rgba(255,255,255,0.04)",
                    border: active ? "1px solid rgba(56,139,253,0.35)" : "1px solid rgba(255,255,255,0.06)",
                    color: active ? "#79c0ff" : "rgba(230,237,243,0.4)",
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-screen-xl mx-auto px-6 py-6">
        {/* Featured */}
        {featured.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              <h2 className="text-sm font-semibold" style={{ color: "rgba(230,237,243,0.6)" }}>Featured</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {featured.map((agent, i) => (
                <AgentCard key={agent.id} agent={agent} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* All agents */}
        {rest.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-3.5 h-3.5" style={{ color: "rgba(230,237,243,0.35)" }} />
              <h2 className="text-sm font-semibold" style={{ color: "rgba(230,237,243,0.6)" }}>
                {activeCategory === "All" ? "All Agents" : activeCategory}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {rest.map((agent, i) => (
                <AgentCard key={agent.id} agent={agent} index={featured.length + i} />
              ))}
            </div>
          </section>
        )}

        {/* No results */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-4xl mb-3">🤖</div>
            <h3 className="text-sm font-semibold mb-1" style={{ color: "rgba(230,237,243,0.4)" }}>No agents found</h3>
            <p className="text-xs" style={{ color: "rgba(230,237,243,0.25)" }}>Try a different search or category</p>
          </div>
        )}
      </div>
    </div>
  );
}
