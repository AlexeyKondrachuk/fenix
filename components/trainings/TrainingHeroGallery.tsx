"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import styles from "./TrainingHeroGallery.module.scss";

const photos = [
  { src: "/trainings/training-room.webp", alt: "Светлая комната с креслами для групповых тренингов", unoptimized: true },
  { src: "/trainings/training-group.webp", alt: "Участники группового занятия сидят в кругу и слушают ведущую" },
  { src: "/trainings/training-notes.webp", alt: "Участник тренинга записывает мысли в блокнот" },
];

export default function TrainingHeroGallery() {
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const pointer = useRef<{ id: number; x: number; y: number; position?: string } | null>(null);

  useEffect(() => {
    if (focused) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (reducedMotion.matches || document.hidden || pointer.current) return;
      setActive(index => (index + 1) % photos.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [active, focused]);

  function move(direction: number) {
    setActive(index => (index + direction + photos.length) % photos.length);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const position = (event.target as Element).closest<HTMLElement>("[data-position]")?.dataset.position;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, position };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    pointer.current = null;
    const horizontal = event.clientX - start.x;
    const vertical = event.clientY - start.y;
    if (Math.abs(horizontal) > Math.max(32, Math.abs(vertical))) {
      move(horizontal < 0 ? 1 : -1);
    } else if (Math.hypot(horizontal, vertical) < 12) {
      if (start.position === "left") move(-1);
      if (start.position === "right") move(1);
    }
  }

  return (
    <div className={styles.gallery}>
      <div
        className={styles.stage}
        role="group"
        aria-roledescription="карусель"
        aria-label="Фотографии к разделу тренингов"
        aria-description="Используйте стрелки влево и вправо для просмотра фотографий"
        tabIndex={0}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onLostPointerCapture={event => {
          if (pointer.current?.id === event.pointerId) pointer.current = null;
        }}
      >
        {photos.map((photo, index) => {
          const offset = (index - active + photos.length) % photos.length;
          const position = offset === 0 ? "center" : offset === 1 ? "right" : "left";
          return (
            <div className={styles.photo} key={photo.src} data-position={position} aria-hidden={offset !== 0}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                unoptimized={photo.unoptimized}
                sizes="(max-width: 640px) calc(92vw - 48px), (max-width: 1000px) calc(92vw - 70px), (max-width: 1400px) 59vw, 775px"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "low"}
                draggable={false}
              />
            </div>
          );
        })}
      </div>
      <span className={styles.status} role="status" aria-live={focused ? "polite" : "off"}>{`Фотография ${active + 1} из ${photos.length}. ${photos[active].alt}`}</span>
    </div>
  );
}
