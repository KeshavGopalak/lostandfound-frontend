import { useState, useMemo, useEffect } from "react";
import { Search, Filter, Package, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import adminFetch from "@/lib/adminFetch";
import { getBackendUrl } from "@/lib/backendUrl";

const backend = getBackendUrl();

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.items)) return data.items;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && typeof data === "object") {
    const firstArray = Object.values(data).find((value) => Array.isArray(value));
    if (Array.isArray(firstArray)) return firstArray;
  }
  return [];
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
    status: String(raw.reviewStatus || (raw.approved ? "Approved" : "Pending")).toLowerCase(),
    reportedBy: raw.nameOfFinder ?? raw.reportedBy ?? "Name not listed",
  };
}

export function ManageItems() {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadItems() {
      try {
        const res = await adminFetch(`${backend}/users/admin/reports`);
        const text = await res.text();
        const data = text ? JSON.parse(text) : [];
        if (!res.ok) throw new Error(data.message || "Couldn't load reports.");
        if (active) setItems(normalizeList(data).map(normalizeItem));
      } catch (err) {
        if (active) {
          toast({ title: "Couldn't load reports", description: err.message || String(err) });
          setItems([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadItems();
    return () => { active = false; };
  }, []);

  async function reviewItem(reportId, status) {
    try {
      const res = await adminFetch(`${backend}/users/admin/reports/${reportId}/review`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || res.statusText || "Couldn't update this report.");
      }
      setItems((prev) => prev.map((item) => item.id === reportId ? { ...item, status: status.toLowerCase() } : item));
      toast({ title: `Report ${status.toLowerCase()}`, description: data.message });
    } catch (err) {
      toast({ title: "Couldn't update report", description: err.message || String(err) });
    }
  }

  

  const safeItems = Array.isArray(items) ? items : [];

  const categories = useMemo(() => {
    const cats = new Set(safeItems.map((item) => item.category));
    return Array.from(cats).sort();
  }, [safeItems]);

  const filteredItems = useMemo(() => {
    return safeItems.filter((item) => {
      const matchesSearch =
        (item.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.locationFound || "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [safeItems, searchQuery, selectedCategory]);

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
          <div className="section-eyebrow">Staff register</div>
          <h1>Manage listings</h1>
          <p>Check each report and approve the listings that are ready to share.</p>
        </div>
        <span className="catalog-page__count">{filteredItems.length} {filteredItems.length === 1 ? "listing" : "listings"}</span>
      </header>

      <div className="catalog-filter">
        <div className="catalog-filter__search">
          <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            type="text"
            aria-label="Search listings"
            placeholder="Search by name, description, or place"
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
                  <span className={`catalog-item__status ${item.status}`}>{item.status}</span>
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
                {item.status !== "approved" && (
                  <Button variant="outline" onClick={() => reviewItem(item.id, "Approved")}>Approve</Button>
                )}
                {item.status !== "rejected" && (
                  <Button variant="destructive" onClick={() => reviewItem(item.id, "Rejected")}>Deny</Button>
                )}
                <Button variant="ghost" onClick={() => navigate(`/admin/items/${item.id}`)}>Open record</Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="catalog-empty">
          <Package className="h-7 w-7 text-primary" aria-hidden="true" />
          <h2>No listings to show</h2>
          <p>Try another search or category.</p>
        </div>
      )}
    </main>
  );
}

