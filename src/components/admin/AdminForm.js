"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import Field from "@/components/ui/Field";
import SubmitButton from "@/components/ui/SubmitButton";
import formStyles from "@/components/ui/Form.module.css";
import styles from "./Admin.module.css";

function ImageInput({ field, current, error }) {
  const [preview, setPreview] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const shown = preview || (missing ? null : current);
  const id = `f-${field.name}`;
  return (
    <div className={`${formStyles.field} ${styles.span2}`}>
      <span className={formStyles.label} id={`${id}-label`}>
        {field.label}
        {!field.required && <span className={formStyles.optional}> (optional)</span>}
      </span>
      <div className={styles.imageField}>
        <div className={styles.imagePreview}>
          {shown ? (
            // Local object URLs and uploaded images are shown as-is in the editor preview.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="Selected image preview" onError={() => !preview && setMissing(true)} />
          ) : (
            <span>{current && missing ? "Photo file not found. Upload one to replace it." : "No image yet"}</span>
          )}
        </div>
        <div style={{ display: "grid", gap: 6 }}>
          <input
            id={id}
            className={styles.fileInput}
            type="file"
            name={`${field.name}File`}
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            aria-labelledby={`${id}-label`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : `${id}-hint`}
            onChange={(e) => {
              const file = e.target.files?.[0];
              setPreview(file ? URL.createObjectURL(file) : null);
            }}
          />
          <span id={`${id}-hint`} className={formStyles.hint}>
            JPEG, PNG, WebP, AVIF or GIF, up to 5 MB.{current ? " Leave empty to keep the current image." : ""}
          </span>
          {error && (
            <span id={`${id}-error`} className="tv-field-error">
              {error}
            </span>
          )}
        </div>
      </div>
      <input type="hidden" name={`current_${field.name}`} value={current || ""} />
    </div>
  );
}

/**
 * Config-driven admin form bound to a Server Action.
 * The action returns { ok:false, error?, fieldErrors?, values? } on failure and redirects on success.
 * `suggestions` maps a text field's name to values offered while typing (for example existing countries),
 * so the same name is spelled the same way everywhere.
 */
export default function AdminForm({ action, fields, initial = {}, suggestions = {}, submitLabel = "Save", cancelHref, children }) {
  const [state, formAction] = useActionState(action, null);
  const values = state?.values || {};
  const errors = state?.fieldErrors || {};

  const valueOf = (f) => {
    if (f.name in values) return values[f.name];
    const v = initial[f.name];
    if (Array.isArray(v)) return v.join("\n");
    return v == null ? "" : String(v);
  };

  return (
    <form action={formAction} className={styles.card} noValidate>
      {state?.error && (
        <div className="tv-alert tv-alert-error" role="alert" style={{ marginBottom: 16 }}>
          {state.error}
        </div>
      )}
      <div className={styles.formGrid}>
        {fields.map((f, i) => {
          if (f.type === "section") {
            return (
              <div key={`section-${i}`} className={`${styles.formSection} ${styles.span2}`}>
                <h2>{f.title}</h2>
                {f.description && <p>{f.description}</p>}
              </div>
            );
          }
          if (f.type === "image") {
            return <ImageInput key={f.name} field={f} current={initial[f.name] || ""} error={errors[f.name]} />;
          }
          if (f.type === "checkbox") {
            const checked = state?.values ? values[f.name] === "on" : Boolean(initial[f.name] ?? f.defaultChecked);
            return (
              <label key={`${f.name}-${state ? "s" : "i"}`} className={`${styles.checkboxRow} ${f.span === 2 ? styles.span2 : ""}`}>
                <input type="checkbox" name={f.name} defaultChecked={checked} />
                <span>
                  {f.label}
                  {f.hint && <span className={formStyles.hint} style={{ display: "block", fontWeight: 400 }}>{f.hint}</span>}
                </span>
              </label>
            );
          }
          const k = `${f.name}-${state ? JSON.stringify(values[f.name] ?? "") : "init"}`;
          const common = {
            label: f.label,
            name: f.name,
            required: f.required,
            hint: f.hint,
            error: errors[f.name],
            className: f.span === 2 ? styles.span2 : "",
            maxLength: f.maxLength,
            placeholder: f.placeholder,
            autoComplete: f.autoComplete || "off",
          };
          if (f.type === "textarea") {
            return <Field key={k} {...common} as="textarea" rows={f.rows || 4} defaultValue={valueOf(f)} />;
          }
          if (f.type === "select") {
            return (
              <Field key={k} {...common} as="select" defaultValue={valueOf(f)}>
                {f.placeholderOption && <option value="">{f.placeholderOption}</option>}
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Field>
            );
          }
          return (
            <Field
              key={k}
              {...common}
              type={f.type || "text"}
              min={f.min}
              max={f.max}
              step={f.step}
              inputMode={f.type === "number" ? "numeric" : undefined}
              defaultValue={f.type === "password" ? undefined : valueOf(f)}
              list={suggestions[f.name]?.length ? `f-${f.name}-options` : undefined}
              autoComplete={suggestions[f.name]?.length ? "off" : undefined}
            />
          );
        })}
      </div>
      {Object.entries(suggestions).map(([name, list]) => (
        <datalist key={name} id={`f-${name}-options`}>
          {list.map((v) => (
            <option key={v} value={v} />
          ))}
        </datalist>
      ))}
      {children}
      <div className={styles.formFooter}>
        {cancelHref && (
          <Link href={cancelHref} className="tv-btn tv-btn-outline">
            Cancel
          </Link>
        )}
        <SubmitButton pendingText="Saving…">{submitLabel}</SubmitButton>
      </div>
    </form>
  );
}
