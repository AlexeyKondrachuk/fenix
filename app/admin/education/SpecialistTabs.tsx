"use client";

import { useState, type ReactNode } from "react";
import { educationSpecialists, type EducationRole } from "../../../lib/education-specialists";
import styles from "./education.module.scss";

export default function SpecialistTabs(editors: Record<EducationRole, ReactNode>) {
  const [active, setActive] = useState<EducationRole>("adult");
  return <>
    <div className={styles.tabs} role="group" aria-label="Специалист">
      {(["adult", "child"] as const).map(role => <button key={role} type="button"
        aria-pressed={active === role} onClick={() => setActive(role)}>
        {educationSpecialists[role].label}
        <small>{educationSpecialists[role].name}</small>
      </button>)}
    </div>
    <div hidden={active !== "adult"}>{editors.adult}</div>
    <div hidden={active !== "child"}>{editors.child}</div>
  </>;
}
