"use client";

import { startTransition, useActionState } from "react";
import { saveServiceMenuVisibility } from "./actions";
import styles from "./services.module.scss";

export default function MenuVisibility({ target, checked, title }: {
  target: Parameters<typeof saveServiceMenuVisibility>[0];
  checked: boolean;
  title: string;
}) {
  const [state, toggle, pending] = useActionState(saveServiceMenuVisibility.bind(null, target), { checked });

  return <div>
    <label className={styles.menuVisibility}>
      <input type="checkbox" checked={state.checked} disabled={pending}
        aria-label={`Показывать в меню — ${title}`}
        onChange={event => {
          const checked = event.target.checked;
          startTransition(() => toggle(checked));
        }} />
      Показывать в меню
    </label>
    {state.error && <p role="alert">{state.error}</p>}
  </div>;
}
