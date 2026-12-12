import React, { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { getBackendUrl } from "@/lib/backendUrl";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const backend = getBackendUrl();

export default function AdminLogin() {
    const auth = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch(`${backend}/users/adminlogin`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json().catch(() => ({}));

            if (res.ok && data.token) {
                auth.logout();
                localStorage.setItem("adminAuth", JSON.stringify({ token: data.token }));
                toast({ title: "Signed in", description: "Staff dashboard is ready." });
                window.location.replace("/admin");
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
        <div className="min-h-screen bg-background pt-24 pb-16 px-4">
            <div className="mx-auto w-full max-w-lg">
                <Card className="relative overflow-hidden border border-border bg-card p-7">
                    <div className="mb-8 flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-primary text-primary-foreground">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c2.28 0 4-1.72 4-4s-1.72-4-4-4-4 1.72-4 4 1.72 4 4 4zM6 20v-1a4 4 0 014-4h4a4 4 0 014 4v1" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">Staff sign in</h1>
                            <p className="text-sm text-muted-foreground">Use your staff account to open the property desk.</p>
                        </div>
                    </div>

                    <form className="space-y-5" onSubmit={onSubmit}>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" required className="h-11" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required className="h-11" />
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