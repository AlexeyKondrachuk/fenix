"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { navigation, standalone } from "../../lib/navigation";
import { useClickOutside } from "../../hooks/useClockOutside";
import MenuIcon from "../icons/MenuIcon";
import HomeIcon from "./HomeIcon";
import styles from "./Header.module.scss";

const [therapist, child, , training] = navigation;
const groups = [
  { label: "Услуги", href: "/uslugi", icon: "services", items: [] },
  { ...therapist, href: "/psyhoterapevt", icon: "therapist" },
  { ...child, href: "/detskiy-psiholog", icon: "child" },
  { ...training, href: "/treningi", icon: "training" },
] as const;
const icons = { meditations: "meditation", tests: "tests", articles: "articles" } as const;

export default function Menu({ services }: { services: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
  const [open, setOpen] = useState<string | null>(null);

  const activeGroup = useRef<HTMLLIElement>(null);
  const hoverClose = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useClickOutside(activeGroup, () => setOpen(null));
  useEffect(() => () => clearTimeout(hoverClose.current), []);

  return (
    <nav
      className={styles.menu}
      aria-label="Основное меню"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.currentTarget
          .querySelector<HTMLButtonElement>('[aria-expanded="true"]')
          ?.focus();
        setOpen(null);
      }}
    >
      <ul className={styles.menuList}>
        <li>
          <Link
            className={styles.home}
            aria-current={pathname === "/" ? "page" : undefined}
            href="/"
            aria-label="Главная"
            onClick={() => setOpen(null)}
          >
            <HomeIcon />
          </Link>
        </li>
        {groups.map(({ label, href, icon, items }, index) => (
          <li
            key={label}
            className={icon === "services" ? `${styles.menuGroup} ${styles.serviceGroup}` : styles.menuGroup}
            data-active={isActive(href) || (icon !== "services" && items.some(item => isActive("href" in item ? item.href : `/sections/${item.slug}`))) || undefined}
            ref={open === label ? activeGroup : null}
            onPointerEnter={event => {
              if (event.pointerType !== "mouse") return;
              clearTimeout(hoverClose.current);
              setOpen(label);
            }}
            onPointerLeave={event => {
              if (event.pointerType !== "mouse" || event.currentTarget.contains(document.activeElement)) return;
              const close = () => setOpen(current => current === label ? null : current);
              if (icon === "services") {
                clearTimeout(hoverClose.current);
                hoverClose.current = setTimeout(close, 180);
              } else {
                close();
              }
            }}
          >
            {icon !== "services" && <Link href={href} aria-current={pathname === href ? "page" : isActive(href) ? "location" : undefined} onClick={() => setOpen(null)}><MenuIcon name={icon} />{label}</Link>}
            <button
              type="button"
              aria-label={icon === "services" ? undefined : `Подразделы: ${label}`}
              aria-expanded={open === label}
              aria-controls={`menu-group-${index}`}
              onClick={event => {
                const mouseHover = event.detail > 0 && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
                clearTimeout(hoverClose.current);
                setOpen(current => current === label && !mouseHover ? null : label);
              }}
            >
              {icon === "services" && <><MenuIcon name={icon} />{label}</>}
              <span className={styles.chevron} aria-hidden="true" />
            </button>
            {icon === "services" ? <div
              id={`menu-group-${index}`}
              className={styles.servicesPanel}
              hidden={open !== label}
              onClick={event => {
                if (event.target instanceof Element && event.target.closest("a")) {
                  activeGroup.current?.querySelector("button")?.focus({ preventScroll: true });
                  setOpen(null);
                }
              }}
              onPointerEnter={() => clearTimeout(hoverClose.current)}
            >{services}</div> : <ul
              id={`menu-group-${index}`}
              className={styles.dropdown}
              hidden={open !== label}
            >
              {items.map((item) => (
                <li key={item.label}>
                  <Link
                    aria-current={isActive("href" in item ? item.href : `/sections/${item.slug}`) ? "page" : undefined}
                    href={"href" in item ? item.href : `/sections/${item.slug}`}
                    onClick={() => setOpen(null)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>}
          </li>
        ))}
        {standalone.map(({ label, slug }) => slug !== "contacts" && slug !== "training" && (
          <li key={slug}>
            <Link aria-current={isActive(slug === "articles" ? "/articles" : `/sections/${slug}`) ? (pathname === "/articles" || slug !== "articles" ? "page" : "location") : undefined} href={slug === "articles" ? "/articles" : `/sections/${slug}`} onClick={() => setOpen(null)}>
              <MenuIcon name={icons[slug]} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
