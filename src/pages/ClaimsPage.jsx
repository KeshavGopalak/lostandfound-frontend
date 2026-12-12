import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import apiFetch from "@/lib/apiFetch";
import { toast } from "@/hooks/use-toast";
import { getBackendUrl } from "@/lib/backendUrl";

const backend = getBackendUrl();


export function ClaimsPage() {
  const navigate = useNavigate();
  const [availableItems, setAvailableItems] = useState([]);
  const [userClaims, setUserClaims] = useState([]);
  const [loadingClaims, setLoadingClaims] = useState(true);
  const auth = useAuth();

  const fetchReports = async () => {
    try {
      const res = await fetch(`${backend}/users/reports`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setAvailableItems(data.map((r) => ({ id: r._id, name: r.ItemName || "Name not listed" })));
      }
    } catch (err) {
      console.error("Failed fetching reports:", err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchClaims = async () => {
    try {
      setLoadingClaims(true);
      const res = await apiFetch(`${backend}/users/claims/mine`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Couldn't load your claims.");
      setUserClaims(Array.isArray(data) ? data : []);
    } catch (err) {
      toast({ title: "Couldn't load your claims", description: err.message || String(err) });
      setUserClaims([]);
    } finally {
      setLoadingClaims(false);
    }
  };

  useEffect(() => {
    if (auth?.isAuthenticated) fetchClaims();
    else {
      setUserClaims([]);
      setLoadingClaims(false);
    }
  }, [auth?.isAuthenticated, auth?.user?.email, auth?.user?.username]);

  const handleItemSelect = (itemId) => {
    navigate("/browse", { state: { openClaimItemId: itemId } });
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-3">Claim an item</h1>
          <p className="text-lg text-muted-foreground">Choose a listing to start a claim. You can check its status here.</p>
        </motion.div>

        {auth.isAuthenticated ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Recent claims</h2>
            {loadingClaims ? (
              <div className="border border-border bg-card p-6 text-muted-foreground">Loading your claims...</div>
            ) : userClaims.length === 0 ? (
              <div className="border border-dashed border-border bg-card p-6 text-center">
                <p className="text-lg font-medium text-foreground mb-2">No claims yet</p>
                <p className="text-muted-foreground">When you claim an item, its status will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {userClaims.map((c) => (
                  <Card key={c._id || c.id} className="p-5 border border-border bg-card">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-1">
                        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Item</div>
                        <div className="font-semibold text-foreground text-lg">{c.reportId?.ItemName || c.reportId?.name || c.itemName || 'Name not listed'}</div>
                        <div className="text-sm text-muted-foreground">Claimed {new Date(c.createdAt || Date.now()).toLocaleDateString()}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="rounded-sm border border-border bg-background px-3 py-1 text-sm text-muted-foreground">
                          {c.claimantEmail || auth.user?.email || 'No email on file'}
                        </div>
                        <div className={`rounded-sm border border-current px-2 py-1 text-sm font-medium ${
                          (c.status || 'Pending').toLowerCase() === 'approved' ? 'bg-emerald-500/15 text-emerald-600' :
                          (c.status || 'Pending').toLowerCase() === 'rejected' ? 'bg-red-500/15 text-red-600' :
                          'bg-amber-500/15 text-amber-600'}
                        `}>
                          {c.status || 'Pending'}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 border border-dashed border-border bg-card p-8 text-center">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Sign in to see your claims</h2>
            <p className="text-muted-foreground mb-5">You can check a claim's status after you sign in.</p>
            <Button onClick={() => navigate('/signin')}>Sign in</Button>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-8 border border-border">
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-4">Choose an item</h2>
                <div className="claim-select-list">
                  {availableItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleItemSelect(item.id)}
                      className="claim-select-list__item"
                    >
                      <h3 className="font-semibold text-foreground mb-2">{item.name}</h3>
                      <span className="text-sm text-primary flex items-center gap-1">Claim this item <ArrowRight className="h-3 w-3" /></span>
                    </button>
                  ))}
                </div>
              </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
