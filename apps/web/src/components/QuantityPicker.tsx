import { useId, useState } from "react";

type Props = {
  /** Product name, needed when a page has several pickers. */
  of?: string;
  value: number;
  max: number;
  onChange: (quantity: number) => void;
};

/** Always reports a whole number from 1 to `max`. */
export function QuantityPicker({ of, value, max, onChange }: Props) {
  const id = useId();
  // What is being typed. It is only checked when the shopper leaves the field.
  const [draft, setDraft] = useState<string | null>(null);

  const suffix = of ? ` ${of}` : "";

  function finish() {
    // Anything that is not a whole number, such as "2.5", goes back to the last valid quantity.
    if (draft && /^\d+$/.test(draft)) onChange(Math.min(max, Math.max(1, Number(draft))));
    setDraft(null);
  }

  return (
    <div className="quantity">
      <label htmlFor={id}>
        Quantity{of && <span className="visually-hidden"> of {of}</span>}
      </label>
      <div>
        <button type="button" aria-label={`One less${suffix}`} disabled={value <= 1} onClick={() => onChange(value - 1)}>
          −
        </button>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={draft ?? value}
          onChange={(event) => setDraft(event.target.value.trim())}
          onBlur={finish}
          onKeyDown={(event) => event.key === "Enter" && finish()}
        />
        <button type="button" aria-label={`One more${suffix}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
      </div>
    </div>
  );
}
