import { useId } from "react";
import styles from "./TextField.module.css";

/**
 * Label + input (+ optional error line).
 * Pass `error` (string, may be empty) to reserve space for an error message that is
 * announced through aria-describedby. Omit it for fields that can never be invalid (read-only).
 * All other props (value, onChange, ref, type, ...) go straight to the <input>.
 */
export function TextField({ label, error, ...inputProps }) {
  const inputId = useId();
  const errorId = useId();
  const hasErrorSlot = error !== undefined;

  return (
    <div>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <input
        className={styles.input}
        id={inputId}
        aria-describedby={hasErrorSlot ? errorId : undefined}
        aria-invalid={error ? "true" : undefined}
        {...inputProps}
      />
      {hasErrorSlot && (
        <p className={styles.error} id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
