import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/ui/Button";
import { ButtonRow } from "../../components/ui/ButtonRow";
import { TextField } from "../../components/ui/TextField";
import { validateContact } from "./contact";
import styles from "./ContactForm.module.css";

/** Add / edit form. Validates on submit, announces errors, and moves focus to the first invalid field. */
export function ContactForm({ initialContact, onSave, onCancel }) {
  const [name, setName] = useState(initialContact?.name ?? "");
  const [phone, setPhone] = useState(initialContact?.phone ?? "");
  const [errors, setErrors] = useState({});
  const nameRef = useRef(null);
  const phoneRef = useRef(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    const next = { name: name.trim(), phone: phone.trim() };
    const found = validateContact(next);
    setErrors(found);

    if (found.name) return nameRef.current?.focus();
    if (found.phone) return phoneRef.current?.focus();
    onSave(next);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <TextField
        ref={nameRef}
        label="Name"
        type="text"
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={errors.name ?? ""}
      />
      <TextField
        ref={phoneRef}
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="+387 61 000 000"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        error={errors.phone ?? ""}
      />
      <ButtonRow>
        <Button variant="primary" type="submit">
          Save contact
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </ButtonRow>
    </form>
  );
}
