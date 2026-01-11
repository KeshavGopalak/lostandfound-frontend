import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";


export function ManageClaims() {
  const navigate = useNavigate();
  const backend = import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? process.env.BACKEND ?? 'http://localhost:5001';
  const [formStep, setFormStep] = useState("select");
  const [selectedItem, setSelectedItem] = useState("");
  const [availableItems, setAvailableItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [claimsLoading, setClaimsLoading] = useState(false);

  const [formData, setFormData] = useState({
    itemId: "",
    studentName: "",
    studentEmail: "",
    studentId: "",
    phone: "",
    itemDescription: "",
    lossDescription: "",
  });

  const isAdmin = Boolean(localStorage.getItem("adminAuth"));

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

  const fetchClaims = async () => {
    setClaimsLoading(true);
    try {
      const adminAuth = JSON.parse(localStorage.getItem("adminAuth") || "null");
      const headers = { "Content-Type": "application/json" };
      if (adminAuth?.token) headers.Authorization = `Bearer ${adminAuth.token}`;
      const res = await fetch(`${backend}/users/getclaims`, { headers });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        data = text;
      }
      console.debug("fetchClaims response:", { status: res.status, ok: res.ok, data });

      // Accept several possible response shapes from the backend
      let claimsArray = [];
      if (Array.isArray(data)) claimsArray = data;
      else if (data && Array.isArray(data.claims)) claimsArray = data.claims;
      else if (data && Array.isArray(data.data)) claimsArray = data.data;
      else if (data && Array.isArray(data.results)) claimsArray = data.results;
      else if (data && typeof data === "object") {
        // pick first array value if present
        const arr = Object.values(data).find((v) => Array.isArray(v));
        if (Array.isArray(arr)) claimsArray = arr;
      }

      if (Array.isArray(claimsArray) && claimsArray.length > 0) {
        const normalized = claimsArray.map((c) => ({
          id: c._id,
          itemName: c.reportId?.ItemName || c.itemName || c.ItemName || "Unknown Item",
          claimedDate: c.createdAt || c.updatedAt || c.createdAt,
          adminNotes: c.adminNotes || "",
          status: (c.status || "Pending").toLowerCase(),
        }));
        setMyClaims(normalized);
      } else {
        // no array found — clear claims and log for debugging
        setMyClaims([]);
        console.warn("fetchClaims: no claims array found in response", data);
      }
    } catch (err) {
      console.error("Failed fetching claims:", err);
      toast({ title: "Failed to load claims", description: err.message || String(err) });
    } finally {
      setClaimsLoading(false);
    }
  };

  useEffect(() => {
    // Always fetch reports; if user is an admin, also fetch claims.
    fetchReports();
    if (isAdmin) {
      fetchClaims();
    }
  }, [isAdmin]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleItemSelect = (itemId) => {
    setSelectedItem(itemId);
    setFormData((prev) => ({ ...prev, itemId }));
    setFormStep("form");
  };

  const handleSubmitClaim = () => {
    setFormStep("review");
  };

  const getStatusIcon = (status) => {
    switch ((status || "").toLowerCase()) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />;
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />;
      case "rejected":
        return <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200";
      default:
        return "bg-secondary text-foreground";
    }
  };

  const approveClaim = async (claimId) => {
    try {
      const adminAuth = JSON.parse(localStorage.getItem("adminAuth") || "null");
      const headers = { "Content-Type": "application/json" };
      if (adminAuth?.token) headers.Authorization = `Bearer ${adminAuth.token}`;
      const res = await fetch(`${backend}/users/claims/${claimId}/approve`, {
        method: "POST",
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Failed to approve claim");
      }

      // Prefer backend-updated status if provided; otherwise infer from message
      let newStatus = "approved";
      if (data?.claim?.status) newStatus = data.claim.status.toLowerCase();
      else if (typeof data.message === "string" && /unapproved/i.test(data.message)) newStatus = "pending";

      setMyClaims((prev) => prev.map((c) => (c.id === claimId ? { ...c, status: newStatus } : c)));
      toast({ title: "Claim status updated", description: data.message || "Claim approved" });
    } catch (err) {
      console.error("Approve claim failed:", err);
      toast({ title: "Failed to update claim", description: err.message || "Could not approve claim" });
    }
  };

  const rejectClaim = async (claimId) => {
    try {
      const adminAuth = JSON.parse(localStorage.getItem("adminAuth") || "null");
      const headers = { "Content-Type": "application/json" };
      if (adminAuth?.token) headers.Authorization = `Bearer ${adminAuth.token}`;
      const res = await fetch(`${backend}/users/claims/${claimId}/reject`, {
        method: "POST",
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to reject claim");
      setMyClaims((prev) => prev.map((c) => (c.id === claimId ? { ...c, status: (data.claim?.status || "Rejected").toLowerCase() } : c)));
      toast({ title: "Claim rejected", description: data.message || "Claim marked as rejected" });
    } catch (err) {
      console.error("Reject claim failed:", err);
      toast({ title: "Failed to update claim", description: err.message || "Could not reject claim" });
    }
  };

  if (formStep === "review") {
    return (
      <div className="min-h-screen bg-background pt-24 pb-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <div className="mb-4 flex justify-center">
              <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Claim Submitted Successfully!</h2>
            <p className="text-muted-foreground mb-6">Thank you for filing your claim. School staff will review your information and contact you with next steps.</p>
            <p className="text-sm text-muted-foreground mb-8">Redirecting...</p>
            <Button onClick={() => navigate("/claims")} variant="premium">Return to My Claims</Button>
          </motion.div>
        </div>
      </div>
    );
  }

 

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-3">Review Claims</h1>
            <p className="text-muted-foreground">Manage and review claims submitted by users for lost items.</p>
          
        </motion.div>

        {formStep === "select" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Recent Claims</h2>

            {claimsLoading ? (
              <div className="text-center py-8">
                <Clock className="h-8 w-8 text-muted-foreground mx-auto animate-pulse" />
                <p className="text-muted-foreground mt-2">Loading claims...</p>
              </div>
            ) : myClaims.length > 0 ? (
              <div className="space-y-3">
                {myClaims.map((claim) => (
                  <Card key={claim.id} className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        {getStatusIcon(claim.status)}
                        <div>
                          <h3 className="font-semibold text-foreground">{claim.itemName}</h3>
                          <p className="text-sm text-muted-foreground">Claimed on {claim.claimedDate ? new Date(claim.claimedDate).toLocaleDateString() : "-"}</p>
                          {claim.adminNotes && <p className="text-sm text-muted-foreground mt-2">{claim.adminNotes}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(claim.status)}`}>
                          {claim.status ? claim.status.charAt(0).toUpperCase() + claim.status.slice(1) : "Pending"}
                        </span>
                        {(claim.status || "pending").toLowerCase() === "pending" && (
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={() => approveClaim(claim.id)}>Approve</Button>
                            <Button size="sm" variant="outline" onClick={() => rejectClaim(claim.id)}>Reject</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground">No claims found.</div>
            )}
          </motion.div>
        )}

       
      </div>
    </div>
  );
}
