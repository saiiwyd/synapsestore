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
            star <= Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-white/15"
          }`}
        />
      ))}
      <span className="text-xs text-white/40 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

export function AgentCard({ agent, index }: AgentCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.06, ease: [0.23, 1, 0.32, 1] }}
        whileHover={{ y: -6, transition: { duration: 0.22, ease: "easeOut" } }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        className="group relative rounded-2xl overflow-hidden cursor-pointer"
        style={{
          background: "rgba(255, 255, 255, 0.03)",
          border: isHovered
            ? `1px solid ${agent.color}40`
            : "1px solid rgba(255, 255, 255, 0.07)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          boxShadow: isHovered
            ? `0 0 0 1px ${agent.color}15, 0 16px 48px rgba(0,0,0,0.5), 0 0 80px ${agent.color}12, inset 0 1px 0 rgba(255,255,255,0.06)`
            : "0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04)",
          transition: "border-color 0.25s, box-shadow 0.25s",
        }}
      >
        {/* Top shimmer line */}
        <div
          className="absolute inset-x-0 top-0 h-px"
          style={{
            background: isHovered
              ? `linear-gradient(90deg, transparent, ${agent.color}60, transparent)`
              : "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)",
            transition: "background 0.3s",
          }}
        />

        {/* Background radial glow on hover */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          animate={{
            opacity: isHovered ? 1 : 0,
          }}
          transition={{ duration: 0.3 }}
          style={{
            background: `radial-gradient(ellipse at 50% 0%, ${agent.glow}18 0%, transparent 65%)`,
          }}
        />

        {/* Featured badge */}
        {agent.featured && (
          <div className="absolute top-3 right-3 z-10">
            <div
              className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{
                background: "rgba(56,139,253,0.12)",
                border: "1px solid rgba(56,139,253,0.3)",
                color: "#79c0ff",
                boxShadow: "0 0 10px rgba(56,139,253,0.15)",
              }}
            >
              <TrendingUp className="w-2.5 h-2.5" />
              HOT
            </div>
          </div>
        )}

        <div className="p-5 relative z-10">
          {/* Header */}
          <div className="flex items-start gap-3 mb-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${agent.color}22, ${agent.color}08)`,
                border: `1px solid ${agent.color}28`,
                boxShadow: `0 0 20px ${agent.color}20, inset 0 1px 0 ${agent.color}15`,
              }}
            >
              {agent.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-white text-sm leading-tight mb-1">{agent.name}</h3>
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  color: "rgba(255,255,255,0.4)",
                }}
              >
                {agent.category}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs text-white/45 leading-relaxed mb-4 line-clamp-2">
            {agent.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {agent.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-md"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.3)",
                }}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Rating + users */}
          <div className="flex items-center justify-between mb-4">
            <StarRating rating={agent.rating} />
            <div className="flex items-center gap-1 text-[10px] text-white/30">
              <Users className="w-3 h-3" />
              {agent.users}
            </div>
          </div>

          {/* Price + Hire */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xl font-black text-white">{agent.price}</span>
              <span className="text-xs text-white/30 ml-1">NIT/task</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl text-white transition-all"
              style={{
                background: `linear-gradient(135deg, ${agent.color}cc, ${agent.color}88)`,
                border: `1px solid ${agent.color}50`,
                boxShadow: `0 0 16px ${agent.color}30, inset 0 1px 0 rgba(255,255,255,0.15)`,
              }}
            >
              <Zap className="w-3 h-3" />
              Hire
            </motion.button>
          </div>
        </div>
      </motion.div>

      <HireModal
        agent={agent}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
