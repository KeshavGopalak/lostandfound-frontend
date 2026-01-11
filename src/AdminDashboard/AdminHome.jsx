import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

function StatCard({ title, value, hint }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-muted-foreground">{title}</div>
          <div className="text-2xl font-semibold mt-1">{value}</div>
          {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
        </div>
      </div>
    </Card>
  );
}

export default function AdminHome() {
  const navigate = useNavigate();
  const backend = import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? process.env.BACKEND ?? 'http://localhost:5001';
  const [reportsCount, setReportsCount] = useState(0);
  const [claimsCount, setClaimsCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [recentReports, setRecentReports] = useState([]);

  const fetchStats = async () => {
    try {
      const resReports = await fetch(`${backend}/users/reports`);
      const reports = await resReports.json();
      if (Array.isArray(reports)) {
        setReportsCount(reports.length);
        const sorted = [...reports].sort((a, b) => new Date(b.createdAt || b.dateFound) - new Date(a.createdAt || a.dateFound));
        setRecentReports(sorted.slice(0, 5));
      }

      const resClaims = await fetch(`${backend}/users/getclaims`);
      const claims = await resClaims.json();
      if (Array.isArray(claims)) {
        setClaimsCount(claims.length);
        const pending = claims.filter((c) => ((c.status || "Pending").toLowerCase() === "pending")).length;
        setPendingCount(pending);
      }
    } catch (err) {
      console.error("Failed fetching admin stats:", err);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-background pt-28 pb-12">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Overview of reports, claims, and quick actions.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => { fetchStats(); }}>Refresh</Button>
            <Button variant="ghost" onClick={() => navigate('/admin/claims')}>Open Claims</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <StatCard title="Total Reports" value={reportsCount} hint="Items reported by users" />
          <StatCard title="Total Claims" value={claimsCount} hint="Claims filed by users" />
          <StatCard title="Pending Claims" value={pendingCount} hint="Claims awaiting review" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-4 col-span-2">
            <h2 className="text-lg font-semibold mb-3">Recent Reports</h2>
            {recentReports.length === 0 ? (
              <div className="text-sm text-muted-foreground">No recent reports.</div>
            ) : (
              <ul className="space-y-3">
                {recentReports.map((r) => (
                  <li key={r._id} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-foreground">{r.ItemName || 'Untitled'}</div>
                      <div className="text-sm text-muted-foreground">{r.location || 'Unknown location'} • {r.dateFound ? new Date(r.dateFound).toLocaleDateString() : ''}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">{r.nameOfFinder || ''}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-4">
            <h2 className="text-lg font-semibold mb-3">Quick Actions</h2>
            <div className="flex flex-col gap-3">
              <Button onClick={() => navigate('/admin/items')}>Manage Items</Button>
              <Button variant="secondary" onClick={() => navigate('/claims')}>Review Claims</Button>
              <Button variant="ghost" onClick={() => navigate('/contact')}>User Accounts</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
