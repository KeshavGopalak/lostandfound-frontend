import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Calendar, MapPin, User } from "lucide-react";
import adminFetch from "@/lib/adminFetch";
import { getBackendUrl } from "@/lib/backendUrl";

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const backend = getBackendUrl();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    adminFetch(`${backend}/users/reports/${id}`)
      .then(async (res) => {
        const text = await res.text();
        let data = null;
        try {
          data = text ? JSON.parse(text) : null;
        } catch {
          throw new Error("Couldn't read this listing from the server.");
        }
        if (!res.ok) throw new Error((data && data.message) || `Couldn't load this listing (${res.status}).`);
        setItem(data);
      })
      .catch((err) => setError(err.message || "Couldn't load this listing. Try again."))
      .finally(() => setLoading(false));
  }, [id, backend]);

  if (loading) return <div className="min-h-screen bg-background pt-28 pb-16 px-6 text-center text-muted-foreground">Loading listing...</div>;
  if (error) return <div className="min-h-screen bg-background pt-28 pb-16 px-6 text-center text-red-600">{error}</div>;
  if (!item) return <div className="min-h-screen bg-background pt-28 pb-16 px-6 text-center text-muted-foreground">We couldn't find that listing.</div>;
  const reviewStatus = item.reviewStatus || (item.approved ? "Approved" : "Pending");

  return (
    <div className="min-h-screen bg-background pt-28 pb-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground">{item.ItemName || item.name || "Name not listed"}</h1>
            <p className="mt-1 text-muted-foreground">Listing details</p>
          </div>
          <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
        </div>

        <Card className="overflow-hidden border-border bg-card p-6">
          <div className="grid gap-6 md:grid-cols-[320px_minmax(0,1fr)]">
            <div>
              {item.photo ? (
                <img src={item.photo} alt={item.ItemName || "Item photo"} className="h-64 w-full rounded-sm object-cover" />
              ) : (
                <div className="flex h-64 w-full items-center justify-center rounded-sm bg-secondary text-muted-foreground">
                  <Package className="h-12 w-12" />
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <span className={`rounded-sm border border-current px-2 py-1 text-xs font-semibold ${
                  reviewStatus === "Approved" ? "bg-emerald-500/15 text-emerald-600" :
                  reviewStatus === "Rejected" ? "bg-red-500/15 text-red-600" : "bg-amber-500/15 text-amber-600"
                }`}>
                  {reviewStatus}
                </span>
              </div>

              <div className="space-y-4 rounded-sm border-l-2 border-primary bg-secondary/60 p-4">
                <div className="flex items-center gap-3 text-foreground">
                  <User className="h-4 w-4 text-primary" />
                  <span>{item.nameOfFinder || item.reportedBy || "Name not provided"}</span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{item.location || item.locationFound || "Place not listed"}</span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>{item.dateFound ? new Date(item.dateFound).toLocaleDateString() : "Date not listed"}</span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Finder contact: {item.emailOfFinder || "No email listed"} · {item.phonenunmberOfFinder || "No phone listed"}
                </div>
              </div>

              <div>
                <div className="mb-2 text-sm font-medium text-muted-foreground">Description</div>
                <p className="text-foreground">{item.description || item.desc || "No description added."}</p>
              </div>

              <div>
                <div className="mb-2 text-sm font-medium text-muted-foreground">Category</div>
                <p className="text-foreground">{item.category || "Other"}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
