"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import HomeIcon from "./HomeIcon";
import MenuIcon from "../icons/MenuIcon";
import styles from "./Header.module.scss";

export default function MobileMenu() {
  const pathname = usePathname();
  return <nav className={styles.mobileMenu} aria-label="Мобильное меню">
    <Link className={styles.mobileHome} href="/" aria-current={pathname === "/" ? "page" : undefined} aria-label="Главная"><HomeIcon /></Link>
    <Link href="/psihologicheskie-treningi" aria-current={pathname === "/psihologicheskie-treningi" ? "page" : undefined}><MenuIcon name="training" />Тренинги</Link>
    <Link href="/meditacii-online" aria-current={pathname === "/meditacii-online" ? "page" : undefined}><MenuIcon name="meditation" />Медитации</Link>
    <Link href="/psihologicheskie-testy" aria-current={pathname === "/psihologicheskie-testy" ? "page" : undefined}><MenuIcon name="tests" />Тесты</Link>
    <Link href="/articles" aria-current={pathname === "/articles" ? "page" : pathname.startsWith("/articles/") ? "location" : undefined}><MenuIcon name="articles" />Статьи</Link>
  </nav>;
}
