import { getLocale } from "next-intl/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { labels } from "@/lib/labels";
export default async function Home() {
  const l = await getLocale(),
    t = labels(l);
  return (
    <main className="co shell">
      <header>
        <strong className="brand">◈ COOLOG</strong>
        <LocaleSwitcher />
      </header>
      <section className="hero">
        <div>
          <small>CAP BON &nbsp; / &nbsp; TUNISIE</small>
          <h1>{t("title")}</h1>
          <p>{t("intro")}</p>
          <div className="row">
            <a className="primary" href={`/${l}/pilot`}>
              {t("pilot")} ↗
            </a>
            <a className="secondary" href={`/${l}/demo`}>
              {t("demo")}
            </a>
          </div>
        </div>
        <svg viewBox="0 0 440 440" aria-hidden="true">
          <defs>
            <pattern
              id="rows"
              width="21"
              height="21"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(37)"
            >
              <path d="M1 0V21" stroke="#a6c773" strokeWidth="9" />
            </pattern>
          </defs>
          <circle cx="220" cy="220" r="212" fill="#cbe5a6" />
          <circle cx="220" cy="220" r="212" fill="url(#rows)" />
          <path d="M35 320Q100 170 240 232T402 120" fill="none" stroke="#154a3b" strokeWidth="30" />
          <path
            d="M35 320Q100 170 240 232T402 120"
            fill="none"
            stroke="white"
            strokeWidth="3"
            strokeDasharray="10 8"
          />
          <g transform="translate(175 258) rotate(12)">
            <rect width="135" height="88" rx="8" fill="#fcf6db" />
            <path d="M137 15H177L203 50V88H137Z" fill="#ec7844" />
            <path d="M147 26H172L188 49H147Z" fill="#154a3b" />
            <circle cx="32" cy="89" r="19" fill="#12372d" />
            <circle cx="166" cy="89" r="19" fill="#12372d" />
            <text x="16" y="52" fill="#154a3b" fontWeight="900" fontSize="22" direction="ltr">
              COOLOG
            </text>
          </g>
          <g transform="translate(140 125)">
            <circle r="77" fill="#f2613f" />
            <path
              d="M-5 -38L-54 -51L-19 -64L-24 -91L3 -73L40 -90L27 -62L54 -43L12 -45L-7 -11Z"
              fill="#15533b"
            />
          </g>
        </svg>
      </section>
      <div className="grid3">
        {["store", "carrier", "factory"].map((k, i) => (
          <a href={`/${l}/demo?view=${k}`} key={k} className="tile">
            <small>0{i + 1} ↗</small>
            <h2>{t(k)}</h2>
          </a>
        ))}
      </div>
    </main>
  );
}
