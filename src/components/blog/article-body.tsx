import Image from "next/image";
import Link from "next/link";
import type {
  Article,
  ArticleChart,
  ArticleFigure,
  ArticleSection,
  ArticleServiceLink,
} from "@/lib/types";
import { toPersianDigits } from "@/lib/format";

function RichTextSegment({ text, keyPrefix }: { text: string; keyPrefix: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return (
    <>
      {parts.map((part, index) => {
        const bold = /^\*\*([^*]+)\*\*$/.exec(part);
        if (bold) {
          return (
            <strong key={`${keyPrefix}-b-${index}`} className="font-bold text-foreground">
              {bold[1]}
            </strong>
          );
        }

        return <span key={`${keyPrefix}-t-${index}`}>{part}</span>;
      })}
    </>
  );
}

function LinkedText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);

  return (
    <>
      {parts.map((part, index) => {
        const match = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (!match) {
          return (
            <RichTextSegment
              key={`plain-${index}`}
              keyPrefix={`plain-${index}`}
              text={part}
            />
          );
        }

        const isTel = match[2].startsWith("tel:");

        return (
          <Link
            key={`${match[1]}-${index}`}
            href={match[2]}
            dir={isTel ? "ltr" : undefined}
            className={
              isTel
                ? "article-tel font-semibold text-primary underline-offset-4 hover:underline"
                : "font-semibold text-primary underline-offset-4 hover:underline"
            }
          >
            {match[1]}
          </Link>
        );
      })}
    </>
  );
}

function ArticleFigureBlock({ figure }: { figure: ArticleFigure }) {
  return (
    <figure className="article-figure m-0 w-full max-w-full shrink-0 md:max-w-none">
      <div className="article-figure__media relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
        <Image
          src={figure.src}
          alt={figure.alt}
          fill
          sizes="(max-width: 767px) 100vw, 33vw"
          className="object-cover"
        />
      </div>
    </figure>
  );
}

function CopyWithFigure({
  figure,
  heading,
  children,
}: {
  figure?: ArticleFigure;
  heading?: string;
  children: React.ReactNode;
}) {
  if (!figure) {
    return <>{children}</>;
  }

  return (
    <div className={`article-copy-with-figure mt-1 flex flex-col items-center gap-4 md:flex-row md:items-start md:gap-5${figure.side ? ` article-copy-with-figure--image-${figure.side}` : ""}`}>
      <div className="article-copy min-w-0 flex-1">
        {heading ? <h2>{heading}</h2> : null}
        {children}
        {figure.caption ? (
          <p className="article-figure-note" role="note">
            <span className="article-figure-note__label">نکته</span>
            {figure.caption}
          </p>
        ) : null}
      </div>
      <ArticleFigureBlock figure={figure} />
    </div>
  );
}

function ArticleChartBlock({ chart }: { chart: ArticleChart }) {
  const max = Math.max(...chart.bars.map((bar) => bar.value), 1);

  return (
    <figure
      className="article-chart"
      role="img"
      aria-label={
        chart.ariaLabel ??
        chart.caption ??
        "نمودار تعداد شرکت‌کنندگان گزارش‌شده"
      }
    >
      <div className="article-chart__bars">
        {chart.bars.map((bar) => {
          const height = Math.max((bar.value / max) * 100, 8);
          return (
            <div key={bar.label} className="article-chart__col">
              <span className="article-chart__value">
                {bar.displayValue ?? toPersianDigits(bar.value)}
              </span>
              <div className="article-chart__track">
                <div
                  className="article-chart__fill"
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className="article-chart__label">{bar.label}</span>
            </div>
          );
        })}
      </div>
      {chart.caption ? (
        <figcaption className="article-chart__caption">{chart.caption}</figcaption>
      ) : null}
    </figure>
  );
}

