"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { navigation, standalone } from "../../lib/navigation";
import { useClickOutside } from "../../hooks/useClockOutside";
import MenuIcon from "../icons/MenuIcon";
import HomeIcon from "./HomeIcon";
import styles from "./Header.module.scss";

const [therapist, child, , training] = navigation;
const groups = [
  { ...therapist, href: "/psyhoterapevt", icon: "therapist" },
  { ...child, href: "/detskiy-psiholog", icon: "child" },
  { ...training, href: "/psihologicheskie-treningi", icon: "training" },
] as const;
const icons = { meditations: "meditation", tests: "tests", articles: "articles" } as const;

export default function Menu({ services }: { services: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel("fenix-service-catalog");
    channel.onmessage = () => router.refresh();
    return () => channel.close();
  }, [router]);
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
  const [open, setOpen] = useState(false);

  const activeGroup = useRef<HTMLLIElement>(null);
  const hoverClose = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useClickOutside(activeGroup, () => setOpen(false));
  useEffect(() => () => clearTimeout(hoverClose.current), []);

  return (
    <nav
      className={styles.menu}
      aria-label="Основное меню"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.currentTarget
          .querySelector<HTMLButtonElement>('[aria-expanded="true"]')
          ?.focus();
        setOpen(false);
      }}
    >
      <ul className={styles.menuList}>
        <li>
          <Link
            className={styles.home}
            aria-current={pathname === "/" ? "page" : undefined}
            href="/"
            aria-label="Главная"
            onClick={() => setOpen(false)}
          >
            <HomeIcon />
          </Link>
        </li>
        <li
          className={`${styles.menuGroup} ${styles.serviceGroup}`}
          data-active={isActive("/uslugi") || undefined}
          ref={activeGroup}
          onPointerEnter={event => {
            if (event.pointerType !== "mouse") return;
            clearTimeout(hoverClose.current);
            setOpen(true);
          }}
          onPointerLeave={event => {
            if (event.pointerType !== "mouse" || event.currentTarget.contains(document.activeElement)) return;
            clearTimeout(hoverClose.current);
            hoverClose.current = setTimeout(() => setOpen(false), 180);
          }}
        >
          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu-services"
            onClick={event => {
              const mouseHover = event.detail > 0 && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
              clearTimeout(hoverClose.current);
              setOpen(current => !current || mouseHover);
            }}
          >
            <MenuIcon name="services" />Услуги
            <span className={styles.chevron} aria-hidden="true" />
          </button>
          <div
            id="menu-services"
            className={styles.servicesPanel}
            hidden={!open}
            onClick={event => {
              if (event.target instanceof Element && event.target.closest("a")) {
                activeGroup.current?.querySelector("button")?.focus({ preventScroll: true });
                setOpen(false);
              }
            }}
            onPointerEnter={() => clearTimeout(hoverClose.current)}
          >{services}</div>
        </li>
        {groups.map(({ label, href, icon }) => (
          <li key={href} onPointerEnter={() => setOpen(false)}>
            <Link href={href} aria-current={pathname === href ? "page" : isActive(href) ? "location" : undefined}
              onClick={() => setOpen(false)}>
              <MenuIcon name={icon} />{label}
            </Link>
          </li>
        ))}
        {standalone.map(({ label, slug }) => {
          if (slug === "contacts" || slug === "training") return null;
          const href = { tests: "/psihologicheskie-testy", meditations: "/meditacii-online", articles: "/articles" }[slug];
          return (
          <li key={slug}>
            <Link aria-current={isActive(href) ? (pathname === "/articles" || slug !== "articles" ? "page" : "location") : undefined} href={href} onClick={() => setOpen(false)}>
              <MenuIcon name={icons[slug]} />
              {label}
            </Link>
          </li>
          );
        })}
      </ul>
    </nav>
  );
}
