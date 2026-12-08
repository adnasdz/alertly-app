import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "alertly.silent.contact";

function formatTelHref(phone) {
  return "tel:" + String(phone || "").replace(/[^\d+]/g, "");
}

function getInitials(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] || "")
    .join("")
    .toUpperCase();
}

function loadSavedContact() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.name === "string" && typeof parsed.phone === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function EmergencyContactCard() {
  const [contact, setContact] = useState(loadSavedContact);
  const [mode, setMode] = useState("view"); // "view" | "form" | "confirm"
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [status, setStatus] = useState({ message: "", type: "" });

  const nameInputRef = useRef(null);
  const keepBtnRef = useRef(null);

  useEffect(() => {
    try {
      if (contact) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(contact));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      //Ignore storage quota or private mode errors
    }
  }, [contact]);

  useEffect(() => {
    if (mode === "form" && nameInputRef.current) {
      nameInputRef.current.focus();
    } else if (mode === "confirm" && keepBtnRef.current) {
      keepBtnRef.current.focus();
    }
  }, [mode]);

  function openForm() {
    setNameInput(contact ? contact.name : "");
    setPhoneInput(contact ? contact.phone : "");
    setNameError("");
    setPhoneError("");
    setStatus({ message: "", type: "" });
    setMode("form");
  }

  function handleCancel() {
    setNameError("");
    setPhoneError("");
    setStatus({ message: "", type: "" });
    setMode("view");
  }

  function handleSave(e) {
    e.preventDefault();
    const trimmedName = nameInput.trim();
    const trimmedPhone = phoneInput.trim();
    const digitsCount = trimmedPhone.replace(/\D/g, "").length;

    let nextNameErr = "";
    let nextPhoneErr = "";
    let isValid = true;

    if (trimmedName.length < 2) {
      nextNameErr = "Please enter a name.";
      isValid = false;
    }

    if (!/^\+?[\d\s()\-]{6,18}$/.test(trimmedPhone) || digitsCount < 6) {
      nextPhoneErr = "Enter a valid phone number, e.g. +387 61 000 000.";
      isValid = false;
    }

    setNameError(nextNameErr);
    setPhoneError(nextPhoneErr);

    if (!isValid) {
      if (nextNameErr && nameInputRef.current) {
        nameInputRef.current.focus();
      }
      return;
    }

    setContact({ name: trimmedName, phone: trimmedPhone });
    setMode("view");
    setStatus({ message: "Emergency contact saved.", type: "good" });
  }

  function handleDelete() {
    setContact(null);
    setMode("view");
    setStatus({ message: "Contact deleted.", type: "good" });
  }

  const firstName = contact?.name ? contact.name.trim().split(/\s+/)[0] : "";

  return (
    <section className="card" aria-labelledby="ec">
      <div className="ch">
        <p className="eyebrow">01 / Trusted person</p>
        <h2 id="ec">Emergency Contact</h2>
      </div>

      {mode === "form" && (
        <form onSubmit={handleSave} noValidate>
          <div className="field">
            <label htmlFor="cn">Name</label>
            <input
              ref={nameInputRef}
              id="cn"
              type="text"
              autoComplete="name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              aria-describedby="en"
              aria-invalid={nameError ? "true" : undefined}
            />
            <p className="err" id="en">
              {nameError}
            </p>
          </div>

          <div className="field">
            <label htmlFor="cp">Phone number</label>
            <input
              id="cp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+387 61 000 000"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              aria-describedby="ep"
              aria-invalid={phoneError ? "true" : undefined}
            />
            <p className="err" id="ep">
              {phoneError}
            </p>
          </div>

          <div className="row">
            <button className="btn pri" type="submit">
              Save contact
            </button>
            <button className="btn" type="button" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {mode === "confirm" && contact && (
        <div role="alertdialog" aria-labelledby="cd">
          <p id="cd">
            <strong>Remove {contact.name}?</strong> This deletes the saved contact from this device.
          </p>
          <div className="row">
            <button className="btn dng" type="button" onClick={handleDelete}>
              <svg className="i" aria-hidden="true">
                <use href="#trash" />
              </svg>
              Yes, delete
            </button>
            <button
              ref={keepBtnRef}
              className="btn"
              type="button"
              onClick={() => setMode("view")}
            >
              Keep contact
            </button>
          </div>
        </div>
      )}

      {mode === "view" && !contact && (
        <div className="empty">
          <svg className="i" aria-hidden="true">
            <use href="#user" />
          </svg>
          <h3>No trusted contact yet</h3>
          <p>Add someone who can help you quickly, such as a friend or family member.</p>
          <button className="btn pri" type="button" onClick={openForm}>
            Add emergency contact
          </button>
        </div>
      )}

      {mode === "view" && contact && (
        <div>
          <div className="person">
            <div className="av" aria-hidden="true">
              {getInitials(contact.name)}
            </div>
            <div>
              <b>{contact.name}</b>
              <span>{contact.phone}</span>
            </div>
          </div>

          <a
            className="btn pri"
            style={{ width: "100%", marginBottom: ".6rem" }}
            href={formatTelHref(contact.phone)}
          >
            <svg className="i" aria-hidden="true">
              <use href="#phone" />
            </svg>
            Call {firstName}
          </a>

          <div className="row">
            <button className="btn" type="button" onClick={openForm}>
              <svg className="i" aria-hidden="true">
                <use href="#edit" />
              </svg>
              Edit
            </button>
            <button
              className="btn dng"
              type="button"
              onClick={() => setMode("confirm")}
            >
              <svg className="i" aria-hidden="true">
                <use href="#trash" />
              </svg>
              Delete
            </button>
          </div>
        </div>
      )}

      <p
        className={`status${status.message ? " show" : ""}${status.type ? ` ${status.type}` : ""}`}
        role="status"
        aria-live="polite"
      >
        {status.message}
      </p>
    </section>
  );
}