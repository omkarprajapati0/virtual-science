import { Link, useSearchParams } from "react-router-dom";
import { courses } from "../../shared/courses.js";
import { hubActivities, labSubjects } from "../data/subjectLibrary.js";

const subjects = ["All", ...courses.map(course => course.short), ...labSubjects.map(subject => subject.title)];
const activitiesInLab = [
  ...courses.flatMap(course => course.practicals.map(practical => ({
    id: practical.id,
    title: practical.title,
    subject: course.short,
    category: `Practical ${practical.number}`,
    tone: course.id === 'dt' ? 'sage' : 'lavender',
    icon: course.short,
    description: practical.theory,
    objective: 'Try the interactive model, record your observations, and check your understanding with the topic quiz.',
    path: `/subjects/${course.id}/${practical.id}`,
  }))),
  ...hubActivities,
];

export default function VirtualLabPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSubject = searchParams.get("subject");
  const subject = subjects.includes(requestedSubject) ? requestedSubject : "All";
  const selectSubject = (label) => {
    setSearchParams(label === "All" ? {} : { subject: label }, { replace: true });
  };
  const activities = subject === "All" ? activitiesInLab : activitiesInLab.filter((activity) => activity.subject === subject);
  return (
    <section className="section container activity-hub-page">
      <header className="activity-hub-header">
        <div>
          <p className="eyebrow">INTERACTIVE SCIENCE ACTIVITIES</p>
          <h1>Choose an experiment and start learning.</h1>
          <p className="muted activity-hub-intro">Explore DT and DTM practicals, science, electronics, communication systems, machines, algorithms, and civil engineering models. Every activity runs directly in your browser.</p>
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
            <div className="activity-card-top"><span className="activity-number">{String(index + 1).padStart(2, "0")}</span><span className="activity-ready">Ready to start</span></div>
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
        <div><strong>How it works</strong><p>Choose an activity, try its guided controls, and mark it complete. Where a quiz is available, submit it to save your score.</p></div>
        <Link className="text-button" to="/dashboard">View my progress ↗</Link>
      </section>
    </section>
  );
}
