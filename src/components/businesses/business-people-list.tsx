"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { displayText } from "@/lib/business-profile";
import { toPersianDigits } from "@/lib/format";
import type { BusinessPersonEntry } from "@/lib/types";
import styles from "./bin.module.css";

const INITIAL_VISIBLE_COUNT = 6;

function LinkedInMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
      <circle cx="7" cy="7" r="1.2" />
      <path d="M5.9 9.2h2.2v8.9H5.9zm4.1 0h2.1v1.2c.5-.9 1.4-1.4 2.7-1.4 2.3 0 3.2 1.5 3.2 4v5.1h-2.2v-4.6c0-1.5-.3-2.4-1.6-2.4-1.4 0-2 1-2 2.6v4.4H10z" />
    </svg>
  );
}

function PeopleCards({ people }: { people: BusinessPersonEntry[] }) {
  return (
    <div className={styles.peopleGrid}>
      {people.map((person) => (
        <article key={`${person.name}-${person.role}`} className={styles.peopleCard}>
          <div className={styles.peopleContent}>
            <h3 className={styles.peopleTitle}>{displayText(person.name)}</h3>
            <p className={styles.peopleText}>
              {displayText(person.role)}
              {person.note ? ` — ${person.note}` : ""}
            </p>
          </div>
          {person.linkedinUrl ? (
            <a
              className={styles.peopleLinkedin}
              href={person.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`پروفایل لینکدین ${displayText(person.name)}`}
              title="مشاهده پروفایل لینکدین"
            >
              <LinkedInMark />
            </a>
          ) : (
            <span
              className={`${styles.peopleLinkedin} ${styles.peopleLinkedinUnavailable}`}
              aria-hidden="true"
              title="لینک پروفایل لینکدین پیدا نشد"
            >
              <LinkedInMark />
            </span>
          )}
        </article>
      ))}
    </div>
  );
}

export function BusinessPeopleList({ people }: { people: BusinessPersonEntry[] }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const remainingCount = Math.max(0, people.length - INITIAL_VISIBLE_COUNT);
  const visiblePeople = expanded ? people : people.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <>
      <div id={listId} className={styles.peoplePreview}>
        <PeopleCards people={visiblePeople} />
        {remainingCount > 0 && !expanded ? (
          <span className={styles.peoplePreviewFade} aria-hidden="true" />
        ) : null}
      </div>
      {remainingCount > 0 ? (
        <button
          type="button"
          className={styles.peopleMoreButton}
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? (
            <span>نمایش کمتر</span>
          ) : (
            <>
              <span>مشاهدهٔ همکاران بیشتر</span>
              <span className={styles.peopleMoreCount}>{toPersianDigits(remainingCount)}</span>
            </>
          )}
          <ChevronDown
            className={`${styles.peopleMoreIcon} ${expanded ? styles.peopleMoreIconExpanded : ""}`}
            aria-hidden="true"
          />
        </button>
      ) : null}
    </>
  );
}
