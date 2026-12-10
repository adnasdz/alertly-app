import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import styles from "./EmptyContact.module.css";

export function EmptyContact({ onAdd, addButtonRef }) {
  return (
    <div className={styles.empty}>
      <div className={styles.icon}>
        <Icon name="user" size="38px" />
      </div>
      <h3 className={styles.title}>No trusted contact yet</h3>
      <p className={styles.text}>
        Add someone who can help you quickly, such as a friend or family member.
      </p>
      <Button ref={addButtonRef} variant="primary" onClick={onAdd}>
        Add emergency contact
      </Button>
    </div>
  );
}
