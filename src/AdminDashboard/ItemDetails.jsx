import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Calendar, MapPin, User, BadgeCheck } from "lucide-react";

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const backend = (import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? "http://localhost:5001").replace(/\/$/, "");
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`${backend}/users/reports/${id}`)
      .then(async (res) => {
        const text = await res.text();
        let data = null;
        try {
          data = text ? JSON.parse(text) : null;
        } catch {
          throw new Error("The backend returned an invalid response for this item.");
        }
        if (!res.ok) throw new Error((data && data.message) || `Failed to fetch item: ${res.status}`);
        setItem(data);
      })
      .catch((err) => setError(err.message || "Failed to load item"))
      .finally(() => setLoading(false));
  }, [id, backend]);

  if (loading) return <div className="min-h-screen bg-background pt-28 pb-16 px-6 text-center text-muted-foreground">Loading item details...</div>;
  if (error) return <div className="min-h-screen bg-background pt-28 pb-16 px-6 text-center text-red-600">{error}</div>;
  if (!item) return <div className="min-h-screen bg-background pt-28 pb-16 px-6 text-center text-muted-foreground">Item not found.</div>;

  return (
    <div className="min-h-screen bg-background pt-28 pb-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-foreground">{item.ItemName || item.name || "Untitled item"}</h1>
            <p className="mt-1 text-muted-foreground">Reported item details</p>
          </div>
          <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
        </div>

        <Card className="overflow-hidden border-border/80 bg-card/80 p-6 shadow-[0_24px_80px_-30px_rgba(15,23,42,0.55)] backdrop-blur-xl dark:shadow-[0_28px_90px_-20px_rgba(0,0,0,0.65)]">
          <div className="grid gap-6 md:grid-cols-[320px_minmax(0,1fr)]">
            <div>
              {item.photo ? (
                <img src={item.photo} alt={item.ItemName || "Item photo"} className="h-64 w-full rounded-2xl object-cover" />
              ) : (
                <div className="flex h-64 w-full items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                  <Package className="h-12 w-12" />
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.approved ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600"}`}>
                  {item.approved ? "Approved" : "Pending review"}
                </span>
              </div>

              <div className="space-y-4 rounded-2xl border border-border bg-secondary/60 p-4">
                <div className="flex items-center gap-3 text-foreground">
                  <User className="h-4 w-4 text-primary" />
                  <span>{item.nameOfFinder || item.reportedBy || "Unknown reporter"}</span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{item.location || item.locationFound || "Unknown location"}</span>
                </div>
                <div className="flex items-center gap-3 text-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>{item.dateFound ? new Date(item.dateFound).toLocaleDateString() : "Unknown date"}</span>
                </div>
              </div>

              <div>
                <div className="mb-2 text-sm font-medium text-muted-foreground">Description</div>
                <p className="text-foreground">{item.description || item.desc || "No description provided."}</p>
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
