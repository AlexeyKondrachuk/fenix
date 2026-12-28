import type { Metadata } from "next";
import { pageMetadata } from "../../../lib/site-seo";
import Breadcrumbs from "../../../components/Breadcrumbs";
import YandexMap from "../../../components/YandexMap/YandexMap";
import MenuIcon from "../../../components/icons/MenuIcon";
import PhoneIcon from "../../../components/icons/PhoneIcon";
import SocialIcon from "../../../components/icons/SocialIcon";
import { centerAddress, getContacts, getSpecialistChannels } from "../../../lib/site";
import styles from "./page.module.scss";

export const dynamic = "force-dynamic";
const contactsTitle = "Контакты центра «Феникс» в Тольятти";
export const metadata: Metadata = {
  ...pageMetadata(
    "/contacts",
    contactsTitle,
    "Центр «Феникс» в Тольятти, ул. Офицерская, 35. Телефоны для записи к психотерапевту и детскому психологу, адреса кабинетов и карта проезда.",
  ),
  title: { absolute: contactsTitle },
};

export default async function ContactsPage() {
  const contacts = await getContacts();
  const people = [
    {
      name: "Волков Виталий Владимирович",
      role: "Врач-психотерапевт, директор центра",
      caption: "Помощь взрослым",
      icon: "therapist" as const,
      phone: contacts.adultPhone,
      email: contacts.adultEmail,
      key: "adult" as const,
    },
    {
      name: "Волкова Алла Владимировна",
      role: "Детский и семейный психолог",
      caption: "Помощь детям и родителям",
      icon: "child" as const,
      phone: contacts.childPhone,
      email: contacts.childEmail,
      key: "child" as const,
    },
  ];
  return (
    <>
      <main className={styles.main}>
        <Breadcrumbs
          items={[{ label: "Главная", href: "/" }, { label: "Контакты" }]}
        />
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Будем на связи</p>
          <h1>Контакты центра «Феникс»</h1>
          <p>
            Позвоните или напишите специалисту, чтобы задать вопрос и
            договориться о первой встрече.
          </p>
        </header>
        <section aria-labelledby="specialists-title">
          <h2 id="specialists-title" className={styles.sectionTitle}>
            Запись к специалистам
          </h2>
          <div className={styles.cards}>
            {people.map((person) => (
              <article className={styles.card} key={person.name}>
                <span className={styles.icon}>
                  <MenuIcon name={person.icon} />
                </span>
                <p className={styles.caption}>{person.caption}</p>
                <h3>{person.name}</h3>
                <p className={styles.role}>{person.role}</p>
                <div className={styles.contactRow}>
                  {person.phone && (
                    <a
                      className={styles.phone}
                      href={`tel:${person.phone.replace(/[^+\d]/g, "")}`}
                    >
                      <PhoneIcon badge />
                      {person.phone}
                    </a>
                  )}
                  <div className={styles.channels}>
                    {getSpecialistChannels(contacts, person.key).map(({ key, label, href, shared }) => (
                      <a key={key} href={href} aria-label={shared ? `${label} — контакт центра` : label}>
                        <SocialIcon name={key} />
                      </a>
                    ))}
                    {person.email && (
                      <a className={styles.email} href={`mailto:${person.email}`}>
                        <SocialIcon name="email" />
                        {person.email}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className={styles.location} aria-labelledby="location-title">
          <div className={styles.locationInfo}>
            <p className={styles.eyebrow}>Личная встреча</p>
            <h2 id="location-title">Как нас найти</h2>
            {contacts.address ? (
              <>
                <address>{contacts.address}</address>
                {contacts.address === centerAddress && (
                  <dl className={styles.offices}>
                    <div>
                      <dt>Офис 1</dt>
                      <dd>2-й подъезд, 1-й этаж, кабинет 7</dd>
                      <dd>Индивидуальная психотерапия у взрослых</dd>
                    </div>
                    <div>
                      <dt>Офис 2</dt>
                      <dd>7-й подъезд, 2-й этаж, кабинет 26А</dd>
                      <dd>Проведение тренингов и занятия с детским нейропсихологом</dd>
                    </div>
                  </dl>
                )}
                <p className={styles.note}>
                  Перед визитом договоритесь со специалистом о дате и времени
                  встречи.
                </p>
                <a
                  className={styles.route}
                  href={`https://yandex.ru/maps/?text=${encodeURIComponent(contacts.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Открыть в Яндекс Картах ↗
                </a>
              </>
            ) : (
              <p>Уточните адрес при записи к специалисту.</p>
            )}
          </div>
          {contacts.address === centerAddress ? (
            <iframe
              className={styles.mapWidget}
              src="https://yandex.ru/map-widget/v1/?mode=search&oid=1270025772&ol=biz&z=17"
              title="Центр «Феникс» на Яндекс Картах"
              loading="lazy"
              allowFullScreen
            />
          ) : contacts.address && (
            <YandexMap center={contacts.address} hintContent="Центр «Феникс»" />
          )}
        </section>
        <section className={styles.contactGuide} aria-labelledby="contact-guide-title">
          <h2 id="contact-guide-title">
            <span className={styles.guideIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 4h8a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H8l-4 3V6a2 2 0 0 1 2-2M9 16a2 2 0 0 0 2 2h5l4 3v-9a2 2 0 0 0-2-2" />
              </svg>
            </span>
            Как с нами связаться
          </h2>
          <p>На телефонные звонки отвечают непосредственно специалисты нашего центра. Во время консультаций телефон может быть недоступен.</p>
          <div className={styles.guideNote}>
            <h3>Если мы не ответили на ваш звонок</h3>
            <p>Вы можете позвонить позже или написать нам по электронной почте, во ВКонтакте, Telegram или MAX.</p>
            <p>Из-за большого количества спам-звонков на пропущенные вызовы мы не перезваниваем.</p>
          </div>
          <p>В сообщении кратко опишите, что вас беспокоит и с какой целью вы обращаетесь. Это поможет специалисту лучше понять ваш запрос.</p>
          <p><strong>Мы ответим вам, как только освободимся.</strong></p>
        </section>
        <details id="requisites" className={styles.requisites}>
          <summary>Информация о юридическом лице</summary>
          <dl>
            <div><dt>Наименование</dt><dd>ООО «Медицинский центр „Феникс“»</dd></div>
            <div><dt>Лицензия</dt><dd>№ ЛО-63-01-002460 от 20 февраля 2014 года, выдана Министерством здравоохранения Самарской области</dd></div>
            <div><dt>ОГРН</dt><dd>1126324001033</dd></div>
            <div><dt>ИНН / КПП</dt><dd>6324025856 / 638201001</dd></div>
            <div><dt>Расчётный счёт</dt><dd>40702810154400011964</dd></div>
            <div><dt>Банк</dt><dd>Поволжский банк ПАО Сбербанк, г. Самара</dd></div>
            <div><dt>БИК</dt><dd>043601607</dd></div>
            <div><dt>Корреспондентский счёт</dt><dd>30101810200000000607</dd></div>
            <div><dt>Юридический адрес</dt><dd>445046, Самарская область, Ставропольский район, село Ягодное, ул. Набережная, д. 57</dd></div>
          </dl>
        </details>
      </main>
    </>
  );
}
