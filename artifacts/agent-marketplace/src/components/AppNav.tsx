import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Bell, Store, Bot, Wrench,
  Coins, Tag, Menu, X, Terminal as TerminalIcon,
} from "lucide-react";
import { useAuth, UserButton } from "@clerk/react";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";

export type View = "home" | "marketplace" | "my-agents" | "builder" | "earnings" | "pricing" | "terminal";

interface AppNavProps {
  activeView: View;
  onNavigate: (v: View) => void;
  onSignIn: (mode?: "signin" | "signup") => void;
}

const NAV_LINKS: { label: string; view: View; icon: React.ElementType }[] = [
  { label: "Marketplace", view: "marketplace", icon: Store        },
  { label: "My Agents",   view: "my-agents",   icon: Bot          },
  { label: "Builder",     view: "builder",     icon: Wrench       },
  { label: "Terminal",    view: "terminal",    icon: TerminalIcon },
  { label: "Earnings",    view: "earnings",    icon: Coins        },
  { label: "Pricing",     view: "pricing",     icon: Tag          },
];

function NitBalance({ onClick, mobile }: { onClick: () => void; mobile?: boolean }) {
  const { isSignedIn } = useAuth();
  const { data: me } = useGetMe({ query: { queryKey: getGetMeQueryKey(), enabled: !!isSignedIn } });
  const balance = me?.balance;

  const display = isSignedIn
    ? balance?.toLocaleString() ?? "—"
    : "1,000";

  return (
    <button
      onClick={onClick}
      className={`flex items-center ${mobile ? "gap-1 px-2 py-1" : "gap-1.5 px-2.5 py-1.5"} rounded-lg transition-all hover:opacity-90`}
      style={{
        background: "rgba(245,158,11,0.08)",
        border: "1px solid rgba(245,158,11,0.15)",
      }}
      title={isSignedIn ? "Your NIT-Coin balance" : "Sign up to claim 1,000 NIT free"}
    >
      <div
        className={`${mobile ? "w-3.5 h-3.5 text-[8px]" : "w-4 h-4 text-[9px]"} rounded-md flex items-center justify-center font-black text-white`}
        style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)" }}
      >
        N
      </div>
      <span className={`${mobile ? "text-[11px]" : "text-xs"} font-bold`} style={{ color: "#f59e0b" }}>
        {display}
      </span>
    </button>
  );
}

