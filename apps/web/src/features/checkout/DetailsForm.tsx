import { type Customer, type CustomerErrors, customerFields } from "@pocket-shop/shared";
import { type SubmitEvent, useRef, useState } from "react";

const FIELDS: Record<keyof Customer, { label: string; autoComplete: string; type?: string }> = {
  name: { label: "Name", autoComplete: "name" },
  email: { label: "Email", autoComplete: "email", type: "email" },
  address: { label: "Address", autoComplete: "street-address" },
  city: { label: "City", autoComplete: "address-level2" },
  postalCode: { label: "Postal code", autoComplete: "postal-code" },
};

type Props = {
  customer: Customer;
  onChange: (customer: Customer) => void;
  onSubmit: () => Promise<{ fields?: CustomerErrors; failed?: boolean }>;
};

export function DetailsForm({ customer, onChange, onSubmit }: Props) {
  const [errors, setErrors] = useState<CustomerErrors>({});
  const [failed, setFailed] = useState(false);
  const [sending, setSending] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setFailed(false);
    const result = await onSubmit();
    setSending(false);
    setFailed(result.failed ?? false);
    setErrors(result.fields ?? {});
    const first = customerFields.find((field) => result.fields?.[field]);
    if (first) form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
  }

  return (
    <form ref={form} className="details-form" noValidate onSubmit={submit}>
      <h2>Delivery details</h2>
      <p>This is a demo store. Please use made-up details.</p>
      {customerFields.map((field) => {
        const { label, ...input } = FIELDS[field];
        const error = errors[field];
        return (
          <div key={field} className="field">
            <label htmlFor={field}>{label}</label>
            <input
              id={field}
              name={field}
              type="text"
              {...input}
              required
              value={customer[field]}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${field}-error` : undefined}
              onChange={(event) => {
                onChange({ ...customer, [field]: event.target.value });
                setErrors({ ...errors, [field]: undefined });
              }}
            />
            {error && (
              <p id={`${field}-error`} className="field-error">
                {error}
              </p>
            )}
          </div>
        );
      })}
      {failed && <p role="alert">We could not check your order. Your details are still here, so please try again.</p>}
      <button type="submit" aria-disabled={sending}>
        {sending ? "Checking…" : "Review order"}
      </button>
    </form>
  );
}
