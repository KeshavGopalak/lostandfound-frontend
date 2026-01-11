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
 
export default function SignUp() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const auth = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch(`${backend}/users/register`, {
        method: "POST",
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        toast({ title: "Account created", description: "You are signed up." });
        // auto-login if token returned
        if (data.token) {
          auth.login(data.token);
          navigate("/");
        } else {
          navigate("/signin");
        }
      } else {
        const msg = data?.message || data?.error || res.statusText || "Signup failed";
        toast({ title: "Signup error", description: String(msg) });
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
            <h2 className="text-2xl font-extrabold text-foreground mb-2">Create an account</h2>
            <p className="text-sm text-muted-foreground mb-6">Join Lost & Found to report items and claim yours.</p>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <Label>Username</Label>
                <Input className="transition-shadow duration-200 focus:shadow-md text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>

              <div>
                <Label>Email</Label>
                <Input type="email" className="text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>

              <div>
                <Label>Password</Label>
                <Input className="transition-shadow duration-200 focus:shadow-md text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="submit" variant="primary" disabled={loading} className="transform transition-transform duration-150 hover:scale-105">Create account</Button>
                <Button asChild variant="ghost"><a href="/signin">Already have an account?</a></Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
