import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Report what you found",
    description:
      "Add a clear photo and a general description. Save anything distinctive for the claim.",
  },
  {
    number: "02",
    title: "Search the listings",
    description:
      "Search by name, description, place, or category. Start with whatever you remember.",
  },
  {
    number: "03",
    title: "Claim a likely match",
    description:
      "Share a detail only the owner would know. The school team will review your claim and follow up.",
  },
];

export function Features() {
  return (
    <section className="home-process" id="how-it-works">
      <div className="home-process__heading">
        <div>
          <div className="section-eyebrow">Using the board</div>
          <h2>How to get an item back</h2>
        </div>
        <p>
          Lost something? Start with the listings. Picked something up? Here's
          how to report it.
        </p>
      </div>

      <div className="home-process__layout">
        <div>
          {steps.map((step) => (
            <article className="process-step" key={step.number}>
              <span className="process-step__number">{step.number}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </article>
          ))}
        </div>

        <aside className="home-process__aside">
          <h3>Looking for something?</h3>
          <p>
            Search the listings. If you spot a likely match, tell the school
            team what makes it yours.
          </p>
          <Link className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary no-underline hover:text-accent" to="/browse">
            Browse items <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
