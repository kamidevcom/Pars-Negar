"use client";

import { useState } from "react";
import { AtSign, BookOpen, CalendarCheck2, CalendarDays, MapPin, Phone } from "lucide-react";
import { SalonLogo } from "./salon-logos";
import { bookingDemo, brandPalettes, catalogDemo } from "./salon-content";
import styles from "./salon.module.css";

type View = "catalog" | "booking";

export function SalonStudio({ salonName, onSalonNameChange }: { salonName: string; onSalonNameChange: (value: string) => void }) {
  const [paletteId, setPaletteId] = useState(brandPalettes[0].id);
  const [view, setView] = useState<View>("catalog");
  const [tab, setTab] = useState(catalogDemo[0].id);
  const [service, setService] = useState(catalogDemo[0].items[0].title);
  const [dayId, setDayId] = useState(bookingDemo.days[0].id);
  const [slot, setSlot] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const palette = brandPalettes.find((item) => item.id === paletteId) ?? brandPalettes[0];
  const day = bookingDemo.days.find((item) => item.id === dayId) ?? bookingDemo.days[0];
  const booked = bookingDemo.booked[dayId] ?? [];
  const name = salonName.trim() || "سالن شما";
  const theme = { "--brand": palette.main, "--brand-soft": palette.soft, "--brand-ink": palette.ink, "--brand-accent": palette.accent } as React.CSSProperties;

  function openBooking(title?: string) {
    if (title) setService(title);
    setConfirmed(false);
    setView("booking");
  }

  function pickDay(id: string) {
    setDayId(id);
    if ((bookingDemo.booked[id] ?? []).includes(slot)) setSlot("");
  }

  const catalog = (variant: "phone" | "panel") => (
    <>
      <div className={styles.phoneTabs} role="tablist" aria-label="دسته‌های خدمات نمونه">
        {catalogDemo.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={item.id === tab} className={item.id === tab ? styles.phoneTabOn : ""} onClick={() => setTab(item.id)}>{item.label}</button>
        ))}
      </div>
      <ul key={tab} className={variant === "panel" ? `${styles.phoneList} ${styles.panelList}` : styles.phoneList}>
        {(catalogDemo.find((item) => item.id === tab) ?? catalogDemo[0]).items.map((item, index) => (
          <li key={item.title}>
            <span className={styles.phoneThumb} data-variant={index} />
            <div><strong>{item.title}</strong><small>{item.meta} · نمونه‌کارها</small></div>
            <button type="button" className={styles.phoneMini} onClick={() => openBooking(item.title)}>رزرو</button>
          </li>
        ))}
      </ul>
    </>
  );

  return (
    <div className={styles.studio} style={theme}>
      <div className={styles.studioControls}>
        <div className={styles.studioField}>
          <input id="studio-name" className={styles.studioInput} placeholder="اسم سالن‌تان را بنویسید" aria-label="اسم سالن" maxLength={40} value={salonName} onChange={(event) => onSalonNameChange(event.target.value)} />
        </div>
        <div className={styles.studioField}>
          <div className={styles.swatches} role="group" aria-label="حال‌وهوای برند">
            {brandPalettes.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === paletteId} className={`${styles.swatch} ${item.id === paletteId ? styles.swatchOn : ""}`} onClick={() => setPaletteId(item.id)}>
                <i style={{ background: `linear-gradient(135deg, ${item.main} 50%, ${item.accent} 50%)` }} />
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className={`${styles.studioField} ${styles.viewGroup}`}>
          <span className={styles.studioLabel}>مشتری روی گوشی چه می‌بیند؟</span>
          <div className={styles.viewSwitch} role="group" aria-label="نمای گوشی">
            <button type="button" aria-pressed={view === "catalog"} className={view === "catalog" ? styles.viewOn : ""} onClick={() => setView("catalog")}><BookOpen size={16} aria-hidden="true" /> کاتالوگ</button>
            <button type="button" aria-pressed={view === "booking"} className={view === "booking" ? styles.viewOn : ""} onClick={() => openBooking()}><CalendarDays size={16} aria-hidden="true" /> نوبت‌دهی</button>
          </div>
        </div>
      </div>

      <div className={styles.studioPreview} aria-label={`پیش‌نمایش برند ${name}`}>
        <div className={styles.catalogPanel}>
          <div className={styles.panelHead}>
            <span className={styles.logoMark}><SalonLogo id={palette.id} /></span>
            <div><strong>{name}</strong><small>کاتالوگ خدمات · {palette.tagline}</small></div>
          </div>
          {catalog("panel")}
          <p className={styles.panelHint}>روی «رزرو» بزنید تا همان خدمت در نوبت‌دهی گوشی انتخاب شود.</p>
        </div>

        <div className={styles.phone}>
          <div className={styles.phoneCover}>
            <span className={styles.logoMark}><SalonLogo id={palette.id} /></span>
            <strong>{name}</strong>
            <small>{palette.tagline}</small>
          </div>

          <div className={`${styles.phoneScreen} ${styles.phoneCatalog} ${view === "catalog" ? styles.screenOn : ""}`}>
            {catalog("phone")}
            <button type="button" className={styles.phoneCta} onClick={() => openBooking()}>درخواست نوبت</button>
          </div>

          <div key={`${view}-${confirmed}`} className={`${styles.phoneScreen} ${styles.phoneBooking} ${view === "booking" ? styles.screenOn : ""}`}>
            {confirmed ? (
              <div className={styles.bookDone} role="status">
                <CalendarCheck2 size={40} aria-hidden="true" />
                <strong>نوبت شما ثبت شد</strong>
                <span>{service}</span>
                <span>{day.label} {day.date}، ساعت {slot}</span>
                <button type="button" className={styles.phoneCta} onClick={() => { setConfirmed(false); setSlot(""); setView("catalog"); }}>نوبت تازه</button>
              </div>
            ) : (
              <div className={styles.booking}>
                <span className={styles.bookLabel}>خدمت</span>
                <div className={styles.bookServices}>
                  {catalogDemo.flatMap((group) => group.items).map((item) => (
                    <button key={item.title} type="button" aria-pressed={item.title === service} className={item.title === service ? styles.bookOn : ""} onClick={() => setService(item.title)}>{item.title}</button>
                  ))}
                </div>
                <span className={styles.bookLabel}>روز</span>
                <div className={styles.bookDays}>
                  {bookingDemo.days.map((item) => (
                    <button key={item.id} type="button" aria-pressed={item.id === dayId} className={item.id === dayId ? styles.bookOn : ""} onClick={() => pickDay(item.id)}>
                      <small>{item.label}</small><strong>{item.date}</strong>
                    </button>
                  ))}
                </div>
                <span className={styles.bookLabel}>ساعت</span>
                <div className={styles.bookSlots}>
                  {bookingDemo.slots.map((item) => {
                    const taken = booked.includes(item);
                    return (
                      <button key={item} type="button" disabled={taken} aria-pressed={item === slot} className={item === slot ? styles.bookOn : ""} onClick={() => setSlot(item)} aria-label={taken ? `${item} پر است` : item}>
                        {item}
                      </button>
                    );
                  })}
                </div>
                <button type="button" className={styles.phoneCta} disabled={!slot} onClick={() => setConfirmed(true)}>{slot ? `ثبت نوبت ${day.label} ساعت ${slot}` : "یک ساعت خالی انتخاب کنید"}</button>
              </div>
            )}
          </div>
        </div>

        <div className={styles.brandSide}>
          <div className={styles.bizCard}>
            <span className={styles.logoMark}><SalonLogo id={palette.id} /></span>
            <div>
              <strong>{name}</strong>
              <small><Phone size={10} aria-hidden="true" /> <bdi dir="ltr">۰۹۱۲ ۰۰۰ ۰۰۰۰</bdi></small>
              <small><AtSign size={10} aria-hidden="true" /> صفحهٔ اینستاگرام</small>
              <small><MapPin size={10} aria-hidden="true" /> نشانی سالن</small>
            </div>
          </div>
          <div className={styles.feed} aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((index) => <i key={index}>{index === 0 || index === 4 ? <SalonLogo id={palette.id} /> : null}</i>)}
          </div>
        </div>
      </div>
    </div>
  );
}
