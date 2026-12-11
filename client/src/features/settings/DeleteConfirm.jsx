import { useEffect, useId, useRef } from "react";
import { Button } from "../../components/ui/Button";
import { ButtonRow } from "../../components/ui/ButtonRow";

/** Inline confirmation. Focus starts on the safe choice ("Keep contact"). */
export function DeleteConfirm({ name, onConfirm, onCancel }) {
  const textId = useId();
  const keepRef = useRef(null);

  useEffect(() => {
    keepRef.current?.focus();
  }, []);

  return (
    <div role="alertdialog" aria-labelledby={textId}>
      <p id={textId}>
        <strong>Remove {name}?</strong> This deletes the saved contact from this device.
      </p>
      <ButtonRow>
        <Button variant="danger" icon="trash" onClick={onConfirm}>
          Yes, delete
        </Button>
        <Button ref={keepRef} onClick={onCancel}>
          Keep contact
        </Button>
      </ButtonRow>
    </div>
  );
}
