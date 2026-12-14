import { Icon } from "./Icon";
import styles from "./Button.module.css";

/**
 * One button for the whole app.
 *  - variant: "secondary" (default) | "primary" (emergency/main action) | "danger"
 *  - pass `href` to render a link (e.g. tel:) styled as a button
 *  - `icon` is the name of a decorative <Icon>
 * Any other prop (onClick, aria-label, disabled, target, ref...) goes to the element.
 */
export function Button({
  variant = "secondary",
  fullWidth = false,
  icon,
  href,
  className,
  children,
  ...rest
}) {
  const classes = [styles.button, styles[variant], fullWidth && styles.fullWidth, className]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {icon && <Icon name={icon} />}
      {children}
    </>
  );

  if (href) {
    return (
      <a className={classes} href={href} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button className={classes} type="button" {...rest}>
      {content}
    </button>
  );
}
