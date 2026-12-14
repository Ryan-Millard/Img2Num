import styles from "@site/src/css/changelog/topLevelIndex/PackageRow.module.css";
import Link from "@docusaurus/Link";

export default function PackageRow({ name, label, iconSrc, iconAlt, pkgHref, latestHref, badgeText }) {
  return (
    <div className={styles.container}>
      <h2 id={label.toLowerCase()}>
        <Link to={pkgHref}>{label}</Link>
      </h2>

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
