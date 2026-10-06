import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api.js";

const blankExperiment = {
  id: "",
  title: "",
  subject: "Physics",
  category: "",
  symbol: "",
  tone: "sage",
  duration: "",
  description: "",
  objective: "",
  equipment: "",
};

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "—";
}

export default function AdminPage() {
  const [learningStudents, setLearningStudents] = useState([]);
  const [experiments, setExperiments] = useState([]);
  const [students, setStudents] = useState([]);
  const [progress, setProgress] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [form, setForm] = useState(blankExperiment);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAdminData = async () => {
    const [
      experimentResponse,
      studentResponse,
      progressResponse,
      performanceResponse,
    ] = await Promise.all([
      apiRequest("/admin/experiments"),
      apiRequest("/admin/students"),
      apiRequest("/admin/progress"),
      apiRequest("/admin/performance"),
    ]);
    setExperiments(experimentResponse.data);
    setStudents(studentResponse.data);
    setProgress(progressResponse.data);
    setPerformance(performanceResponse.data);
  };

  useEffect(() => {
    apiRequest("/learning/students").then(({data}) => setLearningStudents(data)).catch(e => setError(e.message));
    loadAdminData().catch((loadError) => setError(loadError.message));
  }, []);

  const updateField = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));

  const submitExperiment = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await apiRequest(
        editingId ? `/admin/experiments/${editingId}` : "/admin/experiments",
        {
          method: editingId ? "PATCH" : "POST",
          body: JSON.stringify(form),
        },
      );
      setMessage(editingId ? "Experiment updated." : "Experiment added.");
      setForm(blankExperiment);
      setEditingId(null);
      await loadAdminData();
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  const editExperiment = (experiment) => {
    setEditingId(experiment.id);
    setForm(
      Object.fromEntries(
        Object.keys(blankExperiment).map((key) => [key, experiment[key] || ""]),
      ),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteExperiment = async (id) => {
    if (!window.confirm("Delete this experiment and its progress records?"))
      return;
    try {
      await apiRequest(`/admin/experiments/${id}`, { method: "DELETE" });
      setMessage("Experiment deleted.");
      await loadAdminData();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  return (
    <section className="section container admin-page">
      <header className="admin-header">
        <div>
          <p className="eyebrow">ADMIN / MANAGEMENT</p>
          <h1>Teacher dashboard</h1>
          <p className="muted">
            Manage experiment content and review student learning activity.
          </p>
        </div>
        <span className="virtual-lab-badge">Admin only</span>
      </header>
      {(message || error) && (
        <p
          className={error ? "admin-message admin-error" : "admin-message"}
          role="status"
        >
          {error || message}
        </p>
      )}
      <section className="admin-panel">
        <h2>Subject learning performance</h2>
        <div className="admin-table-wrap"><table><thead><tr><th>Student</th><th>Attempts</th><th>Quiz average</th><th>Test average</th><th>Topics complete</th><th>Needs practice</th></tr></thead><tbody>{learningStudents.map(student => <tr key={student._id}><th>{student.name}<br/><small>{student.email}</small></th><td>{student.attemptCount}</td><td>{student.quizScore === null ? "Not assessed" : `${student.quizScore}%`}</td><td>{student.testScore === null ? "Not assessed" : `${student.testScore}%`}</td><td>{student.progress}%</td><td>{student.subjects.filter(s => s.strength === "Needs practice").map(s => s.short).join(", ") || "None identified"}</td></tr>)}</tbody></table></div>
      </section>
      <section className="admin-panel">
        <div className="admin-section-heading">
          <div>
            <span className="experiment-label">Experiment management</span>
            <h2>{editingId ? "Edit experiment" : "Add experiment"}</h2>
          </div>
          {editingId && (
            <button
              className="button button-secondary"
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(blankExperiment);
              }}
            >
              Cancel edit
            </button>
          )}
        </div>
        <form className="admin-form" onSubmit={submitExperiment}>
          <div className="admin-form-grid">
            {Object.keys(blankExperiment).map((field) => (
              <label key={field}>
                {field}
                <input
                  name={field}
                  value={form[field]}
                  onChange={updateField}
                  required
                />
              </label>
            ))}
          </div>
          <button className="button" type="submit">
            {editingId ? "Save changes" : "Add experiment"}
          </button>
        </form>
      </section>
      <section className="admin-panel">
        <div className="admin-section-heading">
          <div>
            <span className="experiment-label">Catalog</span>
            <h2>Experiments</h2>
          </div>
          <span className="admin-count">{experiments.length} total</span>
        </div>
        <div className="admin-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Subject</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {experiments.map((experiment) => (
                <tr key={experiment.id}>
                  <th>{experiment.title}</th>
                  <td>{experiment.subject}</td>
                  <td>{experiment.category}</td>
                  <td>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => editExperiment(experiment)}
                    >
                      Edit
                    </button>
                    <button
                      className="text-button admin-delete"
                      type="button"
                      onClick={() => deleteExperiment(experiment.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="admin-report-grid">
        <section className="admin-panel">
          <div className="admin-section-heading">
            <div>
              <span className="experiment-label">Students</span>
              <h2>Student accounts</h2>
            </div>
            <span className="admin-count">{students.length}</span>
          </div>
          <div className="admin-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <th>{student.name}</th>
                    <td>{student.email}</td>
                    <td>{formatDate(student.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-section-heading">
            <div>
              <span className="experiment-label">Progress</span>
              <h2>Student progress</h2>
            </div>
            <span className="admin-count">{progress.length}</span>
          </div>
          <div className="admin-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Experiment</th>
                  <th>Status</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {progress.map((item) => (
                  <tr key={item._id}>
                    <th>{item.user?.name}</th>
                    <td>{item.experiment?.title}</td>
                    <td>{item.status}</td>
                    <td>{item.quizScore ?? "—"}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <section className="admin-panel">
        <div className="admin-section-heading">
          <div>
            <span className="experiment-label">Quiz performance</span>
            <h2>Scores and attempts</h2>
          </div>
          <span className="admin-count">{performance.length} results</span>
        </div>
        <div className="admin-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Experiment</th>
                <th>Score</th>
                <th>Attempts</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              {performance.map((item) => (
                <tr key={item.id}>
                  <th>{item.student?.name}</th>
                  <td>{item.experiment?.title}</td>
                  <td>{item.score}%</td>
                  <td>{item.attempts}</td>
                  <td>{formatDate(item.completedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
