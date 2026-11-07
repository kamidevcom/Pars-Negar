"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { displayText, UNKNOWN_LABEL } from "@/lib/business-profile";
import type { BusinessProjectEntry } from "@/lib/types";
import styles from "./bin.module.css";

function projectId(index: number) {
  return `project-${index + 1}`;
}

function ProjectName({ name }: { name: string }) {
  const match = name.match(/^(.*?)\s*\(([^)]+)\)$/u);
  if (!match) return name;

  return (
    <>
      <span>{match[1]}</span>
      <bdi className={styles.projectNameEnglish} dir="ltr">
        {match[2]}
      </bdi>
    </>
  );
}

function ProjectFacts({ project }: { project: BusinessProjectEntry }) {
  return (
    <dl className={styles.featuredFacts}>
      <div className={styles.featuredFact}>
        <dt>محل</dt>
        <dd>{displayText(project.location)}</dd>
      </div>
      <div className={styles.featuredFact}>
        <dt>بازه</dt>
        <dd>{displayText(project.year)}</dd>
      </div>
      <div className={styles.featuredFact}>
        <dt>واحدها</dt>
        <dd>{displayText(project.units)}</dd>
      </div>
      <div className={styles.featuredFact}>
        <dt>معمار / طراح</dt>
        <dd>{displayText(project.architect)}</dd>
      </div>
      <div className={styles.featuredFact}>
        <dt>نقش کسب‌وکار</dt>
        <dd>{displayText(project.role)}</dd>
      </div>
      <div className={styles.featuredFact}>
        <dt>وضعیت</dt>
        <dd>{displayText(project.completionStatus)}</dd>
      </div>
    </dl>
  );
}

export function BusinessProjectsGallery({
  projects,
}: {
  projects: BusinessProjectEntry[];
}) {
  const tabsId = useId();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      const index = projects.findIndex((_, i) => projectId(i) === hash);
      if (index >= 0) setActive(index);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [projects]);

  if (projects.length === 0) {
    return <p className={styles.empty}>{UNKNOWN_LABEL}</p>;
  }

  const selected = projects[active] ?? projects[0];

  function selectProject(index: number) {
    setActive(index);
    const id = projectId(index);
    const url = `${window.location.pathname}${window.location.search}#${id}`;
    window.history.replaceState(null, "", url);
  }

  return (
    <div className={styles.projectsGallery}>
      <div
        className={styles.portfolio}
        role="tablist"
        aria-label="انتخاب پروژه"
      >
        {projects.map((project, index) => {
          const selectedTab = index === active;
          return (
            <button
              key={project.name}
              type="button"
              role="tab"
              id={`${tabsId}-tab-${index}`}
              aria-selected={selectedTab}
              aria-controls="projects-featured"
              className={styles.portfolioItem}
              data-active={selectedTab ? "true" : undefined}
              onClick={() => selectProject(index)}
            >
              {project.imageUrl ? (
                <div className={styles.portfolioMedia}>
                  <Image
                    src={project.imageUrl}
                    alt=""
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className={styles.portfolioMediaEmpty}>بدون تصویر</div>
              )}
              <div className={styles.portfolioBody}>
                <p className={styles.portfolioName}>
                  <ProjectName name={project.name} />
                </p>
                <p className={styles.portfolioMeta}>
                  {displayText(project.location)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div
        id="projects-featured"
        className={styles.featured}
        role="tabpanel"
        aria-labelledby={`${tabsId}-tab-${active}`}
        tabIndex={0}
        aria-live="polite"
      >
        <div className={styles.featuredMedia}>
          {selected.imageUrl ? (
            <Image
              src={selected.imageUrl}
              alt={`تصویر مرتبط با ${selected.name}`}
              fill
              sizes="(max-width: 820px) 100vw, 45vw"
              className="object-cover"
              priority={active === 0}
            />
          ) : (
            <div className={styles.portfolioMediaEmpty}>بدون تصویر تأییدشده</div>
          )}
        </div>
        <div className={styles.featuredBody}>
          <p className={styles.featuredName}>
            <ProjectName name={selected.name} />
          </p>
          <p className={styles.featuredText}>{displayText(selected.summary)}</p>
          <ProjectFacts project={selected} />
        </div>
      </div>

    </div>
  );
}
