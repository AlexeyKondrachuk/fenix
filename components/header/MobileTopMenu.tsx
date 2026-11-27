"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "../../lib/navigation";
import MenuIcon from "../icons/MenuIcon";
import Dropdown from "./Dropdown";
import styles from "./Header.module.scss";

const specialists = [
  { label: navigation[0].label, href: "/psyhoterapevt", icon: "therapist" },
  { label: navigation[1].label, href: "/detskiy-psiholog", icon: "child" },
] as const;

export default function MobileTopMenu({ search, services }: { search: ReactNode; services: ReactNode }) {
  const pathname = usePathname();
  return <nav className={styles.mobileTopMenu} aria-label="Услуги, специалисты и поиск">
    <div className={styles.mobileServices}>
      <Link className={styles.mobileServicesLink} href="/uslugi" aria-current={pathname === "/uslugi" ? "page" : undefined}>
        <MenuIcon name="services" /><span>Услуги</span>
      </Link>
      <Dropdown className={styles.mobileServicesToggle} label="Подразделы: Услуги"
        trigger={<span className={styles.mobileChevron} aria-hidden="true" />}>
        <div className={styles.servicesPanel} onClick={event => {
          if (!(event.target instanceof Element) || !event.target.closest("a")) return;
          const dropdown = event.currentTarget.closest("details");
          if (dropdown) {
            dropdown.open = false;
            dropdown.querySelector("summary")?.focus({ preventScroll: true });
          }
        }}>{services}</div>
      </Dropdown>
    </div>
    {specialists.map(({ label, href, icon }) => <Link className={styles.mobileSpecialistLink}
      key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
      <MenuIcon name={icon} /><span>{label}</span>
    </Link>)}
    {search}
  </nav>;
}
