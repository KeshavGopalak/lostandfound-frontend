import { ArrowUpRight, BookOpen, Check, KeyRound, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";

export function Hero() {
  return (
    <section className="home-hero">
      <div className="home-hero__layout">
        <div>
          <div className="home-hero__eyebrow">Campus lost property</div>
          <h1 className="home-hero__title">
            Lost something? <em>Start here.</em>
          </h1>
          <p className="home-hero__copy">
            Check what has been handed in, report something you found, and help
            it get back to its owner.
          </p>
          <div className="home-hero__actions">
            <Button asChild size="lg">
              <Link to="/browse">
                Search listings <Search aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/report">Report a found item</Link>
            </Button>
          </div>
          <div className="home-hero__note">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <strong>Found something?</strong> Add where and when you found it.
              Staff check each report before it appears in the listings.
            </span>
          </div>
        </div>

        <aside className="property-ticket" aria-label="How the property desk works">
          <div className="property-ticket__top">
            <div>
              <div className="property-ticket__label">Property desk · Guide 01</div>
              <h2 className="property-ticket__heading">One item. One clear record.</h2>
            </div>
            <span className="property-ticket__stamp">On record</span>
          </div>

          <div className="property-ticket__rows">
            <div className="property-ticket__row">
              <span><BookOpen className="mr-2 inline h-4 w-4" aria-hidden="true" />Search</span>
              <span>Items handed in</span>
            </div>
            <div className="property-ticket__row">
              <span><KeyRound className="mr-2 inline h-4 w-4" aria-hidden="true" />Make a claim</span>
              <span>Tell us what makes it yours</span>
            </div>
            <div className="property-ticket__row">
              <span><Check className="mr-2 inline h-4 w-4" aria-hidden="true" />Follow up</span>
              <span>The school team reviews it</span>
            </div>
          </div>
          <div className="property-ticket__footer">
            <span>Keep one identifying detail private for your claim.</span>
            <ArrowUpRight className="ml-auto h-4 w-4" aria-hidden="true" />
          </div>
        </aside>
      </div>
    </section>
  );
}
