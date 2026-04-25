import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useClerk } from "@clerk/react";

type Mode = "signin" | "signup";

interface SignInRequest {
  mode: Mode;
  reason?: string;
  /** Runs after the user is signed in (via modal or via dedicated page) */
  onSuccess?: () => void;
}

export interface HirePrefill {
  task?: string;
  context?: string;
}

interface AuthGateState {
  signInRequest: SignInRequest | null;
  hireAgentId: string | null;
  hirePrefill: HirePrefill | null;
  /** Open the sign-in modal. If user is already signed-in, runs onSuccess immediately. */
  requestSignIn: (req: SignInRequest) => void;
  closeSignIn: () => void;
  /** Open the hire-agent modal for the given agentId, optionally pre-filling task/context */
  openHire: (agentId: string, prefill?: HirePrefill) => void;
  closeHire: () => void;
  /** Convenience: if signed in run action, else open modal that runs action after sign-in */
  withAuth: (mode: Mode, action: () => void, reason?: string) => void;
}

const AuthGateContext = createContext<AuthGateState | null>(null);

export function useAuthGate(): AuthGateState {
  const ctx = useContext(AuthGateContext);
  if (!ctx) throw new Error("useAuthGate must be used inside <AuthGateProvider>");
  return ctx;
}

export function AuthGateProvider({ children }: { children: ReactNode }) {
  const { addListener, user } = useClerk();
  const [signInRequest, setSignInRequest] = useState<SignInRequest | null>(null);
  const [hireAgentId, setHireAgentId] = useState<string | null>(null);
  const [hirePrefill, setHirePrefill] = useState<HirePrefill | null>(null);

  // Pending action that should fire on next sign-in transition
  const pendingActionRef = useRef<(() => void) | null>(null);
  const prevUserIdRef = useRef<string | null | undefined>(user?.id ?? null);

  useEffect(() => {
    const unsubscribe = addListener(({ user: u }) => {
      const id = u?.id ?? null;
      const prev = prevUserIdRef.current;
      // Transition: signed-out → signed-in. Always close the modal; replay
      // any pending action that was queued while the user was signed-out.
      if (!prev && id) {
        const action = pendingActionRef.current;
        pendingActionRef.current = null;
        setSignInRequest(null);
        if (action) {
          // Defer so the modal can fully unmount before the action fires
          setTimeout(action, 50);
        }
      }
      prevUserIdRef.current = id;
    });
    return unsubscribe;
  }, [addListener]);

  const requestSignIn = useCallback(
    (req: SignInRequest) => {
      // If user is already signed in, run the action immediately and skip the modal
      if (user) {
        req.onSuccess?.();
        return;
      }
      pendingActionRef.current = req.onSuccess ?? null;
      setSignInRequest(req);
    },
    [user],
  );

  const closeSignIn = useCallback(() => {
    pendingActionRef.current = null;
    setSignInRequest(null);
  }, []);

  const openHire = useCallback((agentId: string, prefill?: HirePrefill) => {
    setHireAgentId(agentId);
    setHirePrefill(prefill ?? null);
  }, []);

  const closeHire = useCallback(() => {
    setHireAgentId(null);
    setHirePrefill(null);
  }, []);

  const withAuth = useCallback(
    (mode: Mode, action: () => void, reason?: string) => {
      if (user) {
        action();
        return;
      }
      pendingActionRef.current = action;
      setSignInRequest({ mode, reason, onSuccess: action });
    },
    [user],
  );

  const value = useMemo<AuthGateState>(
    () => ({
      signInRequest,
      hireAgentId,
      hirePrefill,
      requestSignIn,
      closeSignIn,
      openHire,
      closeHire,
      withAuth,
    }),
    [signInRequest, hireAgentId, hirePrefill, requestSignIn, closeSignIn, openHire, closeHire, withAuth],
  );

  return <AuthGateContext.Provider value={value}>{children}</AuthGateContext.Provider>;
}
