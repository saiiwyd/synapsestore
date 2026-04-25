import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { SignIn, SignUp } from "@clerk/react";
import { useAuthGate } from "@/state/AuthGate";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export function SignInPromptModal() {
  const { signInRequest, closeSignIn } = useAuthGate();
  const [mode, setMode] = useState<"signin" | "signup">(
    signInRequest?.mode ?? "signin",
  );

  const isOpen = signInRequest !== null;
  const reason = signInRequest?.reason;

  // Sync local mode whenever a fresh request comes in
  if (signInRequest && signInRequest.mode !== mode && reason === signInRequest.reason) {
    // No-op: we keep user toggle, only set on first open
  }

  return (
    <AnimatePresence
      onExitComplete={() => setMode(signInRequest?.mode ?? "signin")}
    >
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[200] flex items-center justify-center px-4 py-8 overflow-y-auto"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={(e) => e.target === e.currentTarget && closeSignIn()}
          role="dialog"
          aria-modal="true"
          aria-label={mode === "signin" ? "Sign in" : "Create account"}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="relative w-full max-w-md"
          >
            <button
              onClick={closeSignIn}
              className="absolute -top-3 -right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/15 text-white/80 hover:text-white transition-all border border-white/15 backdrop-blur-md"
              aria-label="Close sign-in"
            >
              <X className="w-4 h-4" />
            </button>

            {reason && (
              <div
                className="mb-3 mx-1 px-4 py-2.5 rounded-xl text-sm text-center"
                style={{
                  background: "rgba(56,139,253,0.08)",
                  border: "1px solid rgba(56,139,253,0.18)",
                  color: "rgba(230,237,243,0.85)",
                }}
              >
                {reason}
              </div>
            )}

            {mode === "signin" ? (
              <SignIn
                routing="hash"
                signUpUrl={`${basePath}/sign-up`}
              />
            ) : (
              <SignUp
                routing="hash"
                signInUrl={`${basePath}/sign-in`}
              />
            )}

            <div
              className="mt-3 mx-1 px-4 py-2.5 rounded-xl text-xs text-center"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
                color: "rgba(230,237,243,0.55)",
              }}
            >
              {mode === "signin" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    onClick={() => setMode("signup")}
                    className="font-semibold underline-offset-2 hover:underline"
                    style={{ color: "#58a6ff" }}
                  >
                    Create one
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    onClick={() => setMode("signin")}
                    className="font-semibold underline-offset-2 hover:underline"
                    style={{ color: "#58a6ff" }}
                  >
                    Sign in
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
