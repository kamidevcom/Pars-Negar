import Image from "next/image";
import styles from "./contact-cover-motion.module.css";

export function ContactCoverMotion() {
  return (
    <div className={styles.cover} aria-hidden="true">
      <Image src="/images/contact/contact-reference.webp" alt="" fill sizes="(max-width: 768px) 100vw, 48vw" className={styles.still} />
      <div className={styles.scene}>
        <span className={styles.floor} />
        <span className={styles.phone} />
        <span className={styles.bubble} />
        <span className={styles.receiver} />
        <span className={styles.pin} />
        <span className={styles.signal} />
      </div>
    </div>
  );
}
