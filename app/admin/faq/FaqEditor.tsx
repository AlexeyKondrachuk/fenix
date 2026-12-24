"use client";

import { useActionState, useState } from "react";
import type { ServiceBlock } from "../../../lib/service-content";
import type { FaqSpecialist } from "../../../lib/specialist-faq";
import { useSaveNotice } from "../Notifications";
import ServiceContentEditor from "../services/ServiceContentEditor";
import styles from "../services/services.module.scss";
import site from "../../site.module.scss";
import { saveFaq } from "./actions";

const labels = { adult: "Психотерапевт", child: "Детский психолог" };

function Editor({ specialist, initial }: { specialist: FaqSpecialist; initial: ServiceBlock[] }) {
  const [blocks, setBlocks] = useState(initial);
  const [state, action, pending] = useActionState(saveFaq.bind(null, specialist), {});
  useSaveNotice(state, `${labels[specialist]} — вопросы сохранены`);
  return <form className={`${site.form} ${styles.editor}`} action={action}>
    <fieldset disabled={pending}>
      <ServiceContentEditor active faqOnly blocks={blocks} setBlocks={setBlocks} onUploading={() => {}} />
      {state.error && <p role="alert">{state.error}</p>}
      <button type="submit">{pending ? "Сохранение…" : "Сохранить изменения"}</button>
    </fieldset>
  </form>;
}

export default function FaqEditor(initial: Record<FaqSpecialist, ServiceBlock[]>) {
  const [active, setActive] = useState<FaqSpecialist>("adult");
  return <>
    <div className={styles.faqTabs} role="group" aria-label="Специалист">
      {(["adult", "child"] as const).map(key => <button type="button" key={key}
        aria-pressed={key === active} onClick={() => setActive(key)}>{labels[key]}</button>)}
    </div>
    <div hidden={active !== "adult"}><Editor specialist="adult" initial={initial.adult} /></div>
    <div hidden={active !== "child"}><Editor specialist="child" initial={initial.child} /></div>
  </>;
}
