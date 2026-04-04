import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Users, Zap, TrendingUp } from "lucide-react";
import { HireModal } from "./HireModal";

export interface Agent {
  id: string;
  name: string;
  description: string;
  category: string;
  rating: number;
  reviews: number;
  users: string;
  price: string;
  icon: string;
  color: string;
  glow: string;
  tags: string[];
  featured?: boolean;
}

interface AgentCardProps {
  agent: Agent;
  index: number;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3 h-3 ${
            star <= Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-white/20"
          }`}
        />
      ))}
      <span className="text-xs text-white/50 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

export function AgentCard({ agent, index }: AgentCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.06, ease: [0.23, 1, 0.32, 1] }}
        whileHover={{
          y: -6,
          transition: { duration: 0.2, ease: "easeOut" },
        }}
        className="group relative rounded-2xl overflow-hidden cursor-pointer"
        style={{
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(255, 255, 255, 0.07)",
          backdropFilter: "blur(12px)",
        }}
      >
        <motion.div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at 50% 0%, ${agent.glow}15 0%, transparent 70%)`,
          }}
        />

        {agent.featured && (
          <div className="absolute top-3 right-3 z-10">
            <div
              className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(56, 139, 253, 0.15)",
                border: "1px solid rgba(56, 139, 253, 0.3)",
                color: "#58a6ff",
              }}
            >
              <TrendingUp className="w-2.5 h-2.5" />
              HOT
            </div>
          </div>
        )}

        <div className="p-5">
          <div className="flex items-start gap-3 mb-4">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
              style={{
                background: `linear-gradient(135deg, ${agent.color}30, ${agent.color}10)`,
                border: `1px solid ${agent.color}30`,
                boxShadow: `0 0 15px ${agent.color}20`,
              }}
            >
              {agent.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white text-sm leading-tight">{agent.name}</h3>
              <span
                className="text-[10px] font-medium px-2 py-0.5 rounded-full mt-1 inline-block"
                style={{
                  background: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  color: "rgba(255, 255, 255, 0.45)",
                }}
              >
                {agent.category}
              </span>
            </div>
          </div>

          <p className="text-xs text-white/50 leading-relaxed mb-4 line-clamp-2">
            {agent.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {agent.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-md"
                style={{
                  background: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  color: "rgba(255, 255, 255, 0.35)",
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between mb-4">
            <StarRating rating={agent.rating} />
            <div className="flex items-center gap-1 text-[10px] text-white/35">
              <Users className="w-3 h-3" />
              {agent.users}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-lg font-bold text-white">{agent.price}</span>
              <span className="text-[10px] text-white/35 ml-1">/task</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg text-white transition-all"
              style={{
                background: `linear-gradient(135deg, ${agent.color}90, ${agent.color}60)`,
                border: `1px solid ${agent.color}50`,
                boxShadow: `0 0 12px ${agent.color}25`,
              }}
            >
              <Zap className="w-3 h-3" />
              Hire
            </motion.button>
          </div>
        </div>

        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 0 1px ${agent.color}20`,
          }}
        />
      </motion.div>

      <HireModal
        agent={agent}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
