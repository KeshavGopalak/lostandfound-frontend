import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, Clock, AlertCircle, ChevronLeft, ChevronRight, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import adminFetch from "@/lib/adminFetch";
import { getBackendUrl } from "@/lib/backendUrl";

export function ManageClaims() {
  const backend = getBackendUrl();
  const [claims, setClaims] = useState([]);
  const [claimsLoading, setClaimsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [editClaim, setEditClaim] = useState(null);
  const [editForm, setEditForm] = useState({ claimantName: "", claimantEmail: "", claimMessage: "", adminNotes: "", status: "Pending" });
  const pageSize = 5;

  const fetchClaims = async () => {
    setClaimsLoading(true);
    try {
      const res = await adminFetch(`${backend}/users/getclaims`);
      const text = await res.text();
      let data = [];
      try {
        data = text ? JSON.parse(text) : [];
      } catch {
        data = [];
      }
      if (!res.ok) throw new Error((data && data.message) || "Couldn't load claims.");

      const claimsArray = Array.isArray(data) ? data : (data && Array.isArray(data.claims) ? data.claims : []);
      const normalized = claimsArray.map((c) => ({
        id: c._id,
        itemName: c.reportId?.ItemName || c.itemName || c.ItemName || "Name not listed",
        claimantName: c.claimantName || "Name not provided",
        claimantEmail: c.claimantEmail || "No email on file",
        claimMessage: c.claimMessage || "No note added",
        adminNotes: c.adminNotes || "",
        status: (c.status || "Pending").toLowerCase(),
        claimedDate: c.createdAt || c.updatedAt || new Date().toISOString(),
      }));
      setClaims(normalized);
      setPage(1);
    } catch (err) {
      console.error("Failed fetching claims:", err);
      toast({ title: "Couldn't load claims", description: err.message || String(err) });
      setClaims([]);
    } finally {
      setClaimsLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const safeClaims = Array.isArray(claims) ? claims : [];
  const totalPages = Math.max(1, Math.ceil(safeClaims.length / pageSize));
  const paginatedClaims = useMemo(() => {
    const offset = (page - 1) * pageSize;
    return safeClaims.slice(offset, offset + pageSize);
  }, [safeClaims, page]);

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
      const res = await adminFetch(`${backend}/users/claims/${claimId}/approve`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Couldn't approve this claim.");
      setClaims((prev) => prev.map((claim) => claim.id === claimId ? { ...claim, status: data.claim?.status ? data.claim.status.toLowerCase() : "approved" } : claim));
      toast({ title: "Claim approved", description: data.message || "The claim status is now approved." });
    } catch (err) {
      toast({ title: "Couldn't approve claim", description: err.message || String(err) });
    }
  };

  const rejectClaim = async (claimId) => {
    try {
      const res = await adminFetch(`${backend}/users/claims/${claimId}/reject`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Couldn't reject this claim.");
      setClaims((prev) => prev.map((claim) => claim.id === claimId ? { ...claim, status: (data.claim?.status || "rejected").toLowerCase() } : claim));
      toast({ title: "Claim rejected", description: data.message || "The claim status is now rejected." });
    } catch (err) {
      toast({ title: "Couldn't reject claim", description: err.message || String(err) });
    }
  };

  const openEditModal = (claim) => {
    setEditClaim(claim);
    setEditForm({
      claimantName: claim.claimantName || "",
      claimantEmail: claim.claimantEmail || "",
      claimMessage: claim.claimMessage || "",
      adminNotes: claim.adminNotes || "",
      status: claim.status || "Pending",
    });
  };

  const saveClaimEdit = async () => {
    if (!editClaim) return;
    try {
      const res = await adminFetch(`${backend}/users/claims/${editClaim.id}`, {
        method: "PUT",
        body: JSON.stringify({
          claimantName: editForm.claimantName,
          claimantEmail: editForm.claimantEmail,
          claimMessage: editForm.claimMessage,
          adminNotes: editForm.adminNotes,
          status: editForm.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Couldn't update this claim.");
      setClaims((prev) => prev.map((claim) => claim.id === editClaim.id ? { ...claim, ...data.claim, status: (data.claim?.status || claim.status).toLowerCase() } : claim));
      setEditClaim(null);
      toast({ title: "Claim saved", description: "The review details are up to date." });
    } catch (err) {
      toast({ title: "Couldn't save claim", description: String(err.message || err) });
    }
  };

  return (
    <div className="min-h-screen bg-background pt-28 pb-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-3">Review claims</h1>
          <p className="text-muted-foreground">Check each claim and update its status.</p>
        </motion.div>

        {claimsLoading ? (
          <div className="border border-border bg-card p-8 text-center text-muted-foreground">Loading claims...</div>
        ) : safeClaims.length === 0 ? (
          <div className="border border-dashed border-border bg-card p-8 text-center text-muted-foreground">No claims to review.</div>
        ) : (
          <>
            <div className="review-claim-list mb-6">
              {paginatedClaims.map((claim) => (
                <article key={claim.id} className="review-claim">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-3">
                      {getStatusIcon(claim.status)}
                      <div>
                        <h3 className="font-semibold text-foreground">{claim.itemName}</h3>
                        <p className="text-sm text-muted-foreground">By {claim.claimantName} • {claim.claimantEmail}</p>
                        <p className="mt-2 text-sm text-muted-foreground">{claim.claimMessage}</p>
                        {claim.adminNotes && <p className="mt-2 text-sm text-primary">Note: {claim.adminNotes}</p>}
                        <p className="mt-2 text-xs text-muted-foreground">Claimed {new Date(claim.claimedDate).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-3 md:items-end">
                      <span className={`rounded-sm border border-current px-2 py-1 text-sm font-medium ${getStatusColor(claim.status)}`}>
                        {claim.status ? claim.status.charAt(0).toUpperCase() + claim.status.slice(1) : "Pending"}
                      </span>

                      <div className="flex flex-wrap gap-2">
                        {(claim.status || "pending").toLowerCase() === "pending" && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => approveClaim(claim.id)}>Approve</Button>
                            <Button size="sm" variant="outline" onClick={() => rejectClaim(claim.id)}>Reject</Button>
                          </>
                        )}
                        <Button size="sm" variant="secondary" onClick={() => openEditModal(claim)}><PencilLine className="mr-2 h-4 w-4" />Edit</Button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {safeClaims.length > pageSize && (
              <div className="flex items-center justify-center gap-3">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((prev) => Math.max(1, prev - 1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                  <Button
                    key={pageNumber}
                    variant={pageNumber === page ? "default" : "outline"}
                    size="sm"
                    className="h-9 w-9 p-0"
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                ))}

                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <Dialog open={Boolean(editClaim)} onOpenChange={(open) => !open && setEditClaim(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit claim</DialogTitle>
            <DialogDescription>Update the claimant's details, note, or status.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Claimant name</label>
              <Input value={editForm.claimantName} onChange={(e) => setEditForm((prev) => ({ ...prev, claimantName: e.target.value }))} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Claimant email</label>
              <Input value={editForm.claimantEmail} onChange={(e) => setEditForm((prev) => ({ ...prev, claimantEmail: e.target.value }))} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Claim note</label>
              <Textarea value={editForm.claimMessage} onChange={(e) => setEditForm((prev) => ({ ...prev, claimMessage: e.target.value }))} rows={3} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Staff note</label>
              <Input value={editForm.adminNotes} onChange={(e) => setEditForm((prev) => ({ ...prev, adminNotes: e.target.value }))} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditClaim(null)}>Cancel</Button>
            <Button variant="premium" onClick={saveClaimEdit}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
