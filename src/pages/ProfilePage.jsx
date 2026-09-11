import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { Camera, UserCircle2, ShieldCheck, Mail, Phone, BookOpen } from "lucide-react";

const backend = (import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? "http://localhost:5001").replace(/\/$/, "");

const defaultProfile = {
  username: "",
  email: "",
  phone: "",
  bio: "",
  major: "",
  avatar: "",
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [profile, setProfile] = useState(defaultProfile);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!auth.isAuthenticated) {
      navigate("/signin");
      return;
    }

    let cancelled = false;

    const getProfile = async () => {
      try {
        const token = auth.token || localStorage.getItem("token");
        const res = await fetch(`${backend}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const text = await res.text();
        let data = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          throw new Error("The profile endpoint returned HTML instead of JSON.");
        }
        if (!res.ok) throw new Error(data.message || "Failed to load profile");
        const user = data.user || {};
        const nextProfile = {
          username: user.username || "",
          email: user.email || "",
          phone: user.phone || "",
          bio: user.bio || "",
          major: user.major || "",
          avatar: user.avatar || "",
        };
        if (!cancelled) {
          setProfile(nextProfile);
          auth.setProfile?.(nextProfile);
        }
      } catch (err) {
        const fallback = {
          username: auth.user?.username || "",
          email: auth.user?.email || "",
          phone: "",
          bio: "",
          major: "",
          avatar: "",
        };
        if (!cancelled) {
          setProfile(fallback);
          auth.setProfile?.(fallback);
        }
      }
    };

    getProfile();

    return () => {
      cancelled = true;
    };
  }, [auth.isAuthenticated, auth.token, auth.user, auth.setProfile, navigate]);

  const derivedDisplay = useMemo(() => {
    return {
      initials: (profile.username || profile.email || "U")
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };
  }, [profile]);

  const handleChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {

    setIsSaving(true);
    try {
      const token = auth.token || localStorage.getItem("token");
      const res = await fetch(`${backend}/users/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });
      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error("The profile update endpoint returned an invalid response.");
      }
      if (!res.ok) throw new Error(data.message || data.error || "Failed to update profile");
      auth.setProfile?.(profile);
      toast({ title: "Profile updated", description: "Your details were saved successfully." });
    } catch (err) {
      toast({ title: "Update failed", description: String(err.message || err) });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-28 pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Profile</h1>
          <p className="mt-2 text-muted-foreground">Your account details and public identity.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <Card className="overflow-hidden border-border/80 bg-card/80 p-6 shadow-[0_24px_80px_-30px_rgba(15,23,42,0.55)] backdrop-blur-xl dark:shadow-[0_28px_90px_-20px_rgba(0,0,0,0.65)]">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="Profile" className="h-28 w-28 rounded-full object-cover ring-4 ring-primary/20" />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-3xl font-bold text-primary-foreground ring-4 ring-primary/20">
                    {derivedDisplay.initials}
                  </div>
                )}
                <label className="absolute -bottom-1 -right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground shadow-lg transition hover:scale-105">
                  <Camera className="h-4 w-4" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        setProfile((prev) => ({ ...prev, avatar: String(reader.result || "") }));
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>

              <h2 className="text-2xl font-bold text-foreground">{profile.username || "Your name"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{profile.email || "No email added"}</p>

              <div className="mt-5 w-full space-y-3 rounded-2xl border border-border bg-secondary/60 p-4 text-left">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Mail className="h-4 w-4 text-primary" />
                  <span className="text-sm">{profile.email || "No email"}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Phone className="h-4 w-4 text-primary" />
                  <span className="text-sm">{profile.phone || "No phone number"}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span className="text-sm">{profile.major || "No major listed"}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="border-border/80 bg-card/80 p-6 shadow-[0_24px_80px_-30px_rgba(15,23,42,0.55)] backdrop-blur-xl dark:shadow-[0_28px_90px_-20px_rgba(0,0,0,0.65)]">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <UserCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground">Account details</h3>
                <p className="text-sm text-muted-foreground">Keep your profile current and easy to recognize.</p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" value={profile.username} onChange={(e) => handleChange("username", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={profile.email} onChange={(e) => handleChange("email", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={profile.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="(555) 123-4567" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="major">Major</Label>
                <Input id="major" value={profile.major} onChange={(e) => handleChange("major", e.target.value)} placeholder="Computer Science" />
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" value={profile.bio} onChange={(e) => handleChange("bio", e.target.value)} rows={4} placeholder="Tell people about yourself..." />
            </div>

            <div className="mt-6 rounded-2xl border border-border bg-secondary/60 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Save your changes
              </div>

              <Button
                variant="premium"
                className="w-full"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save profile"}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
