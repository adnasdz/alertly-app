import { useEffect, useRef, useState } from "react";
import { StatusMessage } from "../../components/ui/StatusMessage";
import { ContactForm } from "./ContactForm";
import { ContactSummary } from "./ContactSummary";
import { DeleteConfirm } from "./DeleteConfirm";
import { EmptyContact } from "./EmptyContact";

/** Add, edit and delete the one trusted contact. mode: "view" | "form" | "confirm" */
export function EmergencyContactManager({ contact, onChange }) {
  const [mode, setMode] = useState("view");
  const [status, setStatus] = useState({ message: "", type: undefined });

  // After leaving the form/confirm step the focused button disappears.
  // Send focus to the Add/Edit button so keyboard and screen-reader users don't lose their place.
  const viewActionRef = useRef(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (mode === "view" && restoreFocus.current) {
      restoreFocus.current = false;
      viewActionRef.current?.focus();
    }
  }, [mode]);

  function goTo(nextMode) {
    restoreFocus.current = nextMode === "view";
    setMode(nextMode);
  }

  function openForm() {
    setStatus({ message: "", type: undefined });
    goTo("form");
  }

  function handleSave(next) {
    onChange(next);
    setStatus({ message: "Emergency contact saved.", type: "good" });
    goTo("view");
  }

  function handleDelete() {
    onChange(null);
    setStatus({ message: "Contact deleted.", type: "good" });
    goTo("view");
  }

  function handleCancel() {
    setStatus({ message: "", type: undefined });
    goTo("view");
  }

  return (
    <>
      {mode === "form" && (
        <ContactForm initialContact={contact} onSave={handleSave} onCancel={handleCancel} />
      )}

      {mode === "confirm" && contact && (
        <DeleteConfirm
          name={contact.name}
          onConfirm={handleDelete}
          onCancel={() => goTo("view")}
        />
      )}

      {mode === "view" && !contact && <EmptyContact onAdd={openForm} addButtonRef={viewActionRef} />}

      {mode === "view" && contact && (
        <ContactSummary
          contact={contact}
          onEdit={openForm}
          onDelete={() => goTo("confirm")}
          editButtonRef={viewActionRef}
        />
      )}

      <StatusMessage message={status.message} type={status.type} />
    </>
  );
}
