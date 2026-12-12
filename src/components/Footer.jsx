import { Link } from "react-router-dom";
import { Package } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div className="site-footer__brand">
          <Link to="/" className="site-brand">
            <span className="site-brand__mark"><Package className="h-5 w-5" aria-hidden="true" /></span>
            <span className="site-brand__name">Lost &amp; Found</span>
          </Link>
          <p>Check what's been handed in, or claim an item that belongs to you.</p>
        </div>

        <div className="site-footer__links">
          <div>
            <h2>Use the board</h2>
            <Link to="/browse">Browse listings</Link>
            <Link to="/report">Report a found item</Link>
            <Link to="/claims">My claims</Link>
          </div>
          <div>
            <h2>Your account</h2>
            <Link to="/signin">Sign in</Link>
            <Link to="/signup">Create account</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>

        <p className="site-footer__reminder">
          Keep identifying details private until staff can verify a claim.
        </p>
      </div>
      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} School Lost &amp; Found</span>
        <Link to="/adminlogin">Staff access</Link>
      </div>
    </footer>
  );
}
