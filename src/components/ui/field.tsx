import { cn } from "@/lib/utils";

type FieldProps = {
  label: React.ReactNode;
  name: string;
  error?: string;
  hint?: React.ReactNode;
  className?: string;
} & (
  | ({ as?: "input" } & React.InputHTMLAttributes<HTMLInputElement>)
  | ({ as: "textarea" } & React.TextareaHTMLAttributes<HTMLTextAreaElement>)
);

/** Label + input/textarea + error message, wired up for accessibility. */
export function Field({ label, name, error, hint, className, ...rest }: FieldProps) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;
  const inputClass = cn("input", error && "border-red-400 focus:border-red-400 focus:ring-red-100");

  return (
    <div className={className}>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      {rest.as === "textarea" ? (
        (() => {
          const { as: _as, ...props } = rest;
          return <textarea id={name} name={name} className={inputClass} aria-invalid={!!error} aria-describedby={describedBy} {...props} />;
        })()
      ) : (
        (() => {
          const { as: _as, ...props } = rest as { as?: "input" } & React.InputHTMLAttributes<HTMLInputElement>;
          return <input id={name} name={name} className={inputClass} aria-invalid={!!error} aria-describedby={describedBy} {...props} />;
        })()
      )}
      {error ? (
        <p id={`${name}-error`} className="field-error">
          {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
