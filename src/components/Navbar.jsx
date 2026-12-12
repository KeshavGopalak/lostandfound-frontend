import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, Package, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";
import { Button } from "./ui/button";
import { ThemeToggle } from "./ThemeToggle";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Browse items", href: "/browse" },
  { name: "Report a found item", href: "/report", protected: true },
  { name: "My claims", href: "/claims", protected: true },
  { name: "Contact", href: "/contact" },
  { name: "Staff access", href: "/adminlogin" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();

  const handleProtectedLink = (event, link) => {
    setIsOpen(false);
    if (link.protected && !auth.isAuthenticated) {
      event.preventDefault();
      toast({
        title: "Sign in first",
        description: `Sign in to access ${link.name.toLowerCase()}.`,
      });
      navigate("/signin");
    }
  };

  const links = (mobile = false) => navLinks.map((link) => (
    <NavLink
      key={link.name}
      to={link.href}
      end={link.href === "/"}
      className={mobile ? undefined : "site-nav__link"}
      onClick={(event) => handleProtectedLink(event, link)}
    >
      {link.name}
    </NavLink>
  ));

  return (
    <nav className="site-nav" aria-label="Main navigation">
      <div className="site-nav__inner">
        <Link to="/" className="site-brand" aria-label="Lost and Found home">
          <span className="site-brand__mark"><Package className="h-5 w-5" aria-hidden="true" /></span>
          <span className="site-brand__name">Lost &amp; Found</span>
        </Link>

        <div className="site-nav__links">{links()}</div>

        <div className="site-nav__actions">
          <ThemeToggle />
          {auth.isAuthenticated ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/profile")}>
                {auth.profile?.username || auth.user?.username || auth.user?.email || "My account"}
              </Button>
              <Button variant="outline" size="sm" onClick={() => { auth.logout(); navigate("/"); }}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm"><Link to="/signin">Sign in</Link></Button>
              <Button asChild size="sm"><Link to="/signup">Create account</Link></Button>
            </>
          )}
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
          <div className="flex flex-col">{links(true)}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            {auth.isAuthenticated ? (
              <>
                <Button variant="outline" onClick={() => { setIsOpen(false); navigate("/profile"); }}>My account</Button>
                <Button variant="ghost" onClick={() => { auth.logout(); setIsOpen(false); navigate("/"); }}>Sign out</Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline"><Link to="/signin" onClick={() => setIsOpen(false)}>Sign in</Link></Button>
                <Button asChild><Link to="/signup" onClick={() => setIsOpen(false)}>Create account</Link></Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
