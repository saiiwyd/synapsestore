import { useEffect, useRef } from "react";
import {
  ClerkProvider,
  SignIn,
  SignUp,
  useClerk,
  useAuth,
} from "@clerk/react";
import { shadcn } from "@clerk/themes";
import {
  Switch,
  Route,
  useLocation,
  Router as WouterRouter,
} from "wouter";
import {
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import {
  useGetMe,
  getGetMeQueryKey,
  useApplyReferral,
  getGetWalletQueryKey,
  getGetReferralQueryKey,
  ApiError,
} from "@workspace/api-client-react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppNav } from "@/components/AppNav";
import { SignInPromptModal } from "@/components/SignInPromptModal";
import { HireDialogHost } from "@/components/HireDialogHost";
import { AuthGateProvider, useAuthGate } from "@/state/AuthGate";
import { Home } from "@/pages/Home";
import { Marketplace } from "@/pages/Marketplace";
import { MyAgents } from "@/pages/MyAgents";
import { Builder } from "@/pages/Builder";
import { Earnings } from "@/pages/Earnings";
import { Pricing } from "@/pages/Pricing";
import { Terminal } from "@/pages/Terminal";
import "@xyflow/react/dist/style.css";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as
  | string
  | undefined;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL as
  | string
  | undefined;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

export type View =
  | "home"
  | "marketplace"
  | "my-agents"
  | "builder"
  | "earnings"
  | "pricing"
  | "terminal";

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#388bfd",
    colorForeground: "#e6edf3",
    colorMutedForeground: "rgba(230,237,243,0.5)",
    colorDanger: "#f43f5e",
    colorBackground: "rgba(13,17,23,0.98)",
    colorInput: "rgba(255,255,255,0.04)",
    colorInputForeground: "#e6edf3",
    colorNeutral: "rgba(255,255,255,0.1)",
    fontFamily:
      '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    borderRadius: "0.875rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox:
      "bg-[rgba(13,17,23,0.98)] rounded-2xl w-[440px] max-w-full overflow-hidden border border-white/10 shadow-[0_0_0_1px_rgba(56,139,253,0.1),0_0_60px_12px_rgba(56,139,253,0.08),0_32px_80px_rgba(0,0,0,0.7)]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer:
      "!shadow-none !border-0 !bg-[rgba(255,255,255,0.02)] !rounded-none",
    headerTitle: "text-white text-xl font-bold tracking-tight",
    headerSubtitle: "text-white/50 text-sm",
    socialButtonsBlockButton:
      "bg-white/[0.04] border border-white/10 hover:bg-white/[0.08]",
    socialButtonsBlockButtonText: "text-white/90 font-medium",
    formFieldLabel: "text-white/60 text-xs font-medium",
    formFieldInput:
      "bg-white/[0.04] border border-white/10 text-white rounded-xl",
    formButtonPrimary:
      "bg-gradient-to-br from-[#388bfd] to-[#7c3aed] hover:opacity-90 text-white font-semibold rounded-xl shadow-[0_0_20px_rgba(56,139,253,0.3)]",
    footerActionLink: "text-[#58a6ff] font-medium",
    footerActionText: "text-white/40",
    dividerText: "text-white/30 text-[11px]",
    dividerLine: "bg-white/[0.06]",
    identityPreviewEditButton: "text-[#58a6ff]",
    formFieldSuccessText: "text-emerald-400",
    alertText: "text-rose-300",
    alert:
      "bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl",
    logoBox: "mb-4",
    logoImage: "w-10 h-10",
    footerAction: "text-center",
    otpCodeFieldInput:
      "bg-white/[0.04] border border-white/10 text-white rounded-xl",
    formFieldRow: "space-y-1.5",
    main: "gap-3",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#0a0c12] px-4 py-10">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
        fallbackRedirectUrl={`${basePath}/marketplace`}
      />
    </div>
  );
}

function SignUpPage() {
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref?.trim()) {
      localStorage.setItem("pendingReferralCode", ref.trim().toUpperCase());
    }
  }, []);

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#0a0c12] px-4 py-10">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
        fallbackRedirectUrl={`${basePath}/marketplace`}
      />
    </div>
  );
}

