import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Package } from "lucide-react";
import { Button } from "./ui/button";
import { ThemeToggle } from "./ThemeToggle";
import { toast } from "@/hooks/use-toast";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Report Item", href: "/report" },
  { name: "Browse Items", href: "/browse" },
  { name: "My Claims", href: "/claims" },
  // { name: "Admin", href: "/admin" },
  { name: "Contact", href: "/contact" },
  { name: "Admin Login", href: "/adminlogin" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();

  const requireAuth = (href, label) => {
    if (!auth.isAuthenticated) {
      toast({ title: "Sign in required", description: `You need to be signed in to access ${label}.` });
      navigate("/signin");
      return true;
    }
    navigate(href);
    return false;
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <div className="liquid-glass rounded-[22px] px-5 py-3 md:px-6 flex items-center justify-between">
          {/* Logo */}
          <motion.a
            href="/"
            className="flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Package className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">Lost & Found</span>
          </motion.a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const protectedLink = ["Report Item", "My Claims"].includes(link.name);
              return (
                <motion.a
                  key={link.name}
                  href={link.href}
                  className="text-sm font-medium text-muted-foreground/80 hover:text-foreground transition-colors"
                  whileHover={{ y: -2 }}
                  onClick={(event) => {
                    if (protectedLink && !auth.isAuthenticated) {
                      event.preventDefault();
                      requireAuth(link.href, link.name);
                    }
                  }}
                >
                  {link.name}
                </motion.a>
              );
            })}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            {auth.isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>
                  {auth.profile?.username || auth.user?.username || auth.user?.email || 'Me'}
                </Button>
                <Button variant="outline" size="sm" onClick={() => { auth.logout(); navigate('/'); }}>Logout</Button>
              </div>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <a href="/signin">Sign in</a>
                </Button>
                <Button asChild variant="default" size="sm">
                  <a href="/signup">Get Started</a>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-3">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="glass-strong rounded-2xl mt-2 p-6 md:hidden"
            >
              <div className="flex flex-col gap-4">
                {navLinks.map((link) => {
                  const protectedLink = ["Report Item", "My Claims"].includes(link.name);
                  return (
                    <a
                      key={link.name}
                      href={link.href}
                      className="text-base font-medium text-muted-foreground hover:text-foreground transition-colors"
                      onClick={(event) => {
                        setIsOpen(false);
                        if (protectedLink && !auth.isAuthenticated) {
                          event.preventDefault();
                          requireAuth(link.href, link.name);
                        }
                      }}
                    >
                      {link.name}
                    </a>
                  );
                })}
                <div className="h-px bg-border my-2" />
                {!auth.isAuthenticated && (
                  <Button asChild variant="ghost" className="justify-start">
                    <a href="/signin">Sign in</a>
                  </Button>
                )}
                <Button asChild variant="default">
                  <a href="/signup">Get Started</a>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
