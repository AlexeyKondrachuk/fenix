import MenuIcon from "../icons/MenuIcon";
import styles from "./MeetingFormats.module.scss";

export default function MeetingFormats() {
  return <ul className={styles.formats} aria-label="Форматы встреч" role="list">
    <li>
      <span className={`${styles.format} ${styles.inPerson}`}>
        <MenuIcon name="person" />
        <strong>Очно</strong>
      </span>
      <span className={styles.city}><MenuIcon name="pin" />Тольятти</span>
    </li>
    <li>
      <span className={`${styles.format} ${styles.online}`}>
        <MenuIcon name="laptop" />
        <strong>Онлайн</strong>
      </span>
    </li>
  </ul>;
}
