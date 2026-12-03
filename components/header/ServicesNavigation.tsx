import Link from "next/link";
import { serviceCatalogItemId } from "../../lib/service-options";
import { getServiceCatalog, serviceHref } from "../../lib/services";
import ChildPsychologistIcon from "../icons/ChildPsychologistIcon";
import ProfileIcon from "../icons/ProfileIcon";
import styles from "./ServicesNavigation.module.scss";

const icons = { adult: "people", methods: "methods", formats: "checklist" } as const;
const groupDestinations = {
  adult: "/psyhoterapevt",
  child: "/detskiy-psiholog",
  methods: "/uslugi#methods",
  formats: "/uslugi#formats",
} as const;

export default async function ServicesNavigation() {
  const groups = await getServiceCatalog(true);
  return <>
    <Link href="/uslugi" className={styles.all}>Все услуги <span aria-hidden="true">↗</span></Link>
    <div className={styles.groups}>
      {groups.map(group => {
        const subgroups = [...new Set(group.services.map(service => service.catalogGroup).filter(Boolean))];
        const serviceList = (title: string) => group.services.filter(service => service.catalogGroup === title).map(service => {
          const href = serviceHref(service);
          return <li key={service.id}>{href ? <Link href={href} prefetch={false}>{service.title}</Link> : service.title}</li>;
        });
        const heading = <>
          <span className={styles.icon}>{group.value === "child" ? <ChildPsychologistIcon /> : <ProfileIcon name={icons[group.value]} />}</span>
          {group.label}
        </>;
        return <section className={styles.group} key={group.value}>
          <h2>
            <Link className={styles.heading} href={groupDestinations[group.value]}>{heading}</Link>
          </h2>
          {group.textItems.length ? <ul>{group.textItems.map(item => <li key={item.id}>
            <Link href={(group.value === "methods" && serviceHref(item)) || `/uslugi#${serviceCatalogItemId(item.id)}`} prefetch={false}>{item.title}</Link>
          </li>)}</ul> : <>
            {group.services.some(service => !service.catalogGroup) && <ul>{serviceList("")}</ul>}
            {subgroups.map(title => <details className={styles.details} key={title}>
              <summary>{title}</summary>
              <ul>{serviceList(title)}</ul>
            </details>)}
          </>}
        </section>;
      })}
    </div>
  </>;
}
