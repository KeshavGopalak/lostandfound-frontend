import { useState, useMemo, useEffect } from "react";
import { Search, Filter, Package, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import apiFetch from "@/lib/apiFetch";
import { toast } from "@/hooks/use-toast";
import { getBackendUrl } from "@/lib/backendUrl";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogClose,
} from "@/components/ui/dialog";

const backend = getBackendUrl();

async function getItems() {
  try {
    const res = await fetch(`${backend}/users/reports`);
    if (!res.ok) {
      console.error('Failed to fetch items:', res.status, res.statusText);
      return [];
    }
    const data = await res.json();
    return data || [];
  } catch (err) {
    console.error('Failed to fetch items from API', err);
    return [];
  }
}


function normalizeCategory(raw) {
  if (!raw) return "other";
  const c = String(raw).toLowerCase();
  if (c.includes("accessor")) return "accessories";
  if (c.includes("book")) return "books";
  if (c.includes("cloth")) return "clothing";
  if (c.includes("elect")) return "electronics";
  if (c.includes("jewel")) return "jewelry";
  if (c.includes("document")) return "documents";
  if (c.includes("sport")) return "sports";
  return "other";
}

function normalizeItem(raw) {
  return {
    id: raw._id ?? raw.id ?? undefined,
    name: raw.ItemName ?? raw.name ?? raw.itemName ?? "",
    category: normalizeCategory(raw.category ?? raw.categoryName ?? raw.Category),
    description: raw.description ?? raw.desc ?? "",
    locationFound: raw.locationFound ?? raw.location ?? "",
    dateFound: raw.dateFound ?? raw.date ?? new Date().toISOString(),
    photo: raw.photo ?? raw.image ?? null,
    status: "approved",
    reportedBy: raw.nameOfFinder ?? raw.reportedBy ?? "Name not listed",
  };
}

export function BrowseItems() {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();

  // claim modal state
  const [claimOpen, setClaimOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [claimName, setClaimName] = useState(auth.profile?.username || auth.user?.username || "");
  const [claimEmail, setClaimEmail] = useState(auth.profile?.email || auth.user?.email || "");
  const [claimNote, setClaimNote] = useState("");

  useEffect(() => {
    let active = true;

    async function loadItems() {
      setLoading(true);
      const data = await getItems();
      if (!active) return;

      const normalized = data.map(normalizeItem);
      setItems(normalized);
      setLoading(false);

      const openId = location?.state?.openClaimItemId;
      if (openId) {
        const match = normalized.find((it) => it.id === openId);
        if (match) {
          setSelectedItem(match);
          setClaimOpen(true);
        }
        navigate(location.pathname, { replace: true, state: {} });
      }
    }

    loadItems();

    return () => {
      active = false;
    };
  }, [location?.pathname, location?.state?.openClaimItemId]);

  async function handleSubmitClaim(e) {
    e?.preventDefault?.();
    if (!claimName.trim() || !claimEmail.trim() || !claimNote.trim() || !selectedItem?.id) {
      toast({ title: "Complete the claim form", description: "Add your name, email, and a detail that helps identify the item." });
      return;
    }

    try {
      const res = await apiFetch(`${backend}/users/claims`, {
        method: "POST",
        body: JSON.stringify({
          reportId: selectedItem.id,
          claimantName: claimName.trim(),
          claimantEmail: claimEmail.trim(),
          claimMessage: claimNote.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Couldn't send your claim.");
      }
      toast({ title: "Claim sent", description: "The school team will review it." });
      setClaimOpen(false);
      setClaimNote("");
      navigate("/claims");
    } catch (err) {
      toast({ title: "Couldn't send your claim", description: err.message || String(err) });
    }
  }

  const categories = useMemo(() => {
    const cats = new Set(items.map((item) => item.category));
    return Array.from(cats).sort();
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.locationFound.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, selectedCategory]);

  if (loading) {
    return (
      <main className="catalog-page">
        <div className="catalog-page__loading">
          <Package className="h-8 w-8 text-primary" aria-hidden="true" />
          <p className="text-muted-foreground">Loading listings...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="catalog-page">
      <header className="catalog-page__heading">
        <div>
          <div className="section-eyebrow">The property desk</div>
          <h1>Items handed in</h1>
          <p>Search by item, description, place, or category.</p>
        </div>
        <span className="catalog-page__count">{filteredItems.length} {filteredItems.length === 1 ? "listing" : "listings"}</span>
      </header>

      <div className="catalog-filter">
        <div className="catalog-filter__search">
          <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            type="text"
            aria-label="Search listings"
            placeholder="Bag, wallet, library..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <label className="catalog-filter__category">
          <Filter className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Filter by category</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="border border-input bg-background text-sm"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filteredItems.length > 0 ? (
        <div className="catalog-list">
          {filteredItems.map((item) => (
            <article key={item.id} className="catalog-item">
              <div className="catalog-item__photo">
                {item.photo ? (
                  <img src={item.photo} alt={item.name} />
                ) : (
                  <Package className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
                )}
              </div>
              <div className="catalog-item__main">
                <div className="catalog-item__meta">
                  <span>{item.category}</span>
                  <span className={`catalog-item__status ${item.status}`}>{item.status === "approved" ? "Available" : "Under review"}</span>
                </div>
                <h2>{item.name || "Name not listed"}</h2>
                <p>{item.description || "No description added."}</p>
              </div>
              <div className="catalog-item__details">
                <span><MapPin className="h-4 w-4" aria-hidden="true" />{item.locationFound || "Place not listed"}</span>
                <span><Calendar className="h-4 w-4" aria-hidden="true" />{new Date(item.dateFound).toLocaleDateString()}</span>
                <small>Reported by {item.reportedBy}</small>
              </div>
              <div className="catalog-item__actions">
                <Button
                  variant={item.status === "approved" ? "default" : "outline"}
                  disabled={item.status !== "approved"}
                  onClick={() => {
                    setSelectedItem(item);
                    setClaimOpen(true);
                  }}
                >
                  {item.status === "approved" ? "Claim this item" : "Awaiting review"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="catalog-empty">
          <Package className="h-7 w-7 text-primary" aria-hidden="true" />
          <h2>No listings to show</h2>
          <p>Try another search or category, or check with the school office.</p>
        </div>
      )}
      <Dialog open={claimOpen} onOpenChange={setClaimOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Claim this item</DialogTitle>
            <DialogDescription>
              Add a detail that will help the school team confirm it's yours.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-muted-foreground">Item</label>
              <div className="text-foreground font-medium">{selectedItem?.name || "-"}</div>
            </div>
            <div>
              <label className="block text-sm text-muted-foreground">Your name</label>
              <Input value={claimName} onChange={(e) => setClaimName(e.target.value)} placeholder="Your name" />
            </div>
            <div>
              <label className="block text-sm text-muted-foreground">Email address</label>
              <Input value={claimEmail} onChange={(e) => setClaimEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm text-muted-foreground">What makes it yours?</label>
              <textarea
                className="w-full rounded-md border px-3 py-2"
                value={claimNote}
                onChange={(e) => setClaimNote(e.target.value)}
                placeholder="Share a detail only the owner would know."
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <DialogClose>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button  type="button" variant="premium" onClick={handleSubmitClaim}>
              Send claim
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

