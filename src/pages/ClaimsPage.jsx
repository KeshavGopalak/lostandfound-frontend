import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const backend = import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? process.env.BACKEND ?? 'http://localhost:5001';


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
        // primary filter: exact match on email or name
        let filtered = data.filter((c) => {
          if (currentEmail && c.claimantEmail === currentEmail) return true;
          if (currentName && c.claimantName === currentName) return true;
          return false;
        });

        // Fallbacks: try localStorage from recent claim action or partial name matches
        if (filtered.length === 0) {
          try {
            const lastEmail = localStorage.getItem("lastClaimantEmail");
            const lastName = localStorage.getItem("lastClaimantName");
            const lowerName = currentName ? currentName.toLowerCase() : null;
            const fallback = data.filter((c) => {
              if (lastEmail && c.claimantEmail === lastEmail) return true;
              if (lastName && c.claimantName === lastName) return true;
              if (lowerName && c.claimantName && c.claimantName.toLowerCase().includes(lowerName)) return true;
              if (lowerName && c.claimantEmail && c.claimantEmail.toLowerCase().includes(lowerName)) return true;
              return false;
            });
            // merge unique
            const ids = new Set(filtered.map((f) => f._id));
            for (const f of fallback) if (!ids.has(f._id)) {
              filtered.push(f);
              ids.add(f._id);
            }
          } catch (e) {
            // ignore localStorage errors
          }
        }

        setUserClaims(filtered);
      }
    } catch (err) {
      console.error("Failed fetching claims:", err);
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
  }, [auth?.isAuthenticated]);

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

        {formStep === "select" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Your Recent Claims</h2>
            {loadingClaims ? (
              <p className="text-muted-foreground">Loading your claims...</p>
            ) : userClaims.length === 0 ? (
              <p className="text-muted-foreground">You haven't filed any claims yet.</p>
            ) : (
              <div className="space-y-4">
                {userClaims.map((c) => (
                  <Card key={c._id} className="p-4 border border-border">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm text-muted-foreground">Item</div>
                        <div className="font-medium text-foreground">{c.reportId?.ItemName || c.reportId?.name || 'Unknown Item'}</div>
                        <div className="text-sm text-muted-foreground">Claimed on {new Date(c.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Status</div>
                        <div className="font-semibold">
                          {c.status || 'Pending'}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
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
