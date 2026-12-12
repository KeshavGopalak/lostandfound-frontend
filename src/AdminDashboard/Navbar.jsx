import { useState } from "react";
import { Link } from "react-router-dom";
import { LogOut, Menu, Package, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

const navLinks = [
  { name: "Overview", href: "/admin" },
  { name: "Items", href: "/admin/items" },
  { name: "Claims", href: "/admin/claims" },
  { name: "Accounts", href: "/admin/accounts" },
];

export default function AdminNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const signOut = () => {
    localStorage.removeItem("adminAuth");
    window.location.replace("/adminlogin");
  };

  return (
    <nav className="site-nav" aria-label="Staff navigation">
      <div className="site-nav__inner">
        <Link to="/admin" className="site-brand" aria-label="Lost and Found staff home">
          <span className="site-brand__mark"><Package className="h-5 w-5" aria-hidden="true" /></span>
          <span className="site-brand__name">Property desk</span>
        </Link>

        <div className="site-nav__links">
          {navLinks.map((link) => (
            <Link key={link.name} to={link.href} className="site-nav__link">{link.name}</Link>
          ))}
        </div>

        <div className="site-nav__actions">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm"><Link to="/">Public site</Link></Button>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" />Sign out
          </Button>
        </div>

        <div className="site-nav__mobile-actions">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            aria-label={isOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {isOpen && (
        <div className="site-nav__mobile-menu">
          <div className="flex flex-col">
            {navLinks.map((link) => (
              <Link key={link.name} to={link.href} onClick={() => setIsOpen(false)}>{link.name}</Link>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button asChild variant="ghost">
              <Link to="/" onClick={() => setIsOpen(false)}>Public site</Link>
            </Button>
            <Button variant="outline" onClick={signOut}>
              <LogOut className="mr-2 h-4 w-4" />Sign out
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}
