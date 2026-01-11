import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import apiFetch from "@/lib/apiFetch";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
const backend = import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? process.env.BACKEND ?? 'http://localhost:5001';
 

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
          auth.login(data.token);
        }
        toast({ title: "Signed in", description: "Welcome back." });
        navigate("/");
      } else {
        const msg = data?.message || data?.error || res.statusText || "Login failed";
        toast({ title: "Login error", description: String(msg) });
      }
    } catch (err) {
      toast({ title: "Network error", description: String(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen from-gray-50 to-white dark:from-slate-900 dark:via-black dark:to-slate-800">
      <div className="pt-28 pb-12 flex items-start">
        <div className="mx-auto w-full max-w-md px-4 py-12">
          <Card className="p-6 shadow-lg transform transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:bg-slate-900 dark:shadow-xl">
            <h2 className="text-2xl font-extrabold text-foreground mb-2">Sign in</h2>
            <p className="text-sm text-muted-foreground mb-6">Welcome back — sign in to your account</p>

            {auth.isAuthenticated && (
              <div className="mb-4 p-3 border rounded">
                <div className="text-sm">Signed in as <strong>{auth.user?.username || auth.user?.email || 'You'}</strong></div>
                <div className="mt-2 flex gap-2">
                  <Button variant="ghost" onClick={() => auth.logout()}>Logout</Button>
                  <Button variant="outline" onClick={() => { localStorage.removeItem('token'); window.location.reload(); }}>Clear token</Button>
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

              <div className="flex items-center justify-between pt-2">
                <Button type="submit" variant="primary" disabled={loading} className="transform transition-transform duration-150 hover:scale-105">Sign in</Button>
                <Button asChild variant="ghost"><a href="/signup">Create account</a></Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
