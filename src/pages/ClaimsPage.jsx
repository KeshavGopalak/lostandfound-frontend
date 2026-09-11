import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const backend = (import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? "http://localhost:5001").replace(/\/$/, "");


export function ClaimsPage() {
  const navigate = useNavigate();
  const [formStep, setFormStep] = useState("select");
  const [selectedItem, setSelectedItem] = useState("");
  const [availableItems, setAvailableItems] = useState([]);
  const [userClaims, setUserClaims] = useState([]);
  const [loadingClaims, setLoadingClaims] = useState(true);
  const auth = useAuth();

  const [formData, setFormData] = useState({
    itemId: "",
    studentName: "",
    studentEmail: "",
    studentId: "",
    phone: "",
    itemDescription: "",
    lossDescription: "",
  });

  const fetchReports = async () => {
    try {
      const res = await fetch(`${backend}/users/reports`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setAvailableItems(data.map((r) => ({ id: r._id, name: r.ItemName || "Untitled" })));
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
      const res = await fetch(`${backend}/users/getclaims`);
      const data = await res.json();
      if (Array.isArray(data)) {
        const currentName = auth?.user?.username || null;
        const currentEmail = auth?.user?.email || null;
        const savedEmail = (() => {
          try { return localStorage.getItem("lastClaimantEmail") || null; } catch { return null; }
        })();
        const savedName = (() => {
          try { return localStorage.getItem("lastClaimantName") || null; } catch { return null; }
        })();

        let filtered = data.filter((c) => {
          const claimantEmail = c.claimantEmail || "";
          const claimantName = c.claimantName || "";
          if (currentEmail && claimantEmail.toLowerCase() === currentEmail.toLowerCase()) return true;
          if (currentName && claimantName.toLowerCase() === currentName.toLowerCase()) return true;
          if (savedEmail && claimantEmail.toLowerCase() === savedEmail.toLowerCase()) return true;
          if (savedName && claimantName.toLowerCase() === savedName.toLowerCase()) return true;
          return false;
        });

        if (filtered.length === 0 && currentName) {
          filtered = data.filter((c) => {
            const claimantName = c.claimantName || "";
            const claimantEmail = c.claimantEmail || "";
            return claimantName.toLowerCase().includes(currentName.toLowerCase()) || claimantEmail.toLowerCase().includes(currentName.toLowerCase());
          });
        }

        setUserClaims(filtered);
      } else {
        setUserClaims([]);
      }
    } catch (err) {
      console.error("Failed fetching claims:", err);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleItemSelect = (itemId) => {
    // Navigate to Browse Items and request the claim modal for this item
    navigate("/browse", { state: { openClaimItemId: itemId } });
  };

  const handleSubmitClaim = () => {
    setFormStep("review");
  };

  const getStatusIcon = (status) => {
    return null;
  };

  const getStatusColor = (status) => {
    return "bg-secondary text-foreground";
  };
  

  // Note: form flow removed — selection will redirect to Browse Items

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-3">Claim an Item</h1>
          <p className="text-lg text-muted-foreground">If you've found your lost item in our system, file a claim to verify ownership and arrange pickup.</p>
        </motion.div>

        {auth.isAuthenticated ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Your Recent Claims</h2>
            {loadingClaims ? (
              <div className="rounded-2xl border border-border bg-card p-6 text-muted-foreground">Loading your claims...</div>
            ) : userClaims.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center">
                <p className="text-lg font-medium text-foreground mb-2">No claims yet</p>
                <p className="text-muted-foreground">You haven't filed any claims yet. Browse items and submit a claim when you find a match.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {userClaims.map((c) => (
                  <Card key={c._id || c.id} className="p-5 border border-border bg-card/80 shadow-sm">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-1">
                        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Item</div>
                        <div className="font-semibold text-foreground text-lg">{c.reportId?.ItemName || c.reportId?.name || c.itemName || 'Unknown Item'}</div>
                        <div className="text-sm text-muted-foreground">Claimed on {new Date(c.createdAt || Date.now()).toLocaleDateString()}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="rounded-full border border-border bg-background px-3 py-1 text-sm text-muted-foreground">
                          {c.claimantEmail || auth.user?.email || 'No email'}
                        </div>
                        <div className={`rounded-full px-3 py-1 text-sm font-medium ${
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
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Sign in to view your claims</h2>
            <p className="text-muted-foreground mb-5">Log in to keep track of your submitted claims and their status.</p>
            <Button onClick={() => navigate('/signin')}>Go to sign in</Button>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-8 border border-border">
            {formStep === "select" && (
              <div>
                <h2 className="text-2xl font-semibold text-foreground mb-4">Select Item to Claim</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableItems.map((item) => (
                    <motion.button
                      key={item.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => handleItemSelect(item.id)}
                      className="p-4 border border-border rounded-lg hover:border-primary hover:bg-primary/5 transition-all text-left"
                    >
                      <h3 className="font-semibold text-foreground mb-2">{item.name}</h3>
                      <span className="text-sm text-primary flex items-center gap-1">Claim Now <ArrowRight className="h-3 w-3" /></span>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Form removed — selection redirects to Browse Items where claim modal opens */}
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
