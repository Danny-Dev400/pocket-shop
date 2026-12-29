import { type AdminProduct, checkProduct, parseDollars, type ProductErrors, productImages } from "@pocket-shop/shared";
import { type ReactNode, type SubmitEvent, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { createProduct, updateProduct } from "../../api/adminClient";
import { ApiError } from "../../api/client";

/** Leave out `product` to create a new one. */
export function ProductForm({ product }: { product?: AdminProduct }) {
  const navigate = useNavigate();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(() => ({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product ? (product.priceCents / 100).toFixed(2) : "",
    stock: product ? String(product.stock) : "",
    image: product?.image ?? productImages[0]!,
    active: product?.active ?? true,
  }));
  const [seenStock, setSeenStock] = useState(product?.stock ?? 0);
  const [errors, setErrors] = useState<ProductErrors>({});
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);

  function change(values: Partial<typeof draft>, field: keyof ProductErrors) {
    setDraft({ ...draft, ...values });
    setErrors({ ...errors, [field]: undefined });
  }

  function showErrors(found: ProductErrors) {
    setErrors(found);
    const first = (["name", "description", "priceCents", "stock", "image", "active"] as const).find((f) => found[f]);
    if (first) form.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (saving) return;
    setProblem("");
    const { price, stock, ...rest } = draft;
    const checked = checkProduct({
      ...rest,
      priceCents: parseDollars(price),
      stock: /^\d+$/.test(stock.trim()) ? Number(stock) : NaN,
    });
    if (Object.keys(checked.errors).length > 0) return showErrors(checked.errors);

    setSaving(true);
    try {
      const saved = await (product
        ? updateProduct(product.id, checked.product, seenStock)
        : createProduct(checked.product));
      await navigate("/admin", { state: { saved: saved.name } });
    } catch (error) {
      setSaving(false);
      const details = error instanceof ApiError ? error.details : null;
      if (details?.stock !== undefined) {
        setSeenStock(details.stock);
        setProblem(
          `Nothing was saved: the stock changed while you were editing and is now ${details.stock}. Check the stock and save again.`,
        );
      } else if (details?.fields) showErrors(details.fields);
      else if (error instanceof ApiError && error.status === 401) {
        setProblem("Your session ended before this was saved. Save again to keep your changes.");
      } else setProblem("We could not save the product. Your changes are still here, so please try again.");
    }
  }

  return (
    <form ref={form} className="product-form" noValidate onSubmit={save}>
      <Field id="name" label="Name" error={errors.name}>
        {(props) => (
          <input {...props} value={draft.name} onChange={(e) => change({ name: e.target.value }, "name")} />
        )}
      </Field>
      <Field id="description" label="Description" error={errors.description}>
        {(props) => (
          <textarea
            {...props}
            rows={4}
            value={draft.description}
            onChange={(e) => change({ description: e.target.value }, "description")}
          />
        )}
      </Field>
      <Field id="priceCents" label="Price in dollars" error={errors.priceCents}>
        {(props) => (
          <input
            {...props}
            inputMode="decimal"
            value={draft.price}
            onChange={(e) => change({ price: e.target.value }, "priceCents")}
          />
        )}
      </Field>
      <Field id="stock" label="Stock" error={errors.stock}>
        {(props) => (
          <input
            {...props}
            inputMode="numeric"
            value={draft.stock}
            onChange={(e) => change({ stock: e.target.value }, "stock")}
          />
        )}
      </Field>
      <Field id="image" label="Image" error={errors.image}>
        {(props) => (
          <select {...props} value={draft.image} onChange={(e) => change({ image: e.target.value }, "image")}>
            {productImages.map((image) => (
              <option key={image} value={image}>
                {image.replace(/^.*\/|\.svg$/g, "").replaceAll("-", " ")}
              </option>
            ))}
          </select>
        )}
      </Field>
      <img src={draft.image} alt="" width="120" height="120" />
      <label className="check">
        <input
          id="active"
          type="checkbox"
          checked={draft.active}
          onChange={(e) => change({ active: e.target.checked }, "active")}
        />
        For sale in the store
      </label>
      <p role="alert" className="form-problem">
        {problem}
      </p>
      <button type="submit" aria-disabled={saving}>
        {saving ? "Saving…" : "Save product"}
      </button>
    </form>
  );
}

type ControlProps = { id: string; required: true; "aria-invalid"?: true; "aria-describedby"?: string };

type FieldProps = { id: string; label: string; error?: string; children: (props: ControlProps) => ReactNode };

function Field({ id, label, error, children }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({
        id,
        required: true,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? `${id}-error` : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