function EnsureUserBootstrap() {
  const { isSignedIn } = useAuth();
  useGetMe({ query: { queryKey: getGetMeQueryKey(), enabled: !!isSignedIn } });
  return null;
}

function ReferralAutoApply() {
  const { isSignedIn } = useAuth();
  const applyReferral = useApplyReferral();
  const qc = useQueryClient();
  const appliedRef = useRef(false);

  useEffect(() => {
    if (!isSignedIn || appliedRef.current) return;
    const code = localStorage.getItem("pendingReferralCode");
    if (!code) return;
    appliedRef.current = true;
    applyReferral.mutate(
      { data: { code } },
      {
        onSuccess: () => {
          localStorage.removeItem("pendingReferralCode");
          void qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
          void qc.invalidateQueries({ queryKey: getGetWalletQueryKey() });
          void qc.invalidateQueries({ queryKey: getGetReferralQueryKey() });
        },
        onError: (err) => {
          const permanentCodes = ["invalid_code", "already_used", "self_referral"];
          const isPermanent =
            err instanceof ApiError &&
            permanentCodes.includes(
              (err.data as { code?: string } | null)?.code ?? "",
            );
          if (isPermanent) {
            localStorage.removeItem("pendingReferralCode");
          } else {
            // Transient failure — keep code in localStorage for next session retry
            appliedRef.current = false;
          }
        },
      },
    );
  }, [isSignedIn, applyReferral, qc]);

  return null;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function viewFromPath(p: string): View {
  if (p.startsWith("/marketplace")) return "marketplace";
  if (p.startsWith("/my-agents")) return "my-agents";
  if (p.startsWith("/builder")) return "builder";
  if (p.startsWith("/earnings")) return "earnings";
  if (p.startsWith("/pricing")) return "pricing";
  if (p.startsWith("/terminal")) return "terminal";
  return "home";
}

function AppShell() {
  const [location, setLocation] = useLocation();
  const view = viewFromPath(location);
  const isHome = view === "home";
  const { withAuth, requestSignIn } = useAuthGate();

  const navigate = (v: View) => {
    setLocation(v === "home" ? "/" : `/${v}`);
  };

  const goAuth = (mode: "signin" | "signup" = "signin") => {
    requestSignIn({ mode });
  };

  // Click-time auth gate for protected views
  const navigateProtected = (v: View) => {
    if (v === "my-agents" || v === "earnings") {
      withAuth(
        "signin",
        () => navigate(v),
        v === "my-agents"
          ? "Sign in to see the agents you've hired"
          : "Sign in to view your NIT-Coin wallet",
      );
    } else {
      navigate(v);
    }
  };

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden"
      style={{ background: "#0a0c12" }}
    >
      {!isHome && (
        <AppNav
          activeView={view}
          onNavigate={navigateProtected}
          onSignIn={goAuth}
        />
      )}

      <main
        className="flex-1 flex flex-col overflow-hidden"
        style={!isHome ? { paddingTop: "56px" } : {}}
      >
        {view === "home" && (
          <Home onNavigate={navigateProtected} onSignIn={goAuth} />
        )}
        {view === "marketplace" && <Marketplace />}
        {view === "my-agents" && <MyAgents onSignIn={goAuth} />}
        {view === "builder" && <Builder />}
        {view === "earnings" && <Earnings onSignIn={goAuth} />}
        {view === "pricing" && (
          <Pricing onNavigate={navigateProtected} onSignIn={goAuth} />
        )}
        {view === "terminal" && <Terminal />}
      </main>
    </div>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey!}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back to Synapstore",
            subtitle: "Sign in to access your AI agents",
          },
        },
        signUp: {
          start: {
            title: "Create your Synapstore account",
            subtitle: "Get 100 NIT-Coins free to start hiring agents",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <EnsureUserBootstrap />
        <ReferralAutoApply />
        <AuthGateProvider>
          <TooltipProvider>
            <Switch>
              <Route path="/sign-in/*?" component={SignInPage} />
              <Route path="/sign-up/*?" component={SignUpPage} />
              <Route component={AppShell} />
            </Switch>
            <SignInPromptModal />
            <HireDialogHost />
            <Toaster />
          </TooltipProvider>
        </AuthGateProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}
