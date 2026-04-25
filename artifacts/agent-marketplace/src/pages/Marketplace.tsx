import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  TrendingUp,
  Sparkles,
  Flame,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useListAgents } from "@workspace/api-client-react";
import { AgentCard } from "../components/AgentCard";

interface MarketplaceProps {
  onSignIn?: (mode?: "signin" | "signup") => void;
}

const CATEGORIES = ["All", "Finance", "Education", "Dev Tools", "Legal", "Travel", "Marketing", "Analytics", "Sales"];

export function Marketplace({ onSignIn }: MarketplaceProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const { data: agents, isLoading, error } = useListAgents();

  const filtered = useMemo(() => {
    if (!agents) return [];
    return agents.filter((a) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q);
      const matchCat = activeCategory === "All" || a.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [agents, search, activeCategory]);

  const featured = filtered.filter((a) => a.featured);
  const rest = filtered.filter((a) => !a.featured);

  return (
    <div className="flex-1 overflow-y-auto relative aurora-marketplace">
      <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none" />

      <div
        className="sticky top-0 z-30 relative"
        style={{
          background: "rgba(6,8,9,0.55)",
          backdropFilter: "blur(32px) saturate(200%)",
          WebkitBackdropFilter: "blur(32px) saturate(200%)",
          borderBottom: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        <div className="max-w-screen-xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium" style={{ color: "rgba(230,237,243,0.35)" }}>Synapstore</span>
              <span style={{ color: "rgba(255,255,255,0.15)" }}>/</span>
              <span className="text-xs font-semibold" style={{ color: "rgba(230,237,243,0.65)" }}>Marketplace</span>
            </div>
            <div
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
              style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)", color: "#34d399" }}
            >
              <Flame className="w-3 h-3" />
              {agents?.length ?? 0} Live
            </div>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <div
              className="flex items-center gap-2 flex-1 rounded-lg px-3 py-2"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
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

      <div className="max-w-screen-xl mx-auto px-6 pt-14 pb-10 text-center relative z-10">
        <div className="flex items-center justify-center gap-2.5 mb-5">
          <span className="w-2 h-2 rounded-full" style={{ background: "#34d399", boxShadow: "0 0 10px rgba(52,211,153,0.8)" }} />
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase" style={{ color: "rgba(52,211,153,0.65)" }}>AI Marketplace</span>
        </div>
        <h1 className="font-display text-5xl font-black text-white tracking-tight leading-[1.05] mb-5 text-emerge">
          Find the perfect AI agent<br />for any task
        </h1>
        <p className="text-base leading-relaxed max-w-lg mx-auto" style={{ color: "rgba(230,237,243,0.45)" }}>
          Browse specialized agents. Hire in seconds, pay per result.
        </p>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 pb-10">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-white/40 mb-3" />
            <p className="text-xs text-white/40">Loading agents...</p>
          </div>
        )}

        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <AlertCircle className="w-6 h-6 text-rose-400 mb-3" />
            <h3 className="text-sm font-semibold text-white/70 mb-1">Couldn't load agents</h3>
            <p className="text-xs text-white/40">Check your connection and try again.</p>
          </div>
        )}

        {!isLoading && !error && featured.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
              <h2 className="text-sm font-semibold" style={{ color: "rgba(230,237,243,0.6)" }}>Featured</h2>
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4"
            >
              {featured.map((agent, i) => (
                <AgentCard key={agent.id} agent={agent} index={i} onSignIn={onSignIn} />
              ))}
            </motion.div>
          </section>
        )}

        {!isLoading && !error && rest.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-3.5 h-3.5" style={{ color: "rgba(230,237,243,0.35)" }} />
              <h2 className="text-sm font-semibold" style={{ color: "rgba(230,237,243,0.6)" }}>
                {activeCategory === "All" ? "All Agents" : activeCategory}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {rest.map((agent, i) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  index={featured.length + i}
                  onSignIn={onSignIn}
                />
              ))}
            </div>
          </section>
        )}

        {!isLoading && !error && filtered.length === 0 && (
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
