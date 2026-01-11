import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Calendar, MapPin } from "lucide-react";

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const backend = import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? process.env.BACKEND ?? 'http://localhost:5001';
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`${backend}/users/reports/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to fetch item: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setItem(data);
      })
      .catch((err) => setError(err.message || "Failed to load item"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!item) return <div className="p-8 text-center">Item not found.</div>;

  return (
    <div className="min-h-screen bg-background pt-24 pb-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">{item.ItemName || item.name || 'Untitled'}</h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
          </div>
        </div>

        <Card className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              {item.photo ? (
                <img src={item.photo} alt={item.ItemName} className="w-full h-48 object-cover rounded" />
              ) : (
                <div className="h-48 bg-muted flex items-center justify-center rounded">
                  <Package className="h-12 w-12 text-muted-foreground/60" />
                </div>
              )}
            </div>
            <div className="md:col-span-2">
              <div className="mb-4">
                <div className="text-sm text-muted-foreground">Description</div>
                <div className="text-foreground mt-1">{item.description || item.desc || '-'}</div>
              </div>

              <div className="mb-4">
                <div className="text-sm text-muted-foreground">Found at</div>
                <div className="text-foreground mt-1 flex items-center gap-2"><MapPin className="h-4 w-4" />{item.location || item.locationFound || '-'}</div>
              </div>

              <div className="mb-4">
                <div className="text-sm text-muted-foreground">Date Found</div>
                <div className="text-foreground mt-1"><Calendar className="h-4 w-4 inline mr-2" />{item.dateFound ? new Date(item.dateFound).toLocaleDateString() : '-'}</div>
              </div>

              <div className="mb-2 text-sm text-muted-foreground">Reported by</div>
              <div className="text-foreground">{item.nameOfFinder || item.reportedBy || 'Unknown'}</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