function SectionBlock({ section }: { section: ArticleSection }) {
  const isCallout = section.variant === "callout";
  const headingBesideFigure = Boolean(section.figure?.side);

  return (
    <section className={isCallout ? "article-callout mb-10" : "mb-10"}>
      {section.heading && !headingBesideFigure ? <h2>{section.heading}</h2> : null}
      <CopyWithFigure
        figure={section.figure}
        heading={headingBesideFigure ? section.heading : undefined}
      >
        {section.paragraphs.map((paragraph) => (
          <p key={paragraph}>
            <LinkedText text={paragraph} />
          </p>
        ))}
        {section.list && section.list.length > 0 ? (
          <ul
            className={
              isCallout
                ? "article-callout__list"
                : section.listStyle === "highlights"
                  ? "article-list-highlights"
                  : section.listStyle === "checks"
                    ? "article-list-checks"
                  : undefined
            }
          >
            {section.list.map((item) => (
              <li key={item}>
                <LinkedText text={item} />
              </li>
            ))}
          </ul>
        ) : null}
        {section.serviceLink ? (
          <ServiceLinkBlock link={section.serviceLink} />
        ) : null}
      </CopyWithFigure>
      {section.chart ? <ArticleChartBlock chart={section.chart} /> : null}
      {section.gallery && section.gallery.length > 0 ? (
        <div className="material-gallery grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {section.gallery.map((item) => (
            <figure key={item.src} className="material-card">
              <div className="material-card__media">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
                {item.badge ? (
                  <span className="material-card__badge">{item.badge}</span>
                ) : null}
              </div>
              {item.caption ? <figcaption>{item.caption}</figcaption> : null}
            </figure>
          ))}
        </div>
      ) : null}
      {section.table ? (
        <div className="table-wrap">
          <table>
            {section.table.caption ? (
              <caption>{section.table.caption}</caption>
            ) : null}
            <thead>
              <tr>
                {section.table.headers.map((header) => (
                  <th key={header} scope="col">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, rowIndex) => {
                const isBold = section.table!.boldRows?.includes(rowIndex);
                return (
                  <tr
                    key={row.join("|")}
                    className={isBold ? "article-table-row--bold" : undefined}
                  >
                    {row.map((cell, index) => (
                      <td key={`${section.table!.headers[index]}-${cell}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
      {section.subsections?.map((subsection) => (
        <div key={subsection.heading}>
          <h3>{subsection.heading}</h3>
          <CopyWithFigure figure={subsection.figure}>
            {subsection.paragraphs.map((paragraph) => (
              <p key={paragraph}>
                <LinkedText text={paragraph} />
              </p>
            ))}
            {subsection.list && subsection.list.length > 0 ? (
              <ul>
                {subsection.list.map((item) => (
                  <li key={item}>
                    <LinkedText text={item} />
                  </li>
                ))}
              </ul>
            ) : null}
          </CopyWithFigure>
        </div>
      ))}
      {section.faqs && section.faqs.length > 0 ? (
        <div className="faq-list">
          {section.faqs.map((faq) => (
            <div key={faq.question} className="faq-item">
              <h3>{faq.question}</h3>
              <p>
                <LinkedText text={faq.answer} />
              </p>
            </div>
          ))}
        </div>
      ) : null}
      {section.note ? (
        <aside className="article-note" role="note">
          <span className="article-note__label">نکته</span>
          <p className="article-note__text">
            <LinkedText text={section.note} />
          </p>
        </aside>
      ) : null}
    </section>
  );
}

function ServiceLinkBlock({ link }: { link: ArticleServiceLink }) {
  return (
    <p className="article-service-link">
      {link.lead}{" "}
      <Link href={link.href} className="article-service-link__anchor">
        {link.label}
      </Link>
      {link.trail ? <> {link.trail}</> : null}
    </p>
  );
}

function sectionKey(section: ArticleSection, index: number) {
  return (
    section.heading ??
    section.table?.caption ??
    section.chart?.caption ??
    `section-${index}`
  );
}

export function ArticleBody({ article }: { article: Article }) {
  return (
    <article className="article-body article-body--wide">
      {article.lead && article.lead.length > 0 ? (
        <div className="lead mb-10">
          {article.lead.map((paragraph) => (
            <p key={paragraph}>
              <LinkedText text={paragraph} />
            </p>
          ))}
        </div>
      ) : null}
      {article.body.map((section, index) => (
        <SectionBlock key={sectionKey(section, index)} section={section} />
      ))}
      {article.primaryCta ? (
        <p>
          برای بررسی گزینه‌های موجود و سفارش، صفحه{" "}
          <Link
            href={article.primaryCta.href}
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            {article.primaryCta.label}
          </Link>{" "}
          پارس‌نگار را ببینید.
        </p>
      ) : null}
    </article>
  );
}
