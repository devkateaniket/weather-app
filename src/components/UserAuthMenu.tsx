import { useState } from "react";
import { Link } from "react-router-dom";
import { LogIn, LogOut, UserRound } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { updateUserProfile } from "@/lib/api";
import { userProfileQueryKey } from "@/hooks/useUserProfileQuery";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { formatFirebaseAuthError } from "@/lib/firebaseAuthErrors";
import { persistLastLocationQuery } from "@/lib/lastLocation";

const SETUP_ENV_LINES = [
  "VITE_FIREBASE_API_KEY=…",
  "VITE_FIREBASE_AUTH_DOMAIN=…",
  "VITE_FIREBASE_PROJECT_ID=…",
  "VITE_FIREBASE_STORAGE_BUCKET=…",
  "VITE_FIREBASE_MESSAGING_SENDER_ID=…",
  "VITE_FIREBASE_APP_ID=…",
];

type Layout = "compact" | "bar";

interface UserAuthMenuProps {
  layout?: Layout;
}

export function UserAuthMenu({ layout = "compact" }: UserAuthMenuProps) {
  const queryClient = useQueryClient();
  const { user, loading, configured, signIn, signUp, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [locationCity, setLocationCity] = useState("");
  const [locationCountry, setLocationCountry] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function openSignIn() {
    if (!configured) {
      setSetupOpen(true);
      return;
    }
    setOpen(true);
  }

  function resetForm() {
    setPassword("");
    setUsername("");
    setLocationCity("");
    setLocationCountry("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Enter email and password");
      return;
    }
    if (mode === "signup") {
      if (!username.trim() || !locationCity.trim() || !locationCountry.trim()) {
        toast.error("Enter your name, city, and country to sign up");
        return;
      }
    }
    setSubmitting(true);
    try {
      if (mode === "signin") {
        await signIn(email, password);
        void queryClient.invalidateQueries({ queryKey: ["user-profile"] });
        toast.success("Signed in");
      } else {
        const cred = await signUp(email, password, username.trim());
        const token = await cred.user.getIdToken(true);
        await updateUserProfile(token, {
          username: username.trim(),
          locationCity: locationCity.trim(),
          locationCountry: locationCountry.trim(),
          alertsEnabled: false,
          savedCities: [],
        });
        persistLastLocationQuery(`${locationCity.trim()}, ${locationCountry.trim()}`);
        await queryClient.refetchQueries({ queryKey: userProfileQueryKey(cred.user.uid) });
        toast.success("Account created");
      }
      setOpen(false);
      resetForm();
    } catch (err) {
      toast.error(formatFirebaseAuthError(err), { duration: 12_000 });
    } finally {
      setSubmitting(false);
    }
  }

  const setupDialog = (
    <Dialog open={setupOpen} onOpenChange={setSetupOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enable sign-in</DialogTitle>
          <DialogDescription>
            The app needs Firebase web config in a <code className="text-foreground">.env</code> file
            at the project root (same values as in Firebase Console → Project settings → Your web app).
            Copy <code className="text-foreground">.env.example</code> to <code className="text-foreground">.env</code>{" "}
            and fill in:
          </DialogDescription>
        </DialogHeader>
        <ul className="text-sm font-mono bg-muted rounded-lg p-3 space-y-1 list-none">
          {SETUP_ENV_LINES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          Then restart <code className="text-foreground">npm run dev</code>. Use the same Firebase project as your
          backend service account, and enable Email/Password under Authentication.
        </p>
        <Button type="button" className="w-full" onClick={() => setSetupOpen(false)}>
          OK
        </Button>
      </DialogContent>
    </Dialog>
  );

  const authDialog = (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === "signin" ? "Sign in" : "Create account"}</DialogTitle>
          <DialogDescription>
            {mode === "signin"
              ? "Sign in with email and password (Firebase Authentication → Email/Password must be enabled)."
              : "Create an account with your name and location. You can change these later on your profile."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="auth-username">Your name</Label>
                <Input
                  id="auth-username"
                  type="text"
                  autoComplete="name"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Display name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="auth-city">City</Label>
                <Input
                  id="auth-city"
                  type="text"
                  autoComplete="address-level2"
                  value={locationCity}
                  onChange={(e) => setLocationCity(e.target.value)}
                  placeholder="e.g. Mumbai"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="auth-country">Country</Label>
                <Input
                  id="auth-country"
                  type="text"
                  autoComplete="country-name"
                  value={locationCountry}
                  onChange={(e) => setLocationCountry(e.target.value)}
                  placeholder="e.g. India"
                />
              </div>
            </>
          )}
          <div className="space-y-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="auth-password">Password</Label>
            <Input
              id="auth-password"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center">
            <button
              type="button"
              className="text-sm text-primary hover:underline text-left"
              onClick={() => setMode((m) => (m === "signin" ? "signup" : "signin"))}
            >
              {mode === "signin" ? "Need an account? Sign up" : "Have an account? Sign in"}
            </button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Please wait…" : mode === "signin" ? "Sign in" : "Sign up"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );

  if (loading) {
    if (layout === "bar") {
      return (
        <div className="w-full h-11 rounded-xl bg-muted animate-pulse" aria-hidden />
      );
    }
    return <div className="w-9 h-9 rounded-xl bg-muted animate-pulse shrink-0" aria-hidden />;
  }

  if (user) {
    const label = user.email?.split("@")[0] ?? "Account";
    if (layout === "bar") {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left",
                "glass-card border border-primary/20 hover:border-primary/40 transition-colors",
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg weather-gradient text-xs font-bold text-primary-foreground uppercase">
                  {label.slice(0, 2)}
                </span>
                <span className="text-sm font-medium truncate">{user.email}</span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem asChild>
              <Link to="/profile" className="cursor-pointer">
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={async () => {
                await signOut();
                toast.success("Signed out");
              }}
              className="cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="w-9 h-9 rounded-xl weather-gradient flex items-center justify-center outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring shrink-0"
            title={user.email ?? "Account"}
          >
            <span className="text-xs font-bold text-primary-foreground uppercase">
              {label.slice(0, 2)}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <div className="px-2 py-1.5 text-sm text-muted-foreground truncate">{user.email}</div>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/profile" className="cursor-pointer">
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={async () => {
              await signOut();
              toast.success("Signed out");
            }}
            className="cursor-pointer"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  if (layout === "bar") {
    return (
      <>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Account</p>
          <button
            type="button"
            onClick={openSignIn}
            className={cn(
              "w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold",
              "weather-gradient text-primary-foreground shadow-sm hover:opacity-95 transition-opacity",
            )}
          >
            {configured ? <LogIn size={18} /> : <UserRound size={18} />}
            {configured ? "Sign in" : "Set up sign-in"}
          </button>
          {!configured && (
            <p className="text-[11px] text-muted-foreground leading-snug">
              Add Firebase keys to <span className="font-mono text-foreground">.env</span> to enable login.
            </p>
          )}
        </div>
        {setupDialog}
        {authDialog}
      </>
    );
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0 gap-1.5 h-9 px-2.5 sm:px-3 border-primary/30 bg-background/50"
        onClick={openSignIn}
        title={configured ? "Sign in" : "Set up sign-in"}
      >
        {configured ? <LogIn size={16} /> : <UserRound size={16} />}
        <span className="hidden sm:inline">{configured ? "Sign in" : "Account"}</span>
      </Button>
      {setupDialog}
      {authDialog}
    </>
  );
}
