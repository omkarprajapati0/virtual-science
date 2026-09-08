import { useState } from "react";
import { Link } from "react-router-dom";
import SectionHeading from "../components/SectionHeading.jsx";
import ExperimentCard from "../components/ExperimentCard.jsx";
import ExperimentDialog from "../components/ExperimentDialog.jsx";
import { experiments } from "../data/experiments.js";
const features = [
  [
    "01",
    "Explore a virtual lab",
    "A space designed for hands-on discovery, right from your browser.",
  ],
  [
    "02",
    "Put theory into practice",
    "Adjust variables and connect scientific ideas with observable results.",
  ],
  [
    "03",
    "Learn at your own pace",
    "Repeat experiments, test your understanding, and build confidence.",
  ],
];
export default function LandingPage() {
  const [selected, setSelected] = useState(null);
  const [subject, setSubject] = useState("All subjects");
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="status-dot" /> A NEW WAY TO EXPLORE SCIENCE
          </p>
          <h1>
            Big discoveries.
            <br />
            Start with a little <em>curiosity.</em>
          </h1>
          <p className="hero-lead">
            Learn science through interactive virtual experiments. A place to
            explore, ask questions, and turn “what if” into understanding.
          </p>
          <div className="button-row">
            <Link to="/dashboard" className="button">
              Explore the preview <span aria-hidden="true">↗</span>
            </Link>
            <a href="#experiments" className="button button-outline">
              Browse experiments
            </a>
          </div>
          <p className="hero-footnote">
            <span aria-hidden="true">✓</span> Software only <span>·</span>{" "}
            Keyboard & mouse <span>·</span> No special equipment
          </p>
        </div>
        <div
          className="hero-art"
          aria-label="Decorative illustration of a pendulum, representing the first planned experiment"
        >
          <div className="art-heading">
            <span>THE DISCOVERY SERIES</span>
            <span>01 / PHYSICS</span>
          </div>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="pendulum-illustration">
            <div className="stand-top" />
            <div className="stand-pole" />
            <div className="pendulum-string">
              <div className="pendulum-bob" />
            </div>
            <div className="stand-base" />
          </div>
          <div className="formula-note">
            T = 2π√(L/g)<small>A little motion. A big idea.</small>
          </div>
          <div className="art-bottom">
            <span>Simple Pendulum</span>
            <span className="art-pill">Coming in Phase 6 ↗</span>
          </div>
        </div>
      </section>
      <div className="principles-strip">
        <div className="container">
          <span>Built around discovery</span>
          <span>
            Explore <b>↗</b>
          </span>
          <span>
            Experiment <b>↗</b>
          </span>
          <span>
            Understand <b>↗</b>
          </span>
        </div>
      </div>
      <section id="about" className="section container about-section">
        <p className="eyebrow">SCIENCE, WITHIN REACH</p>
        <div>
          <h2>
            Less imagining.
            <br />
            More understanding.
          </h2>
          <p className="muted">
            Virtual Science Lab is a college project with a simple goal: make
            practical science more accessible. We’re building a browser-based
            space where students can explore scientific ideas through guided
            experiments.
          </p>
          <p className="small muted">
            Currently available: this website and UI previews. The 3D lab,
            simulations, quizzes, and saved progress are planned for later
            phases.
          </p>
        </div>
      </section>
      <section id="features" className="section section-tinted">
        <div className="container">
          <SectionHeading
            eyebrow="DESIGNED FOR LEARNING"
            title="From a question to an “aha!”"
            description="The learning experience we’re building, one phase at a time."
          />
          <div className="three-grid">
            {features.map(([number, title, description]) => (
              <article className="feature-card" key={number}>
                <span className="feature-number">
                  {number} <span aria-hidden="true">↗</span>
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="small muted">Planned capability</span>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="subjects" className="section container">
        <SectionHeading
          eyebrow="FOLLOW YOUR CURIOSITY"
          title="Different subjects. Shared discovery."
        />
        <div className="subject-grid">
          <a
            href="#experiments"
            className="subject-card sage"
            onClick={() => setSubject("Physics")}
          >
            <span className="subject-icon" aria-hidden="true">
              ↔
            </span>
            <div>
              <h3>Physics</h3>
              <p>Motion, electricity & the nature of light</p>
              <span className="small">3 planned experiments</span>
            </div>
            <span aria-hidden="true">↗</span>
          </a>
          <a
            href="#experiments"
            className="subject-card peach"
            onClick={() => setSubject("Chemistry")}
          >
            <span className="subject-icon" aria-hidden="true">
              ⚗
            </span>
            <div>
              <h3>Chemistry</h3>
              <p>Reactions, solutions & little transformations</p>
              <span className="small">1 planned experiment</span>
            </div>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
      <section
        id="experiments"
        className="section container experiments-section"
      >
        <SectionHeading
          eyebrow="YOUR NEXT DISCOVERY"
          title="Small experiments. Big ideas."
          description="Get to know the experiments on our roadmap."
        />
        <div className="filter-row" aria-label="Filter experiments by subject">
          {["All subjects", "Physics", "Chemistry"].map((item) => (
            <button
              type="button"
              key={item}
              className={subject === item ? "filter active" : "filter"}
              aria-pressed={subject === item}
              onClick={() => setSubject(item)}
            >
              {item}
            </button>
          ))}
          <span className="small muted" aria-live="polite">
            {
              experiments.filter(
                (item) =>
                  subject === "All subjects" || item.subject === subject,
              ).length
            }{" "}
            planned experiments
          </span>
        </div>
        <div className="experiment-grid">
          {experiments
            .filter(
              (item) => subject === "All subjects" || item.subject === subject,
            )
            .map((experiment) => (
              <ExperimentCard
                key={experiment.id}
                experiment={experiment}
                onSelect={setSelected}
              />
            ))}
        </div>
        <p className="small muted">
          * Estimated learning time. Simulations are not available in this UI
          preview.
        </p>
      </section>
      <section id="how-it-works" className="section section-tinted">
        <div className="container">
          <SectionHeading
            eyebrow="A SIMPLE LEARNING JOURNEY"
            title="Explore. Try. Reflect. Repeat."
            description="Here’s how the complete lab will work once the core features are ready."
          />
          <div className="three-grid steps">
            {[
              [
                "01",
                "Choose your experiment",
                "Find a subject that interests you and read the objective and theory.",
              ],
              [
                "02",
                "Make a discovery",
                "Enter the virtual workspace, follow the procedure, and explore the controls.",
              ],
              [
                "03",
                "See how far you’ve come",
                "Review your results, take a quiz, and track what you’ve learned.",
              ],
            ].map(([number, title, description]) => (
              <article key={number}>
                <span className="step-number">{number}</span>
                <h3>{title}</h3>
                <p className="muted">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section container benefits">
        <p className="eyebrow">MORE ROOM TO LEARN</p>
        <h2>Practice freely. Build confidence.</h2>
        <div className="three-grid">
          <p>
            <strong>Accessible by design</strong>
            <br />
            Built for a normal laptop or desktop.
          </p>
          <p>
            <strong>Space to try again</strong>
            <br />
            Repeatable experiments are part of the plan.
          </p>
          <p>
            <strong>Understanding comes first</strong>
            <br />
            Clear objectives and approachable explanations.
          </p>
        </div>
      </section>
      <section className="container cta">
        <div>
          <p className="eyebrow">LET CURIOSITY TAKE THE LEAD</p>
          <h2>
            Your next “aha!”
            <br />
            starts here.
          </h2>
          <p>Take a look at the student experience we’re building.</p>
        </div>
        <Link to="/dashboard" className="button button-light">
          Preview the dashboard <span aria-hidden="true">↗</span>
        </Link>
      </section>
      <ExperimentDialog
        experiment={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
