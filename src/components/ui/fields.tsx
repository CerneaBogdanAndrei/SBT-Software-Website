import type { ComponentProps, ReactNode } from "react";

const controlClass =
  "block w-full min-h-12 rounded-md border border-grey-500 bg-paper px-3.5 py-2.5 text-base text-ink transition-colors duration-150 hover:bg-grey-100 focus-visible:bg-paper disabled:cursor-not-allowed disabled:border-grey-400 disabled:bg-grey-100 disabled:text-grey-700 aria-invalid:border-error aria-invalid:bg-error-soft";

type FieldFrameProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
};

export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: FieldFrameProps & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-3 font-bold">
        {label}
        {optional ? <span className="text-sm font-normal text-grey-700">opțional</span> : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-grey-700">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy({ id, hint, error }: FieldFrameProps): string | undefined {
  if (error) return `${id}-error`;
  return hint ? `${id}-hint` : undefined;
}

type WithFrame<Tag extends "input" | "textarea" | "select"> = FieldFrameProps &
  Omit<ComponentProps<Tag>, "id">;

export function Input({ id, label, hint, error, optional, ...props }: WithFrame<"input">) {
  const frame = { id, label, hint, error, optional };
  return (
    <Field {...frame}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(frame)}
        className={controlClass}
        {...props}
      />
    </Field>
  );
}

export function Textarea({ id, label, hint, error, optional, ...props }: WithFrame<"textarea">) {
  const frame = { id, label, hint, error, optional };
  return (
    <Field {...frame}>
      <textarea
        id={id}
        rows={5}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(frame)}
        className={controlClass}
        {...props}
      />
    </Field>
  );
}

export function Select({ id, label, hint, error, optional, ...props }: WithFrame<"select">) {
  const frame = { id, label, hint, error, optional };
  return (
    <Field {...frame}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(frame)}
        className={controlClass}
        {...props}
      />
    </Field>
  );
}

export function Checkbox({
  id,
  label,
  ...props
}: { id: string; label: ReactNode } & Omit<ComponentProps<"input">, "id" | "type">) {
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3">
      <input id={id} type="checkbox" className="size-6 shrink-0 accent-brand" {...props} />
      <span>{label}</span>
    </label>
  );
}
