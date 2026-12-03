import type { SVGProps } from "react";
import type { TrainingIconName } from "../../lib/trainings-data";
export type TrainingSymbol = TrainingIconName | "calendar" | "clock" | "price" | "duration" | "people" | "info" | "arrow" | "leaf" | "sprig" | "message";
const paths = {
  target: <><circle cx="22" cy="25" r="17" /><circle cx="22" cy="25" r="11" /><circle cx="22" cy="25" r="5" /><path d="m22 25 20-20m-8 0v8h8" /></>,
  child: <>
    <path d="M24 45C18 40 3 29 3 16a11 11 0 0 1 21-5 11 11 0 0 1 21 5c0 13-15 24-21 29Z" />
    <path d="M16 21a8 8 0 0 1 16 0c4 0 4 5 0 5-1 4-4 6-8 6s-7-2-8-6c-4 0-4-5 0-5Zm0 0c4 0 8-2 10-5 1 3 3 5 6 5M19 25q1 2 3 0m4 0q1 2 3 0M14 37c1-3 3-5 6-6m14 6c-1-3-3-5-6-6" />
    <path d="M24 42c-2-2-5-4-5-6a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 2-3 4-5 6Z" />
  </>,
  // The support icon keeps the key used by saved trainings.
  bird: <>
    <path d="M24 24c-4-4-11-8-11-13a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 5-7 9-11 13Z" />
    <path d="M15 44v-2c0-4-4-6-7-9-3-2-4-5-4-9l-1-9c0-3 3-3 4 0l3 9m2 8-3-4c-2-3 1-5 3-3l6 5c3 2 4 5 4 8v6m11 0v-2c0-4 4-6 7-9 3-2 4-5 4-9l1-9c0-3-3-3-4 0l-3 9m-2 8 3-4c2-3-1-5-3-3l-6 5c-3 2-4 5-4 8v6" />
  </>,
  breath: <><path d="M4 16h27c13 0 13-14 3-14-5 0-7 4-7 7M4 25h34c10 0 10 14 1 14-4 0-6-3-6-6M4 34h15c11 0 11 12 3 12" /></>,
  shield: <><path d="m24 3 18 7v12c0 10-9 18-18 23C15 40 6 32 6 22V10l18-7Z" /><path d="m16 23 6 6 11-13" /></>,
  lotus: <><path d="M24 41C11 31 15 17 24 5c9 12 13 26 0 36ZM18 21C12 14 7 13 7 13c-2 11 3 22 17 28m6-20c6-7 11-8 11-8 2 11-3 22-17 28" /><path d="M24 41C11 43 4 35 2 26c11-2 18 4 22 15Zm0 0c13 2 20-6 22-15-11-2-18 4-22 15Z" /></>,
  calendar: <><rect x="6" y="10" width="36" height="33" rx="4" /><path d="M6 20h36M15 5v11M33 5v11" /></>,
  clock: <><circle cx="24" cy="24" r="19" /><path d="M24 11v14l9 6" /></>,
  price: <><ellipse cx="18" cy="12" rx="13" ry="6" /><path d="M5 12v8c0 8 26 8 26 0v-8M5 21v8c0 8 26 8 26 0v-8M5 30v8c0 8 26 8 26 0v-8m4-18c15-6 16 7 1 8m0 0v9c13 1 16-6 10-10m-10 10v9c10 1 15-4 15-8" /></>,
  duration: <><path d="M12 4h24M12 44h24M14 4c0 15 20 25 20 40M34 4c0 15-20 25-20 40M15 13h18M15 36h18" /></>,
  people: <><circle cx="24" cy="12" r="7" /><circle cx="7" cy="19" r="5" /><circle cx="41" cy="19" r="5" /><path d="M12 44V33c0-14 24-14 24 0v11M1 42V32c0-6 5-9 10-8m36 18V32c0-6-5-9-10-8" /></>,
  info: <><circle cx="24" cy="24" r="20" /><path d="M24 21v15M22 21h2m-4 15h8M24 12v1" /></>,
  arrow: <><circle cx="24" cy="24" r="20" /><path d="M13 24h22m-9-9 9 9-9 9" /></>,
  leaf: <><path d="M24 44V24M24 31C7 33 3 22 3 12c15-1 23 5 21 19Zm0-7C23 8 32 2 45 3c0 13-7 22-21 21Z" /></>,
  sprig: <path d="M6 44c14-7 22-18 25-29m-1 5C29 11 36 6 43 4c-2 8-6 14-13 16ZM24 30C15 26 15 19 14 15c7 4 12 9 10 15Zm1-3c5-7 12-7 18-7-4 6-10 10-18 7ZM14 38c-5-4-5-8-4-12 4 4 6 8 4 12Zm2-1c5-4 10-3 14-1-5 4-9 4-14 1Z" />,
  message: <><path d="M12 9h24a8 8 0 0 1 8 8v10a8 8 0 0 1-8 8H21l-9 7v-7a8 8 0 0 1-8-8V17a8 8 0 0 1 8-8Z" /><path d="M15 22h1m8 0h1m8 0h1" /></>,
};
export default function TrainingIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: TrainingSymbol }) {
  return <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
