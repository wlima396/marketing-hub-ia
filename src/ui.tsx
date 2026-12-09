import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
export function PageTitle({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <Inbox size={26} aria-hidden />
      <p>{children}</p>
    </div>
  );
}
export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="badge" data-status={children}>
      {children}
    </span>
  );
}
export function Field({
  name,
  label,
  value,
  area = false,
  required = false,
  type = "text",
}: {
  name: string;
  label: string;
  value: string;
  area?: boolean;
  required?: boolean;
  type?: string;
}) {
  return (
    <label className={area ? "field wide" : "field"}>
      {label}
      {area ? (
        <textarea
          aria-label={label}
          name={name}
          defaultValue={value}
          maxLength={5000}
          rows={3}
        />
      ) : (
        <input
          type={type}
          name={name}
          defaultValue={value}
          required={required}
          maxLength={180}
        />
      )}
    </label>
  );
}
export function Select({
  label,
  options,
  value,
  onChange,
  name,
}: {
  label: string;
  options: readonly (string | { value: string; label: string })[];
  value: string;
  onChange?: (value: string) => void;
  name?: string;
}) {
  const props = onChange
    ? {
        value,
        onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
          onChange(event.target.value),
      }
    : { defaultValue: value };
  return (
    <label className="field">
      {label}
      <select aria-label={label} name={name} {...props}>
        {options.map((option) =>
          typeof option === "string" ? (
            <option key={option}>{option}</option>
          ) : (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ),
        )}
      </select>
    </label>
  );
}
export function formValues(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form));
}
export function Initials({ name, color }: { name: string; color: string }) {
  return (
    <span className="initials" style={{ background: color }}>
      {name
        .split(" ")
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase()}
    </span>
  );
}
