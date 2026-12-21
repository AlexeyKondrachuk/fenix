"use client";

import { useEffect, useRef, useState } from "react";
import type { Concerns } from "../../lib/concerns-data";
import styles from "./ConcernsSection.module.scss";

export default function ConcernsCarousel({ cards }: Pick<Concerns, "cards">) {
  const track = useRef<HTMLUListElement>(null);
  const [visible, setVisible] = useState(4);
  const [first, setFirst] = useState(0);
  const last = Math.max(0, cards.length - visible);
  const pages = Math.ceil(cards.length / visible);
  const page = first >= last ? pages - 1 : Math.floor(first / visible);

  useEffect(() => {
    const list = track.current!;
    const sync = () => {
      const count = Number(getComputedStyle(list).getPropertyValue("--visible"));
      const step = list.children[1] instanceof HTMLElement ? list.children[1].offsetLeft : list.clientWidth;
      setVisible(count);
      setFirst(Math.round(list.scrollLeft / (step || 1)));
    };
    const observer = new ResizeObserver(sync);
    observer.observe(list);
    list.addEventListener("scroll", sync);
    sync();
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", sync);
    };
  }, [cards.length]);

  function go(index: number) {
    const list = track.current!;
    const card = list.children[Math.max(0, Math.min(last, index))] as HTMLElement;
    list.scrollTo({ left: card.offsetLeft });
  }

  return <div className={styles.carousel} role="region" aria-labelledby="concerns-subtitle" aria-roledescription="Карусель">
    <div className={styles.frame}>
      <ul className={styles.track} ref={track} tabIndex={0} aria-label="Примеры запросов"
        onKeyDown={event => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          go(first + (event.key === "ArrowLeft" ? -1 : 1));
        }}>
        {cards.map(({ title, text }, index) => <li key={index}>
          <h4>{title}</h4>
          <p>{text}</p>
        </li>)}
      </ul>
      <button className={styles.prev} type="button" aria-label="Предыдущие запросы" disabled={first === 0}
        onClick={() => go((Math.ceil(first / visible) - 1) * visible)}>‹</button>
      <button className={styles.next} type="button" aria-label="Следующие запросы" disabled={first >= last}
        onClick={() => go((page + 1) * visible)}>›</button>
    </div>
    {pages > 1 && <div className={styles.controls}>
      <span aria-live="polite">{first + 1}–{Math.min(first + visible, cards.length)} из {cards.length}</span>
      {Array.from({ length: pages }, (_, i) => <button key={i} type="button"
        aria-label={`Страница ${i + 1} из ${pages}`} aria-current={page === i ? "page" : undefined}
        onClick={() => go(i * visible)} />)}
    </div>}
  </div>;
}
