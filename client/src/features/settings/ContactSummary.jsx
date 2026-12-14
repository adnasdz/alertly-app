import { Button } from "../../components/ui/Button";
import { ButtonRow } from "../../components/ui/ButtonRow";
import { getInitials } from "./contact";
import styles from "./ContactSummary.module.css";

/** The saved contact: avatar, name, number, and the Edit / Delete actions. */
export function ContactSummary({ contact, onEdit, onDelete, editButtonRef }) {
  return (
    <div>
      <div className={styles.person}>
        <div className={styles.avatar} aria-hidden="true">
          {getInitials(contact.name)}
        </div>
        <div>
          <b className={styles.name}>{contact.name}</b>
          <span className={styles.phone}>{contact.phone}</span>
        </div>
      </div>

      <ButtonRow>
        <Button ref={editButtonRef} icon="edit" onClick={onEdit}>
          Edit
        </Button>
        <Button variant="danger" icon="trash" onClick={onDelete}>
          Delete
        </Button>
      </ButtonRow>
    </div>
  );
}
