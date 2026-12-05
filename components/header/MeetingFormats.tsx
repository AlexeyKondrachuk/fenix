import MenuIcon from "../icons/MenuIcon";
import styles from "./MeetingFormats.module.scss";

export default function MeetingFormats() {
  return <ul className={styles.formats} aria-label="Форматы встреч" role="list">
    <li>
      <MenuIcon name="pin" />
      <span>
        <strong>Очно</strong>
        <small>Тольятти</small>
      </span>
    </li>
    <li>
      <MenuIcon name="laptop" />
      <span>
        <strong>Онлайн</strong>
        <small>По всему миру</small>
      </span>
    </li>
  </ul>;
}
