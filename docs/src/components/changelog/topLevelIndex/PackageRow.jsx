import styles from "@site/src/css/changelog/topLevelIndex/PackageRow.module.css";
import Link from "@docusaurus/Link";

export default function PackageRow({ name, label, iconSrc, iconAlt, pkgHref, latestHref, badgeText }) {
  // Build the heading's anchor id from the label: lowercase it, collapse each run
  // of whitespace and/or "&" into a single hyphen, then trim leading and trailing
  // hyphens. E.g. "JavaScript & TypeScript" -> "javascript-typescript".
  const headingId = label
    .toLowerCase()
    .replace(/[\s&]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const javascriptAlias = headingId === "javascript-typescript" ? <span id="javascript" aria-hidden="true" /> : null;
  return (
    <div className={styles.container}>
      <h2 id={headingId}>
        <a href={pkgHref}>{label}</a>
      </h2>
      {javascriptAlias}

      <div className={styles.body}>
        <p className={styles.pkgName}>
          Changelog:{" "}
          <Link to={pkgHref}>
            <code>{name}</code>
          </Link>
        </p>
        <p className={styles.meta}>
          Latest:{" "}
          <Link to={latestHref} className={styles.badge}>
            {badgeText}
          </Link>
        </p>
      </div>

      <div className={styles.iconWrap}>
        <Link to={pkgHref}>
          <img src={iconSrc} alt={iconAlt} className={styles.icon} />
        </Link>
      </div>
    </div>
  );
}
