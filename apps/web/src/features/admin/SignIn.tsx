import { type SubmitEvent, useState } from "react";
import { signIn } from "../../api/adminClient";
import { ApiError } from "../../api/client";
import { usePageTitle } from "../../lib/usePageTitle";
import { setAdminSession } from "./adminSession";

export function SignIn({ expired }: { expired: boolean }) {
  usePageTitle("Admin sign in");
  const [problem, setProblem] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const password = String(new FormData(event.currentTarget).get("password"));
    if (!password) return setProblem("Enter the password.");
    setSending(true);
    setProblem("");
    try {
      await signIn(password);
      setAdminSession("in");
    } catch (error) {
      setProblem(explain(error));
      setSending(false);
    }
  }

  return (
    <>
      <h1>Sign in</h1>
      {expired && <p>Your session ended. Sign in to continue where you were.</p>}
      <form noValidate onSubmit={submit}>
        <div className="field">
          <label htmlFor="password">Admin password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" autoFocus required />
        </div>
        <p role="alert" className="form-problem">
          {problem}
        </p>
        <button type="submit" aria-disabled={sending}>
          {sending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </>
  );
}

function explain(error: unknown) {
  if (error instanceof ApiError) {
    const { minutes = 15 } = error.details ?? {};
    if (error.status === 401) return "That password is not correct.";
    if (error.status === 429) {
      return `Too many failed attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
    }
    if (error.status === 503) return "The admin password has not been set up on this site.";
  }
  return "We could not sign you in right now. Please try again.";
}
