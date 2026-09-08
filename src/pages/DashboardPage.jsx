import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import SectionHeading from "../components/SectionHeading.jsx";
import ExperimentCard from "../components/ExperimentCard.jsx";
import ExperimentDialog from "../components/ExperimentDialog.jsx";
import { experiments } from "../data/experiments.js";
import { apiRequest } from "../lib/api.js";
export default function DashboardPage() {
  const [selected, setSelected] = useState(null);
  const [progress, setProgress] = useState(null);
  const [progressError, setProgressError] = useState("");
  const user = useOutletContext();
  useEffect(() => {
    apiRequest("/progress/dashboard")
      .then(({ data }) => setProgress(data))
      .catch((error) => setProgressError(error.message));
  }, []);
  const stats = progress
    ? [
        [
          "Experiments planned",
          String(progress.totalExperiments),
          "From MongoDB",
        ],
        [
          "Completed",
          `${progress.completedExperiments} / ${progress.totalExperiments}`,
          "Your saved progress",
        ],
        [
          "Average quiz score",
          `${progress.averageScore}%`,
          "Your saved scores",
        ],
        [
          "Overall progress",
          `${progress.progressPercentage}%`,
          "Completed experiments",
        ],
      ]
    : [
        ["Experiments planned", "—", "Loading progress"],
        ["Completed", "—", "Loading progress"],
        ["Average quiz score", "—", "Loading progress"],
        ["Overall progress", "—", "Loading progress"],
      ];
  return (
    <div className="container dashboard">
      <div className="notice">
        <strong>Protected student dashboard</strong>
        <span>
          Signed in as {user.name}. Activity and scores below are loaded from
          your MongoDB progress records.
        </span>
      </div>
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">YOUR LEARNING SPACE</p>
          <h1>
            Welcome, {user.name}
            <span className="accent">.</span>
          </h1>
          <p className="muted">
            Stay curious. There’s always something new to discover.
          </p>
        </div>
        <span className="badge">{user.role}</span>
      </div>
      <div className="stats-grid">
        {stats.map(([label, value, note]) => (
          <article className="stat-card" key={label}>
            <p>{label}</p>
            <strong>{value}</strong>
            <span className="small muted">{note}</span>
          </article>
        ))}
      </div>
      <div className="dashboard-columns">
        <section className="continue-card">
          <p className="eyebrow">CONTINUE LEARNING · SAMPLE</p>
          <h2>
            Let curiosity
            <br />
            set things in motion.
          </h2>
          <p>Simple Pendulum · Physics · Beginner</p>
          <p className="small">
            First planned simulation. Start with the learning objective.
          </p>
          <button
            type="button"
            className="button button-light"
            onClick={() => setSelected(experiments[0])}
          >
            Continue learning — overview <span aria-hidden="true">↗</span>
          </button>
          <span className="continue-symbol" aria-hidden="true">
            ↔
          </span>
        </section>
        <section className="panel">
          <h2>Learning progress</h2>
          <p className="small muted">Saved completion across experiments</p>
          {[
            ["Physics", progress?.completedExperiments || 0, 3],
            ["Chemistry", 0, 1],
          ].map(([label, completed, total]) => (
            <div className="progress-item" key={label}>
              <div>
                <label htmlFor={`progress-${label}`}>{label}</label>
                <span>
                  {completed}/{total} · {Math.round((completed / total) * 100)}%
                </span>
              </div>
              <progress id={`progress-${label}`} value={completed} max={total}>
                {completed}/{total}
              </progress>
            </div>
          ))}
          <p className="small muted">
            {progress
              ? `${progress.completedExperiments} completed experiment(s) · ${progress.averageScore}% average score.`
              : "Loading saved activity."}
          </p>
        </section>
      </div>
      <section className="dashboard-section">
        <SectionHeading
          eyebrow="PICK UP AN IDEA"
          title="Recommended experiments"
        />
        <div className="subject-grid">
          {[experiments[0], experiments[2]].map((experiment) => (
            <ExperimentCard
              key={experiment.id}
              experiment={experiment}
              onSelect={setSelected}
            />
          ))}
        </div>
      </section>
      <section className="dashboard-section panel">
        <SectionHeading eyebrow="RECENT ACTIVITY" title="Your experiments" />
        <div className="table-scroll">
          <table>
            <caption className="sr-only">
              Recent saved experiment activity
            </caption>
            <thead>
              <tr>
                <th scope="col">Experiment</th>
                <th scope="col">Subject</th>
                <th scope="col">Status</th>
                <th scope="col">Quiz score</th>
                <th scope="col">Overview</th>
              </tr>
            </thead>
            <tbody>
              {(progress?.recentActivity || []).map((item) => (
                <tr key={item._id}>
                  <th scope="row">{item.experiment?.title}</th>
                  <td>{item.experiment?.subject}</td>
                  <td>
                    <span className="badge">{item.status}</span>
                  </td>
                  <td>{item.quizScore ?? "—"}%</td>
                  <td>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() =>
                        setSelected(
                          experiments.find(
                            (experiment) =>
                              experiment.id === item.experiment?.id,
                          ),
                        )
                      }
                      aria-label={`View ${item.experiment?.title} overview`}
                    >
                      View ↗
                    </button>
                  </td>
                </tr>
              ))}
              {!progress?.recentActivity?.length && (
                <tr>
                  <td colSpan="5">
                    {progressError || "No completed experiments yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <div className="dashboard-bottom">
        <p className="muted">
          The virtual laboratory will be built in Phase 3.
        </p>
        <Link to="/#experiments" className="text-button">
          Browse all planned experiments ↗
        </Link>
      </div>
      <ExperimentDialog
        experiment={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
