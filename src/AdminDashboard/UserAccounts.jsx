import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Pencil, Trash2, Users } from "lucide-react";
import adminFetch from "@/lib/adminFetch";
import { getBackendUrl } from "@/lib/backendUrl";

const backend = getBackendUrl();

async function fetchWithFallback(path, options = {}) {
  const candidates = Array.from(new Set([backend, "http://localhost:5001"])).filter(Boolean);

  let lastError = null;
  for (const baseUrl of candidates) {
    try {
      const res = await adminFetch(`${baseUrl}${path}`, options);
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }

      if (!res.ok) {
        throw new Error((data && data.message) || `Request failed (${res.status}).`);
      }
      return data;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Couldn't reach the account service.");
}

function normalizeUsers(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.users)) return data.users;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && typeof data === "object") {
    const firstArray = Object.values(data).find((value) => Array.isArray(value));
    if (Array.isArray(firstArray)) return firstArray;
  }
  return [];
}

export default function UserAccounts() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ username: "", email: "", phone: "", major: "", bio: "" });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await fetchWithFallback("/users/accounts");
      setUsers(normalizeUsers(data));
    } catch (err) {
      toast({ title: "Couldn't load accounts", description: String(err.message || err) });
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const startEdit = (user) => {
    setEditingId(user._id);
    setForm({
      username: user.username || "",
      email: user.email || "",
      phone: user.phone || "",
      major: user.major || "",
      bio: user.bio || "",
    });
  };

  const submitEdit = async () => {
    if (!editingId) return;
    try {
      const data = await fetchWithFallback(`/users/accounts/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      toast({ title: "Account saved", description: "The details are up to date." });
      setEditingId(null);
      setForm({ username: "", email: "", phone: "", major: "", bio: "" });
      loadUsers();
    } catch (err) {
      toast({ title: "Couldn't save account", description: String(err.message || err) });
    }
  };

  const removeUser = async (id) => {
    try {
      await fetchWithFallback(`/users/accounts/${id}`, { method: "DELETE" });
      toast({ title: "Account removed", description: "The account is no longer on the list." });
      loadUsers();
    } catch (err) {
      toast({ title: "Couldn't remove account", description: String(err.message || err) });
    }
  };

  const safeUsers = Array.isArray(users) ? users : [];

  const stats = useMemo(() => ({
    total: safeUsers.length,
    active: safeUsers.filter((u) => u.email).length,
  }), [safeUsers]);

  return (
    <div className="min-h-screen bg-background pt-28 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground">Accounts</h1>
            <p className="text-muted-foreground">Update a member's details or remove their account.</p>
          </div>
          <div className="border border-border bg-secondary/60 px-3 py-1.5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> {stats.total} accounts</span>
          </div>
        </div>

        <div className="account-stats">
          <div className="account-stat">
            <div className="text-sm text-muted-foreground">Total accounts</div>
            <div className="mt-2 text-3xl font-bold text-foreground">{stats.total}</div>
          </div>
          <div className="account-stat">
            <div className="text-sm text-muted-foreground">Accounts with email</div>
            <div className="mt-2 text-3xl font-bold text-foreground">{stats.active}</div>
          </div>
        </div>

        {loading ? (
          <div className="account-empty">Loading accounts...</div>
        ) : safeUsers.length === 0 ? (
          <div className="account-empty">No accounts to show.</div>
        ) : (
          <div className="account-list">
            {safeUsers.map((user) => (
              <article key={user._id} className="member-row">
                {editingId === user._id ? (
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Username</Label>
                        <Input value={form.username} onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))} />
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} />
                      </div>
                      <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} />
                      </div>
                      <div className="space-y-2">
                        <Label>Major</Label>
                        <Input value={form.major} onChange={(e) => setForm((prev) => ({ ...prev, major: e.target.value }))} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Bio</Label>
                      <Input value={form.bio} onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))} />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" onClick={() => setEditingId(null)}>Cancel</Button>
                      <Button variant="premium" onClick={submitEdit}>Save changes</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-4">
                      {user.avatar ? (
                        <img src={user.avatar} alt="" className="h-12 w-12 rounded-full object-cover" />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-lg font-semibold text-foreground">
                          {(user.username || user.email || "?").charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="text-xl font-semibold text-foreground">{user.username || "No name set"}</div>
                        <div className="text-sm text-muted-foreground">{user.email || "No email on file"}</div>
                        <div className="text-sm text-muted-foreground">{user.major || "No major listed"} · {user.phone || "No phone on file"}</div>
                        <div className="text-sm text-muted-foreground">{user.bio || "No bio added."}</div>
                        <div className="text-xs text-muted-foreground">
                          Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "date not recorded"}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => startEdit(user)}><Pencil className="mr-2 h-4 w-4" />Edit</Button>
                      <Button variant="destructive" size="sm" onClick={() => removeUser(user._id)}><Trash2 className="mr-2 h-4 w-4" />Remove</Button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}