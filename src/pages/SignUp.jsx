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
        toast({ title: "Account created", description: "You're all set." });
        if (data.token) {
          auth.login(data.token, data.user || null);
          navigate("/");
        } else {
          navigate("/signin");
        }
      } else {
        const msg = data?.message || data?.error || res.statusText || "Check your details and try again.";
        toast({ title: "Couldn't create account", description: String(msg) });
      }
    } catch (err) {
      toast({ title: "Couldn't reach the sign-up service", description: "Check your connection and try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="pt-28 pb-12 flex items-start">
        <div className="mx-auto w-full max-w-md px-4 py-12">
          <Card className="p-7">
            <h2 className="text-2xl font-extrabold text-foreground mb-2">Create an account</h2>
            <p className="text-sm text-muted-foreground mb-6">Create an account to report found items and follow your claims.</p>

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

              <div className="flex flex-col items-stretch gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <Button type="submit" variant="primary" disabled={loading}>Create account</Button>
                <Button asChild variant="ghost"><a href="/signin">Sign in instead</a></Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