export function AppNav({ activeView, onNavigate, onSignIn }: AppNavProps) {
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isSignedIn, isLoaded } = useAuth();

  const handleNav = (v: View) => {
    onNavigate(v);
    setMobileOpen(false);
  };

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: "rgba(10,12,18,0.97)",
          backdropFilter: "blur(28px) saturate(180%)",
          WebkitBackdropFilter: "blur(28px) saturate(180%)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          boxShadow: "0 1px 0 rgba(56,139,253,0.04), 0 8px 32px rgba(0,0,0,0.4)",
        }}
      >
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <button
            onClick={() => handleNav("home")}
            className="flex items-center gap-2 shrink-0 group"
          >
            <img
              src={`${import.meta.env.BASE_URL}synapstore-logo-nobg.png`}
              alt="Synapstore"
              className="object-contain transition-all group-hover:scale-105"
              style={{ height: 38, filter: "invert(1) brightness(1.25) drop-shadow(0 0 10px rgba(56,139,253,0.65))", imageRendering: "crisp-edges" }}
            />
          </button>

          <div className="hidden md:block w-px h-5 shrink-0" style={{ background: "rgba(255,255,255,0.08)" }} />

          <nav className="hidden md:flex items-center gap-0.5 flex-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeView === link.view;
              const Icon = link.icon;
              return (
                <button
                  key={link.view}
                  onClick={() => handleNav(link.view)}
                  className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-all duration-150"
                  style={{
                    color: isActive ? "#e6edf3" : "rgba(230,237,243,0.55)",
                    background: isActive ? "rgba(255,255,255,0.07)" : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.color = "#e6edf3";
                      (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      (e.currentTarget as HTMLElement).style.color = "rgba(230,237,243,0.55)";
                      (e.currentTarget as HTMLElement).style.background = "transparent";
                    }
                  }}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="app-nav-indicator"
                      className="absolute inset-x-2 -bottom-[9px] h-px"
                      style={{ background: "linear-gradient(90deg, transparent, #388bfd, transparent)" }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0 ml-auto">
            <div
              className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] transition-all"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "rgba(110,118,129,0.75)",
                minWidth: 180,
              }}
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="flex-1 bg-transparent text-[13px] outline-none"
                style={{ color: "rgba(230,237,243,0.7)" }}
              />
              <kbd
                className="text-[10px] px-1.5 py-0.5 rounded shrink-0"
                style={{
                  background: "rgba(48,54,61,0.7)",
                  color: "rgba(110,118,129,0.7)",
                  border: "1px solid rgba(48,54,61,0.9)",
                }}
              >
                /
              </kbd>
            </div>

            <NitBalance onClick={() => handleNav("earnings")} />

            {isSignedIn && (
              <button
                className="w-8 h-8 flex items-center justify-center rounded-lg transition-all hover:bg-white/5 relative"
                style={{ color: "rgba(230,237,243,0.5)" }}
              >
                <Bell className="w-4 h-4" />
                <span
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                  style={{ background: "#388bfd", boxShadow: "0 0 6px rgba(56,139,253,0.8)" }}
                />
              </button>
            )}

            {isLoaded && isSignedIn ? (
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-7 h-7 rounded-full",
                    userButtonPopoverCard:
                      "!bg-[rgba(13,17,23,0.98)] !border !border-white/10 !shadow-2xl !text-white",
                    userButtonPopoverActionButton: "!text-white/80 hover:!bg-white/5",
                    userButtonPopoverActionButtonText: "!text-white/80",
                    userButtonPopoverFooter: "!bg-transparent",
                  },
                }}
              />
            ) : isLoaded ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onSignIn("signin")}
                  className="px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all hover:bg-white/5"
                  style={{ color: "rgba(230,237,243,0.7)" }}
                >
                  Sign in
                </button>
                <button
                  onClick={() => onSignIn("signup")}
                  className="px-3 py-1.5 rounded-lg text-[13px] font-semibold text-white transition-all"
                  style={{
                    background: "linear-gradient(135deg,#388bfd,#7c3aed)",
                    boxShadow: "0 0 14px rgba(56,139,253,0.3)",
                  }}
                >
                  Sign up
                </button>
              </div>
            ) : (
              <div className="w-7 h-7 rounded-full bg-white/5" />
            )}
          </div>

          <div className="flex md:hidden items-center gap-2 ml-auto shrink-0">
            <NitBalance onClick={() => handleNav("earnings")} mobile />

            {isLoaded && isSignedIn && (
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8 rounded-full",
                  },
                }}
              />
            )}

            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="w-9 h-9 flex items-center justify-center rounded-lg transition-all"
              style={{
                color: "rgba(230,237,243,0.8)",
                background: mobileOpen ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              {mobileOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 md:hidden"
              style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
              onClick={() => setMobileOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="fixed top-14 left-0 right-0 z-40 md:hidden"
              style={{
                background: "rgba(10,12,18,0.98)",
                backdropFilter: "blur(36px) saturate(180%)",
                borderBottom: "1px solid rgba(56,139,253,0.1)",
                boxShadow: "0 16px 48px rgba(0,0,0,0.7)",
              }}
            >
              <div className="px-4 py-3">
                <div
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg mb-3"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.07)" }}
                >
                  <Search className="w-4 h-4 shrink-0" style={{ color: "rgba(110,118,129,0.7)" }} />
                  <input
                    type="text"
                    placeholder="Search agents, tasks..."
                    className="flex-1 bg-transparent text-[14px] outline-none"
                    style={{ color: "rgba(230,237,243,0.8)" }}
                  />
                </div>

                <div className="space-y-0.5">
                  {NAV_LINKS.map((link) => {
                    const isActive = activeView === link.view;
                    const Icon = link.icon;
                    return (
                      <button
                        key={link.view}
                        onClick={() => handleNav(link.view)}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[14px] font-medium transition-all duration-150"
                        style={{
                          color: isActive ? "#e6edf3" : "rgba(230,237,243,0.6)",
                          background: isActive ? "rgba(56,139,253,0.1)" : "transparent",
                          borderLeft: isActive ? "2px solid #388bfd" : "2px solid transparent",
                        }}
                      >
                        <Icon className="w-4.5 h-4.5 shrink-0" style={{ color: isActive ? "#388bfd" : "rgba(110,118,129,0.7)" }} />
                        {link.label}
                        {isActive && (
                          <span
                            className="ml-auto text-[11px] px-2 py-0.5 rounded-full font-semibold"
                            style={{ background: "rgba(56,139,253,0.15)", color: "#79c0ff" }}
                          >
                            Active
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {!isSignedIn && (
                  <div className="mt-3 pt-3 flex gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <button
                      onClick={() => { onSignIn("signin"); setMobileOpen(false); }}
                      className="flex-1 py-2.5 rounded-lg text-[14px] font-medium text-center transition-all"
                      style={{ color: "rgba(230,237,243,0.75)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                    >
                      Sign in
                    </button>
                    <button
                      onClick={() => { onSignIn("signup"); setMobileOpen(false); }}
                      className="flex-1 py-2.5 rounded-lg text-[14px] font-semibold text-center text-white transition-all"
                      style={{ background: "linear-gradient(135deg,#388bfd,#7c3aed)", boxShadow: "0 0 24px rgba(56,139,253,0.3)" }}
                    >
                      Sign up free
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
