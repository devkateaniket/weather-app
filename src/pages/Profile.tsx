import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { updateUserProfile } from "@/lib/api";
import { userProfileQueryKey, useUserProfileQuery } from "@/hooks/useUserProfileQuery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import {
  looksLikeNumericCoordinate,
  looksLikeLatLonQuery,
  parseLocationQuery,
  readLastLocationQuery,
  readResolvedPlace,
} from "@/lib/lastLocation";

const Profile = () => {
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isLoading, isError } = useUserProfileQuery();

  const [username, setUsername] = useState("");
  const [locationCity, setLocationCity] = useState("");
  const [locationCountry, setLocationCountry] = useState("");
  const [alertsEnabled, setAlertsEnabled] = useState(false);

  useEffect(() => {
    if (!profile || !user) return;
    const fromApi = (v: string | null | undefined) => (typeof v === "string" ? v : "").trim();
    setUsername(fromApi(profile.username) || (user.displayName ?? "").trim());

    let city = fromApi(profile.locationCity);
    let country = fromApi(profile.locationCountry);
    if (looksLikeNumericCoordinate(city)) city = "";
    if (looksLikeNumericCoordinate(country)) country = "";

    const resolved = readResolvedPlace();
    if (resolved) {
      if (!city) city = resolved.city;
      if (!country) country = resolved.country;
    }

    const last = readLastLocationQuery("");
    if ((!city || !country) && last && !looksLikeLatLonQuery(last)) {
      const parsed = parseLocationQuery(last);
      if (!city) city = parsed.city;
      if (!country) country = parsed.country;
    }
    setLocationCity(city);
    setLocationCountry(country);

    setAlertsEnabled(Boolean(profile.alertsEnabled));
  }, [profile, user]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const token = await user!.getIdToken();
      return updateUserProfile(token, {
        username: username.trim(),
        locationCity: locationCity.trim(),
        locationCountry: locationCountry.trim(),
        alertsEnabled,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userProfileQueryKey(user?.uid) });
      void queryClient.invalidateQueries({ queryKey: ["profile-location-alerts"] });
      toast.success("Profile saved");
    },
    onError: (e: Error) => toast.error(e.message || "Could not save profile"),
  });

  async function requestBrowserNotifications() {
    if (typeof Notification === "undefined") {
      toast.error("This browser does not support notifications.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      toast.success("Browser notifications enabled");
    } else if (perm === "denied") {
      toast.error("Notifications blocked. Enable them in your browser settings.");
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-primary" size={28} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background p-6 max-w-lg mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-primary hover:underline mb-6">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground mt-2">Sign in from the dashboard to manage your profile.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-lg mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-primary hover:underline mb-6">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <h1 className="text-2xl font-bold text-foreground">Your profile</h1>
        <p className="text-sm text-muted-foreground mt-1 mb-6">{user.email}</p>

        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground text-sm py-8">
            <Loader2 className="animate-spin" size={18} /> Loading profile…
          </div>
        )}

        {isError && (
          <p className="text-destructive text-sm py-4">Could not load your profile. Is the API running?</p>
        )}

        {!isLoading && !isError && (
          <form
            className="space-y-6 glass-card rounded-2xl p-6"
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="profile-username">Display name</Label>
              <Input
                id="profile-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="How we greet you"
                autoComplete="nickname"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-city">City</Label>
              <Input
                id="profile-city"
                value={locationCity}
                onChange={(e) => setLocationCity(e.target.value)}
                placeholder="e.g. Mumbai"
                autoComplete="address-level2"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-country">Country</Label>
              <Input
                id="profile-country"
                value={locationCountry}
                onChange={(e) => setLocationCountry(e.target.value)}
                placeholder="e.g. India"
                autoComplete="country-name"
              />
            </div>

            <div className="rounded-xl border border-border p-4 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Alert notifications</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    When on, we can show browser notifications for severe weather alerts at your profile location.
                  </p>
                </div>
                <Switch
                  checked={alertsEnabled}
                  onCheckedChange={(v) => setAlertsEnabled(v)}
                  aria-label="Enable alert notifications"
                />
              </div>
              <Button type="button" variant="secondary" className="w-full" onClick={requestBrowserNotifications}>
                Enable notifications in this browser
              </Button>
              {typeof Notification !== "undefined" && (
                <p className="text-[11px] text-muted-foreground">
                  Browser permission:{" "}
                  <span className="text-foreground font-medium">{Notification.permission}</span>
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={16} /> Saving…
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Profile;
