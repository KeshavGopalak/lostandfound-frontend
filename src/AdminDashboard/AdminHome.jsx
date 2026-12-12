import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import adminFetch from "@/lib/adminFetch";
import { toast } from "@/hooks/use-toast";
import { getBackendUrl } from "@/lib/backendUrl";

function StatCard({ title, value, hint }) {
  return (
    <div className="admin-stat">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-muted-foreground">{title}</div>
          <div className="text-2xl font-semibold mt-1">{value}</div>
          {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
        </div>
      </div>
    </div>
  );
}

export default function AdminHome() {
  const navigate = useNavigate();
  const backend = getBackendUrl();
  const [summary, setSummary] = useState({
    totalReports: 0,
    totalClaims: 0,
    pendingClaims: 0,
    approvedClaims: 0,
    rejectedClaims: 0,
    pendingReports: 0,
    approvedReports: 0,
    rejectedReports: 0,
    totalUsers: 0,
    newUsersLast30Days: 0,
    recentReports: [],
    recentUsers: [],
    usersByMajor: [],
  });

  const fetchStats = async () => {
    try {
      const res = await adminFetch(`${backend}/users/admin-summary`);
      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error("Backend returned an invalid response. Check if the API server is running.");
      }

      if (!res.ok) {
        throw new Error(data.message || "Failed to fetch admin summary");
      }

      setSummary({
        ...data,
        recentReports: Array.isArray(data.recentReports) ? data.recentReports : [],
        recentUsers: Array.isArray(data.recentUsers) ? data.recentUsers : [],
        usersByMajor: Array.isArray(data.usersByMajor) ? data.usersByMajor : [],
      });
    } catch (err) {
      toast({ title: "Couldn't load the dashboard", description: err.message || String(err) });
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <main className="admin-page admin-home">
      <div className="mx-auto max-w-6xl px-4">
        <div className="admin-page__heading">
          <div>
            <div className="section-eyebrow">Staff workspace</div>
            <h1>Property desk</h1>
            <p>Items handed in, claims to review, and recent activity.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => { fetchStats(); }}>Refresh</Button>
            <Button variant="ghost" onClick={() => navigate('/admin/claims')}>Review claims</Button>
          </div>
        </div>

        <div className="admin-home__stats">
          <StatCard title="Member accounts" value={summary.totalUsers} hint="Registered accounts" />
          <StatCard title="New members" value={summary.newUsersLast30Days} hint="Joined in the last 30 days" />
          <StatCard title="Reports to review" value={summary.pendingReports} hint="Found-item reports" />
          <StatCard title="Claims to review" value={summary.pendingClaims} hint="Ownership requests" />
        </div>

        <div className="admin-home__content">
          <section className="admin-home__recent">
            <h2>Recent reports</h2>
            {summary.recentReports.length === 0 ? (
              <div className="text-sm text-muted-foreground">No reports yet.</div>
            ) : (
              <ul>
                {summary.recentReports.map((r) => (
                  <li key={r._id} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-foreground">{r.ItemName || 'Name not listed'}</div>
                      <div className="text-sm text-muted-foreground">{r.location || 'Place not listed'} • {r.dateFound ? new Date(r.dateFound).toLocaleDateString() : ''}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">{r.nameOfFinder || 'Name not listed'}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <aside className="admin-home__actions">
            <h2>Quick links</h2>
            <div>
              <Button onClick={() => navigate('/admin/items')}>Manage listings</Button>
              <Button variant="secondary" onClick={() => navigate('/admin/claims')}>Review claims</Button>
              <Button variant="ghost" onClick={() => navigate('/admin/items')}>Review reports</Button>
              <Button variant="ghost" onClick={() => navigate('/admin/accounts')}>Accounts</Button>
            </div>
          </aside>
        </div>

        <div className="admin-home__analytics">
          <section>
            <h2>Recent members</h2>
            {summary.recentUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No member accounts yet.</p>
            ) : (
              <ul>
                {summary.recentUsers.map((user) => (
                  <li key={user._id}>
                    <span className="font-medium">{user.username || "Name not set"}</span>
                    <span className="text-sm text-muted-foreground">{user.email || "No email listed"}</span>
                    <span className="text-xs text-muted-foreground">
                      Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "date not recorded"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2>Members by major</h2>
            {summary.usersByMajor.length === 0 ? (
              <p className="text-sm text-muted-foreground">No major information yet.</p>
            ) : (
              <ul>
                {summary.usersByMajor.map((group) => (
                  <li key={group._id || "not-listed"}>
                    <span>{group._id || "Not listed"}</span>
                    <strong>{group.count}</strong>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2>Review outcomes</h2>
            <ul>
              <li><span>Reports approved</span><strong>{summary.approvedReports}</strong></li>
              <li><span>Reports rejected</span><strong>{summary.rejectedReports}</strong></li>
              <li><span>Claims approved</span><strong>{summary.approvedClaims}</strong></li>
              <li><span>Claims rejected</span><strong>{summary.rejectedClaims}</strong></li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
