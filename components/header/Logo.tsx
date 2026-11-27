import Image from "next/image";
import Link from "next/link";
import styles from "./Header.module.scss";

export default function Logo({ mobile = false }: { mobile?: boolean }) {
  return <Link href="/" className={styles.logo} aria-label="Феникс — центр психотерапии, тренинга и детской нейропсихологии. Главная">
    <Image className={styles.logoImage} src={mobile ? "/brand/header-logo-mobile.svg" : "/brand/header-logo.svg"}
      alt="" width={360} height={110} loading={mobile ? "lazy" : "eager"} unoptimized />
  </Link>;
}
