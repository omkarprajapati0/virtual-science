import { Link, useSearchParams } from "react-router-dom";
import { hubActivities, labSubjects } from "../data/subjectLibrary.js";

const subjects = ["All", ...labSubjects.map(subject => subject.title)];

export default function VirtualLabPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSubject = searchParams.get("subject");
  const subject = subjects.includes(requestedSubject) ? requestedSubject : "All";
  const selectSubject = (label) => {
    setSearchParams(label === "All" ? {} : { subject: label }, { replace: true });
  };
  const activities = subject === "All" ? hubActivities : hubActivities.filter((activity) => activity.subject === subject);
  return (
    <section className="section container activity-hub-page">
      <header className="activity-hub-header">
        <div>
          <p className="eyebrow">INTERACTIVE SCIENCE ACTIVITIES</p>
          <h1>Choose an experiment and start learning.</h1>
          <p className="muted activity-hub-intro">Explore science practicals, electronics, communication systems, machines, algorithms, and civil engineering models. Every activity runs directly in your browser.</p>
        </div>
        <span className="virtual-lab-badge">Interactive learning hub</span>
      </header>

      <div className="activity-filter-row" role="tablist" aria-label="Filter activities by subject">
        {subjects.map((label) => <button key={label} type="button" role="tab" aria-selected={subject === label} className={subject === label ? "activity-filter active" : "activity-filter"} onClick={() => selectSubject(label)}>{label}</button>)}
        <span>{activities.length} activities</span>
      </div>

      <div className="activity-hub-grid">
        {activities.map((experiment, index) => (
          <article className={`activity-hub-card ${experiment.tone}`} key={experiment.id}>
            <div className="activity-card-top"><span className="activity-number">0{index + 1}</span><span className="activity-ready">Ready to start</span></div>
            <div className="activity-hub-icon" aria-hidden="true">{experiment.icon || "✦"}</div>
            <div className="card-meta"><span>{experiment.subject} · {experiment.category}</span><span>{experiment.duration}</span></div>
            <h2>{experiment.title}</h2>
            <p>{experiment.description}</p>
            <p className="small muted"><strong>Objective:</strong> {experiment.objective}</p>
            <Link className="button full-width" to={experiment.path}>Perform activity <span aria-hidden="true">↗</span></Link>
          </article>
        ))}
      </div>

      <section className="activity-hub-note notice">
        <div><strong>How it works</strong><p>Choose an experiment, follow the guided controls, then take its quiz to save your progress.</p></div>
        <Link className="text-button" to="/dashboard">View my progress ↗</Link>
      </section>
    </section>
  );
}
