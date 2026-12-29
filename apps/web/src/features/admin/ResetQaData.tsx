import { useState } from "react";
import { resetQaData } from "../../api/adminClient";

/** Exists only in QA. The API refuses it everywhere else. */
export function ResetQaData({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<"idle" | "confirming" | "working" | "failed">("idle");
  if (__APP_ENVIRONMENT__ !== "qa") return null;

  async function reset() {
    if (step === "working") return;
    setStep("working");
    try {
      await resetQaData();
      onDone();
    } catch {
      setStep("failed");
    }
  }

  return (
    <section className="reset-qa" aria-labelledby="reset-title">
      <h2 id="reset-title">QA data</h2>
      {step === "idle" ? (
        <button type="button" onClick={() => setStep("confirming")}>
          Reset QA data
        </button>
      ) : (
        <>
          <p>This removes every order and every product in QA, then restores the 12 sample products.</p>
          {step === "failed" && (
            <p role="alert" className="form-problem">
              We could not reset the data. Please try again.
            </p>
          )}
          <button type="button" aria-disabled={step === "working"} onClick={reset}>
            {step === "working" ? "Resetting…" : "Yes, reset QA data"}
          </button>
          <button type="button" className="text-button" disabled={step === "working"} onClick={() => setStep("idle")}>
            Cancel
          </button>
        </>
      )}
    </section>
  );
}
