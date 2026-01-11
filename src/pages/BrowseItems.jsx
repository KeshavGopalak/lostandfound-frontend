import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Package, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogClose,
} from "@/components/ui/dialog";

const backend = import.meta.env.VITE_BACKEND ?? import.meta.env.BACKEND ?? process.env.BACKEND ?? 'http://localhost:5001';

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


const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3 },
  },
};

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
    status: raw.approved ? "approved" : "pending",
    reportedBy: raw.nameOfFinder ?? raw.reportedBy ?? "Unknown",
  };
}

function getCategoryIcon(category) {
  return <Package className="h-5 w-5 inline mr-2" />;
}

function getStatusColor(status) {
  if (status === "approved") return "bg-green-500/20 text-green-500 border-green-500/50";
  if (status === "pending") return "bg-yellow-500/20 text-yellow-500 border-yellow-500/50";
  return "bg-gray-500/20 text-gray-500 border-gray-500/50";
}

export function BrowseItems() {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // claim modal state
  const [claimOpen, setClaimOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [claimName, setClaimName] = useState("");
  const [claimEmail, setClaimEmail] = useState("");
  const [claimNote, setClaimNote] = useState("");

  const [isAdmin, setIsAdmin] = useState(() => !!localStorage.getItem("adminAuth"));
  
  // read admin token (adminAuth persisted by AdminLogin)
  const adminAuth = (() => {
    try {
      return JSON.parse(localStorage.getItem("adminAuth") || "null");
    } catch (e) {
      return null;
    }
  })();
  const adminToken = adminAuth?.token ?? null;


  const location = useLocation();

  useEffect(() => {
    async function loadItems() {
      setLoading(true);
      const data = await getItems();
      const normalized = data.map(normalizeItem);
      setItems(normalized);
      setLoading(false);

      // If navigation requested opening a claim modal for a specific item, open it
      const openId = location?.state?.openClaimItemId;
      if (openId) {
        const match = normalized.find((it) => it.id === openId);
        if (match) {
          setSelectedItem(match);
          setClaimOpen(true);
        }
        // clear the navigation state so it doesn't reopen on future navigations
        navigate(location.pathname, { replace: true, state: {} });
      }

      if (isAdmin) {
        console.log("is admin is true");
      }
    }
    loadItems();
  }, [isAdmin, location?.state]);

  async function toggleApproval(reportId) {
    if (!adminToken) {
      alert("Admin token not found. Please sign in as admin.");
      return;
    }
    try {
      const res = await fetch(`${backend}/users/reports/${reportId}/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || res.statusText || "Failed to toggle approval");
      }
      // optimistic UI update
      setItems((prev) =>
        prev.map((it) => (it.id === reportId ? { ...it, status: it.status === "approved" ? "pending" : "approved" } : it))
      );
    } catch (err) {
      console.error("Toggle approval error", err);
      alert(err.message || "Failed to toggle approval");
    }
  }

  function handleSubmitClaim(e) {
    e?.preventDefault?.();
    fetch(`${backend}/users/claims`, {
      method: 'POST',
      headers: {  
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({  
        reportId: selectedItem.id,
        claimantName: claimName,
        claimantEmail: claimEmail,
        claimMessage: claimNote,
      }),
    }).then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({})); 
      }

  }).catch((err) => {
      console.error('Claim submission error', err);
    });
    
    // For now simulate claim submission — close modal and navigate to claims page
    setClaimOpen(false);
    // remember claimant info locally to help matching on Claims page
    try {
      if (claimEmail) localStorage.setItem("lastClaimantEmail", claimEmail);
      if (claimName) localStorage.setItem("lastClaimantName", claimName);
    } catch (e) {}
    setClaimName("");
    setClaimEmail("");
    setClaimNote("");
    // navigate to claims or show confirmation
    navigate("/claims");
    // you can replace with API call to submit claim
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
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-16">
          <Package className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Browse Lost & Found Items</h1>
        <p className="text-muted-foreground">
          Search through reported items to find what you're looking for
        </p>
      </div>

      <div className="mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, description, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-input bg-background rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredItems.map((item) => (
            <motion.div key={item.id} variants={itemVariants}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col h-full">
                {item.photo ? (
                  <div className="relative h-48 bg-muted overflow-hidden">
                    <img
                      src={item.photo}
                      alt={item.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="relative h-48 bg-muted flex items-center justify-center">
                    <Package className="h-16 w-16 text-muted-foreground/50" />
                  </div>
                )}
                <div className="p-5 flex-grow flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {getCategoryIcon(item.category)}
                        {item.name}
                      </h3>
                      <Badge variant="outline" className="mt-1">
                        {item.category}
                      </Badge>
                    </div>
                    <Badge className={getStatusColor(item.status)}>
                      {item.status === "approved"
                        ? "Available"
                        : item.status === "pending"
                        ? "Pending"
                        : "Claimed"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 flex-grow">
                    {item.description}
                  </p>
                  <div className="space-y-2 text-sm text-muted-foreground border-t border-border pt-4 mb-4">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>{item.locationFound}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(item.dateFound).toLocaleDateString()}</span>
                    </div>
                    <div className="text-xs">
                      <span className="text-muted-foreground">
                        Reported by: {item.reportedBy}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant={item.status === "approved" ? "premium" : "outline"}
                    className="w-full"
                    disabled={item.status !== "approved"}
                    onClick={() => {
                      setSelectedItem(item);
                      setClaimOpen(true);
                    }}
                  >
                    {item.status === "approved"
                      ? "Claim Item"
                      : item.status === "pending"
                      ? "Under Review"
                      : "Already Claimed"}
                  </Button>
                  {isAdmin && (
                    <Button
                      variant={item.status === "approved" ? "destructive" : "outline"}
                      className="w-full mt-2"
                      onClick={() => toggleApproval(item.id)}
                    >
                      {item.status === "approved" ? "Approved" : "Not Approved"}
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <Package className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">No items found</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Try adjusting your search criteria or filters. If an item you're looking for isn't
            listed, contact the school office.
          </p>
        </motion.div>
      )}
      <Dialog open={claimOpen} onOpenChange={setClaimOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Claim Item</DialogTitle>
            <DialogDescription>
              Fill out the form below to submit a claim for this item.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-muted-foreground">Item</label>
              <div className="text-foreground font-medium">{selectedItem?.name || "-"}</div>
            </div>
            <div>
              <label className="block text-sm text-muted-foreground">Your name</label>
              <Input value={claimName} onChange={(e) => setClaimName(e.target.value)} placeholder="Full name" />
            </div>
            <div>
              <label className="block text-sm text-muted-foreground">Email</label>
              <Input value={claimEmail} onChange={(e) => setClaimEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm text-muted-foreground">Note</label>
              <textarea
                className="w-full rounded-md border px-3 py-2"
                value={claimNote}
                onChange={(e) => setClaimNote(e.target.value)}
                placeholder="Any additional info"
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <DialogClose>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button  type="button" variant="premium" onClick={handleSubmitClaim}>
              Submit Claim
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

