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
        <div className="min-h-screen from-gray-50 via-white to-sky-50 dark:from-slate-900 dark:via-black dark:to-slate-800 flex items-center justify-center p-6">
            <Card className="relative overflow-hidden w-full max-w-lg rounded-2xl shadow-2xl dark:shadow-xl dark:bg-slate-900 transform transition-all duration-300 hover:shadow-3xl hover:-translate-y-1">
                <div className="p-8 md:p-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-indigo-600 text-white shadow-md">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c2.28 0 4-1.72 4-4s-1.72-4-4-4-4 1.72-4 4 1.72 4 4 4zM6 20v-1a4 4 0 014-4h4a4 4 0 014 4v1" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold text-foreground">Admin Portal</h1>
                            <p className="text-sm text-muted-foreground">Secure access for administrators</p>
                        </div>
                    </div>

                    <form className="space-y-5" onSubmit={onSubmit}>
                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@example.com" required />
                        </div>

                        <div>
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="inline-flex items-center text-sm gap-2">
                                <input type="checkbox" className="h-4 w-4 rounded" />
                                <span className="text-sm text-muted-foreground">Remember me</span>
                            </label>
                            <a href="#" className="text-sm text-primary hover:underline">Forgot password?</a>
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        <span>© {new Date().getFullYear()} Lost & Found • </span>
                        <a href="#" className="text-primary hover:underline">Privacy</a>
                    </div>
                </div>
            </Card>
        </div>
    );
}