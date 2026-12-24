import styles from "./ComingSoon.module.scss";

export default function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <section className={styles.announcement}>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <svg className={styles.waves} viewBox="0 0 1000 170" preserveAspectRatio="none" aria-hidden="true">
        <path opacity=".07" d="M0 170C240 165 360 60 545 112S770 153 1000 5V170Z" />
        <path opacity=".05" d="M200 170C360 120 460 20 640 75S830 100 1000 32V170Z" />
      </svg>
      <svg className={styles.hourglass} viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="48" cy="48" r="46" />
        <path d="M27 20h42M27 76h42M31 20c0 20 14 21 14 28S31 56 31 76M65 20c0 20-14 21-14 28s14 8 14 28" />
        <path fill="currentColor" stroke="none" d="M38 33h20L48 44ZM36 71q12-19 24 0Z" />
        <path strokeDasharray="1 5" strokeWidth="2" d="M48 49v10" />
      </svg>
    </section>
  );
}
