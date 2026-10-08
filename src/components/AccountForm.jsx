import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import { saveToken } from "../lib/authStorage.js";
export default function AccountForm({ mode }) {
  const register = mode === "register";
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    if (register && !form.elements.name.value.trim()) {
      setMessage("Please enter your name.");
      form.elements.name.focus();
      return;
    }
    if (
      register &&
      form.elements.password.value !== form.elements.confirmPassword.value
    ) {
      setMessage("Passwords do not match. Please check both password fields.");
      form.elements.confirmPassword.focus();
      return;
    }
    setMessage("");
    setBusy(true);
    try {
      const payload = {
        email: form.elements.email.value,
        password: form.elements.password.value,
      };
      if (register) payload.name = form.elements.name.value;
      const result = await apiRequest(
        register ? "/auth/register" : "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
      );

      if (result.data?.token) {
        saveToken(result.data.token);
        const next = location.state?.from;
        navigate(typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard", { replace: true });
      } else if (register) {
        navigate('/login', { replace: true });
      } else {
        throw new Error('Login could not be completed. Please try again.');
      }
    } catch (error) {
      setMessage(error.message);
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} onInput={() => setMessage("")}>
      {register && (
        <label htmlFor="name">
          Full name
          <input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Your full name"
            required
            maxLength={100}
          />
        </label>
      )}
      <label htmlFor="email">
        Email address
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          maxLength={254}
        />
      </label>
      <label htmlFor="password">
        Password
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={register ? "new-password" : "current-password"}
          placeholder={
            register ? "8+ characters (max 72 UTF-8 bytes)" : "Enter your password"
          }
          required
          minLength={register ? 8 : undefined}
          maxLength={128}
          aria-describedby="form-note"
        />
      </label>
      {register && (
        <>
          <label htmlFor="confirmPassword">
            Confirm password
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              required
              maxLength={128}
            />
          </label>
          <label htmlFor="role">
            Role
            <select
              id="role"
              name="role"
              defaultValue="student"
              aria-describedby="role-note"
            >
              <option value="student">Student</option>
              <option value="admin" disabled>
                Admin — invitation required
              </option>
            </select>
          </label>
          <p id="role-note" className="small muted">
            Admin access is invitation-only and cannot be selected during public
            registration.
          </p>
        </>
      )}
      <p id="form-note" className="small muted">
        Sign in to save your practicals, quiz results and progress.
      </p>
      <button type="submit" disabled={busy} className="button full-width">
        {busy ? "Please wait…" : register ? "Create account" : "Log in"}{" "}
        <span aria-hidden="true">↗</span>
      </button>
      <p role="status" className={message ? "form-message form-error" : "sr-only"}>
        {message}
      </p>
      <p className="form-switch">
        {register ? "Already have an account?" : "New to the lab?"}{" "}
        <Link to={register ? "/login" : "/register"}>
          {register ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
