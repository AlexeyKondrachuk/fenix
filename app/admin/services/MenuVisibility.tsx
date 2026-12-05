"use client";

import { startTransition, useActionState } from "react";
import { saveServiceVisibility } from "./actions";
import styles from "./services.module.scss";

export default function MenuVisibility({ target, checked, title, disabled = false }: {
  target: Parameters<typeof saveServiceVisibility>[0];
  checked: boolean;
  title: string;
  disabled?: boolean;
}) {
  const [state, toggle, pending] = useActionState(saveServiceVisibility.bind(null, target), { checked });
  const label = "field" in target && target.field === "showInCatalog" ? "Показывать в каталоге" : "Показывать в меню";

  return <div>
    <label className={styles.menuVisibility}>
      <input type="checkbox" checked={!disabled && state.checked} disabled={pending || disabled}
        aria-label={`${label} — ${title}`}
        onChange={event => {
          const checked = event.target.checked;
          startTransition(() => toggle(checked));
        }} />
      {label}
    </label>
    {state.error && <p role="alert">{state.error}</p>}
  </div>;
}
