import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import apiFetch from "@/lib/apiFetch";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { getBackendUrl } from "@/lib/backendUrl";

const backend = getBackendUrl();
 

export default function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const auth = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch(`${backend}/users/login`, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        if (data.token) {
          auth.login(data.token, data.user || null);
        }
        toast({ title: "Signed in", description: "You're all set." });
        navigate("/");
      } else {
        const msg = data?.message || data?.error || res.statusText || "Check your email and password, then try again.";
        toast({ title: "Couldn't sign in", description: String(msg) });
      }
    } catch (err) {
      toast({ title: "Couldn't reach the sign-in service", description: "Check your connection and try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="pt-28 pb-12 flex items-start">
        <div className="mx-auto w-full max-w-md px-4 py-12">
          <Card className="p-7">
            <h2 className="text-2xl font-extrabold text-foreground mb-2">Sign in</h2>
            <p className="text-sm text-muted-foreground mb-6">Use your email and password to continue.</p>

            {auth.isAuthenticated && (
              <div className="mb-4 p-3 border rounded">
                <div className="text-sm">Signed in as <strong>{auth.user?.username || auth.user?.email || 'You'}</strong></div>
                <div className="mt-2 flex gap-2">
                  <Button variant="ghost" onClick={() => auth.logout()}>Sign out</Button>
                  <Button variant="outline" onClick={() => { localStorage.removeItem('token'); window.location.reload(); }}>Clear saved sign-in</Button>
                </div>
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <Label>Email</Label>
                <Input className="transition-shadow duration-200 focus:shadow-md text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div>
                <Label>Password</Label>
                <Input className="transition-shadow duration-200 focus:shadow-md text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>

              <div className="flex flex-col items-stretch gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <Button type="submit" variant="primary" disabled={loading}>Sign in</Button>
                <Button asChild variant="ghost"><a href="/signup">Create account</a></Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
