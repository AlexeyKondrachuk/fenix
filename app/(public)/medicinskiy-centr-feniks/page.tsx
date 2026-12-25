import { pageMetadata } from "../../../lib/site-seo";
import Breadcrumbs from "../../../components/Breadcrumbs";
import JsonLd from "../../../components/JsonLd";
import CertificatesSection from "../../../components/psychotherapist/CertificatesSection";
import { siteUrl } from "../../../lib/article-seo";
import styles from "./page.module.scss";

export const metadata = pageMetadata(
  "/medicinskiy-centr-feniks",
  "Об ООО ФЕНИКС",
  "Адреса, контакты, график работы, сведения о персонале и лицензиях медицинского центра «Феникс» в Тольятти.",
);

const phones = [
  ["+78482950303", "+7 (8482) 95-03-03"],
  ["+79278913330", "+7 (927) 891-33-30"],
  ["+79278911666", "+7 (927) 891-16-66"],
];

const agencies = [
  {
    name: "Министерство здравоохранения Самарской области",
    address: "443020, Самара, ул. Ленинская, 73",
    phone: "(846) 333-00-16", email: "zdravso@samregion.ru", website: "https://minzdrav.samregion.ru",
  },
  {
    name: "Территориальный орган Росздравнадзора по Самарской области",
    address: "443041, Самара, ул. Арцыбушевская, 13",
    phone: "(846) 333-20-87", email: "samara_zdravnadz@mail.ru", website: "https://63reg.roszdravnadzor.ru",
  },
  {
    name: "Управление Роспотребнадзора по Самарской области",
    address: "443079, Самара, проезд Г. Митирева, 1",
    phone: "(846) 260-38-25, (846) 260-38-05", email: "sancntr@fsnnsamara.ru", website: "https://63.rospotrebnadzor.ru",
  },
  {
    name: "Территориальный отдел Управления Роспотребнадзора в Тольятти",
    address: "Тольятти, Московский проезд, 19",
    phone: "+7 (8482) 372-203",
  },
];

const staff = [
  ["Волков Виталий Владимирович", "Директор, врач-психотерапевт", "Высшее медицинское", "Диплом о высшем образовании, Оренбургская государственная медицинская академия, 2003 г.", "Лечебное дело, психотерапия", "", ""],
  ["Волкова Алла Владимировна", "Детский психолог, нейропсихолог", "Высшее психологическое", "", "Клиническая психология, детская нейропсихология", "", ""],
];

export default function AboutCenterPage() {
  const origin = siteUrl();
  return <main className={styles.main}>
    {origin && <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "MedicalClinic",
      "@id": `${origin}/#clinic`,
      name: "Медицинский центр «Феникс»",
      url: `${origin}/medicinskiy-centr-feniks`,
      telephone: phones[0][0],
      address: {
        "@type": "PostalAddress",
        streetAddress: "ул. Офицерская, д. 35",
        addressLocality: "Тольятти",
        addressRegion: "Самарская область",
        postalCode: "445044",
        addressCountry: "RU",
      },
    }} />}
    <Breadcrumbs items={[{ label: "Главная", href: "/" }, { label: "Об ООО ФЕНИКС" }]} />
    <header className={styles.hero}>
      <h1>Об ООО ФЕНИКС</h1>
      <p>ООО «Медицинский центр „Феникс“»</p>
    </header>

    <div className={styles.grid}>
      <section className={styles.panel}>
        <h2>Контакты</h2>
        <p>445044, Самарская область, г. Тольятти, ул. Офицерская, д. 35</p>
        <ul>
          <li>Подъезд № 2, офис 7</li>
          <li>Подъезд № 7, офис 26А</li>
        </ul>
        <p className={styles.links}>{phones.map(([tel, label]) => <a key={tel} href={`tel:${tel}`}>{label}</a>)}</p>
        <p className={styles.links}><a href="mailto:psy63@mail.ru">psy63@mail.ru</a><a href="mailto:v.volkov@bk.ru">v.volkov@bk.ru</a></p>
        <p><a href="https://psyhoterapevt.pro">psyhoterapevt.pro</a></p>
      </section>
      <section className={styles.panel}>
        <h2>Режим работы</h2>
        <p>Понедельник — пятница с 09:00 до 20:00. Перерыв с 14:00 до 15:00. Воскресенье — выходной.</p>
        <p>Запись на приём проводится ежедневно с 09:00 до 19:00. У специалистов скользящий график, время приёма уточняйте по телефону.</p>
        <p><strong className={styles.accent}>Приём ведётся строго по предварительной записи.</strong></p>
      </section>
    </div>

    <section className={styles.panel}>
      <h2>Информация о юридическом лице</h2>
      <dl className={styles.details}>
        <dt>Наименование</dt><dd>ООО «Медицинский центр „Феникс“»</dd>
        <dt>Директор</dt><dd>Волков Виталий Владимирович</dd>
        <dt>Лицензия</dt><dd>№ ЛО-63-01-002460 от 20 февраля 2014 года, выдана Министерством здравоохранения Самарской области</dd>
        <dt>ОГРН</dt><dd>1126324001033</dd>
        <dt>ИНН / КПП</dt><dd>6324025856 / 638201001</dd>
        <dt>Расчётный счёт</dt><dd>40702810154400011964 в Поволжском банке ПАО Сбербанк, г. Самара</dd>
        <dt>БИК</dt><dd>043601607</dd>
        <dt>Корреспондентский счёт</dt><dd>30101810200000000607</dd>
        <dt>Юридический адрес</dt><dd>445046, Самарская область, Ставропольский район, село Ягодное, ул. Набережная, д. 57</dd>
        <dt>Фактический адрес</dt><dd>445044, Самарская область, г. Тольятти, Автозаводский район, ул. Офицерская, 35, строение А, 1-й этаж, комнаты № 1–5. Вход со стороны улицы 70 лет Октября.</dd>
      </dl>
    </section>

    <section className={styles.panel}>
      <h2>Программа государственных гарантий</h2>
      <p>ООО «Медицинский центр „Феникс“» не участвует в федеральной и территориальной программах государственных гарантий бесплатного оказания гражданам медицинской помощи.</p>
      <a href="https://minzdrav.samregion.ru/documents/postanovleniya-resheniya-polozheniya/document3125.html">Территориальная программа государственных гарантий</a>
    </section>

    <section aria-labelledby="agencies-title">
      <h2 id="agencies-title">Органы здравоохранения и надзора</h2>
      <div className={styles.grid}>
        {agencies.map(agency => <article key={agency.name} className={styles.panel}>
          <h3>{agency.name}</h3>
          <p>{agency.address}</p>
          <p>Телефон {agency.phone}</p>
          <p className={styles.links}>
            {agency.email && <a href={`mailto:${agency.email}`}>{agency.email}</a>}
            {agency.website && <a href={agency.website}>Официальный сайт</a>}
          </p>
        </article>)}
      </div>
    </section>

    <section aria-labelledby="staff-title">
      <h2 id="staff-title">Наш персонал</h2>
      <div className={styles.tableWrap} role="region" aria-labelledby="staff-title" tabIndex={0}>
        <table>
          <thead><tr>{["Ф. И. О.", "Должность", "Уровень образования", "Документ об образовании", "Специальность / квалификация", "Сертификат по специальности", "Срок действия сертификата"].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>{staff.map(([name, ...details]) => <tr key={name}>
            <th scope="row">{name}</th>
            {details.map((value, index) => <td key={index}>{value}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </section>

    <CertificatesSection specialist="licenses" />
  </main>;
}
