import ChildPsychologistIcon from "./ChildPsychologistIcon";
import PsychotherapistIcon from "./PsychotherapistIcon";
import TrainingMenuIcon from "./TrainingMenuIcon";

const paths = {
  pin: "M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0ZM14.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",
  laptop: "M4 17V6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v11M4 17l-2 3h20l-2-3H4Z",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 22a9 9 0 0 1 18 0",
  services: [
    "M12 3c-.6-2.2-3.7-2.1-4 .2-1.6-.4-2.9 1-2.5 2.5-1.5.6-2 2.4-.8 3.6-.5 1.6.7 3.2 2.2 3 0 1.8 2.2 2.5 3.2 1.1.8.4 1.9-.3 1.9-1.4V3Z",
    "M12 3c.6-2.2 3.7-2.1 4 .2 1.6-.4 2.9 1 2.5 2.5 1.5.6 2 2.4.8 3.6.5 1.6-.7 3.2-2.2 3 0 1.8-2.2 2.5-3.2 1.1-.8.4-1.9-.3-1.9-1.4",
    "M4.7 9.3c.4.3.8.4 1.3.3m12 0c.5.1.9 0 1.3-.3",
    "M7.1 22.5v-1.6l-3-2.2C2 17.2 1 14.8 1 10.5c1.2-.1 1.9.9 2.2 2.4.3 1.3.7 2.3 1.3 3.1",
    "M7.5 18.1 5 16.3c-1.2-.9-.3-2.4 1-1.7l2.7 1.7c1.3.8 2.1 2.1 2.1 3.7v2.5H7.1",
    "M16.9 22.5v-1.6l3-2.2c2.1-1.5 3.1-3.9 3.1-8.2-1.2-.1-1.9.9-2.2 2.4-.3 1.3-.7 2.3-1.3 3.1",
    "M16.5 18.1 19 16.3c1.2-.9.3-2.4-1-1.7l-2.7 1.7c-1.3.8-2.1 2.1-2.1 3.7v2.5h3.7",
  ].join(" "),
  meditation: "M12 21C6 16 7 9 12 3c5 6 6 13 0 18Zm0 0C5 21 2 17 1 12c3 0 5 1 7 3m4 6c7 0 10-4 11-9-3 0-5 1-7 3M5 12 4 6c2 0 4 2 5 3m10 3 1-6c-2 0-4 2-5 3",
  tests: "M9 4H5a2 2 0 0 0-2 2v15a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V6a2 2 0 0 0-2-2h-4M9 2h6v5H9zM7 11h2m3 0h5M7 16h2m3 0h5",
  articles: "M12 5C9 2 5 2 2 4v16c3-2 7-2 10 1 3-3 7-3 10-1V4c-3-2-7-2-10 1Zm0 0v16",
} as const;

export default function MenuIcon({ name }: { name: keyof typeof paths | "child" | "therapist" | "training" }) {
  if (name === "therapist") return <PsychotherapistIcon />;
  if (name === "training") return <TrainingMenuIcon />;

  if (name === "child") return <ChildPsychologistIcon />;

  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={name === "services" ? 1.05 : 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}
