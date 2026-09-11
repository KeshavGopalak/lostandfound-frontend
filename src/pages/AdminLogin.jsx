import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import apiFetch from "@/lib/apiFetch";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const backend = import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ;

export default function AdminLogin() {
    const navigate = useNavigate();
    const auth = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await apiFetch(`${backend}/users/adminlogin`, {
                method: "POST",
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json().catch(() => ({}));

            if (res.ok) {
                if (data.token) {
                    auth.login(data.token);
                }
                    // persist full admin response for later use
                    try {
                        localStorage.setItem("adminAuth", JSON.stringify(data));
                    } catch (err) {
                        // non-blocking: warn if storage fails
                        // eslint-disable-next-line no-console
                        console.warn("Failed to persist admin auth", err);
                    }
                    toast({ title: "Signed in", description: "Welcome back." });
                    window.location.href = "/admin";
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
        <div className="min-h-screen bg-background pt-24 pb-16 px-4">
            <div className="mx-auto w-full max-w-lg">
                <Card className="relative overflow-hidden border border-border/80 bg-card/85 p-7 shadow-[0_24px_80px_-30px_rgba(15,23,42,0.55)] backdrop-blur-xl">
                    <div className="mb-8 flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-md">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c2.28 0 4-1.72 4-4s-1.72-4-4-4-4 1.72-4 4 1.72 4 4 4zM6 20v-1a4 4 0 014-4h4a4 4 0 014 4v1" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Admin Portal</h1>
                            <p className="text-sm text-muted-foreground">Secure access for administrators</p>
                        </div>
                    </div>

                    <form className="space-y-5" onSubmit={onSubmit}>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" required className="h-11" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required className="h-11" />
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                                <input type="checkbox" className="h-4 w-4 rounded border-border" />
                                Remember me
                            </label>
                            <a href="#" className="text-sm text-primary hover:underline">Forgot password?</a>
                        </div>

                        <Button type="submit" className="w-full h-11" disabled={loading}>
                            {loading ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        <span>© {new Date().getFullYear()} Lost & Found</span>
                    </div>
                </Card>
            </div>
        </div>
    );
}