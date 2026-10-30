import styles from "./faq-cover-motion.module.css";

export function FAQCoverMotion() {
  return (
    <div className={styles.motion} aria-hidden="true">
      <span className={styles.sheen} />
      <svg className={styles.bubble} viewBox="0 0 180 150" fill="none" focusable="false">
        <defs>
          <linearGradient id="faq-motion-blue" x1="24" y1="12" x2="150" y2="128" gradientUnits="userSpaceOnUse">
            <stop stopColor="#9fdcff" />
            <stop offset=".35" stopColor="#3ca5f5" />
            <stop offset="1" stopColor="#1468cb" />
          </linearGradient>
          <linearGradient id="faq-motion-edge" x1="36" y1="18" x2="142" y2="108" gradientUnits="userSpaceOnUse">
            <stop stopColor="white" stopOpacity=".9" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M43 25h91c17 0 27 11 27 27v37c0 17-10 27-27 27H90l-29 22 4-22H43c-17 0-27-10-27-27V52c0-16 10-27 27-27Z" fill="#1857a0" opacity=".22" />
        <path d="M40 17h91c17 0 27 11 27 27v37c0 17-10 27-27 27H87l-29 22 4-22H40c-17 0-27-10-27-27V44c0-16 10-27 27-27Z" fill="url(#faq-motion-blue)" stroke="url(#faq-motion-edge)" strokeWidth="2" />
        <path d="M37 25h91" stroke="white" strokeOpacity=".4" strokeWidth="3" strokeLinecap="round" />
        {[55, 85, 115].map((cx, index) => (
          <g key={cx} className={styles.dot} style={{ animationDelay: `${index * .2}s` }}>
            <circle cx={cx + 1} cy="66" r="8" fill="#1257ad" opacity=".3" />
            <circle cx={cx} cy="62" r="8" fill="#f4fbff" />
          </g>
        ))}
      </svg>
      <span className={styles.signal} />
    </div>
  );
}
