"use client";
import { ArrowRight, Printer, Truck } from "lucide-react";
import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { isDestructiveAction } from "@/lib/demo-ui";
import { fields } from "@/lib/forms";
import { homeOf, mainAction, needsPage, needsTransport, steps, usable, whoseTurn } from "@/lib/guide";
import { stages, type Item } from "@/lib/pilot";
import { History } from "./pages";
import { Empty, KindIcon, money, Rows, State, Title, useDates, useNames, useTitle } from "./parts";
import { useCopy, useWork } from "./provider";

/** The proof note is only asked for at delivery; every other step is a single tap. */
const fieldsFor = (a: string, i: Item) =>
  a === "next" ? (i.state === "destination" ? ["note"] : []) : (fields[a] ?? []);

export function ItemView({ i }: { i: Item }) {
  const space = useWork(),
    { data, base, actor, role, today, mode, busy } = space,
    { g, t, l } = useCopy(),
    router = useRouter(),
    title = useTitle(),
    dates = useDates(),
    name = useNames(),
    [error, setError] = useState("");
  const main = mainAction(i, data, actor, role, today);
  const others = usable(i, data, actor, role, today).filter((a) => a !== main);
  const label = (a: string) => (a === "next" ? g("go_" + stages[stages.indexOf(i.state) + 1]) : t(a));
  const here = `${base}/item/${i.id}`;

  async function tap(action: string) {
    setError("");
    const done = await space.send(action, i.id);
    if (!done.ok) return setError(done.error);
    // Accepting a quote continues on the trip it belongs to.
    const next = action === "accept" ? `${base}/item/${i.resource}` : role === "driver" ? base : here;
    space.notify(g("savedOk"), next);
    if (next !== here) router.replace(next);
  }
  const button = (a: string, strong: boolean) => {
    const className = `btn ${strong ? "btn-main" : ""} ${isDestructiveAction(a) ? "btn-danger" : ""}`;
    if (a === "arrange")
      return (
        <Link key={a} className={className} href={`${base}/do/job?destination=${i.id}`}>
          <Truck size={20} aria-hidden="true" />
          {g("arrange")}
        </Link>
      );
    return needsPage(a, fieldsFor(a, i)) ? (
      <Link key={a} className={className} href={`${base}/do/${a}/${i.id}`}>
        {label(a)}
      </Link>
    ) : (
      <button key={a} type="button" className={className} disabled={busy} onClick={() => tap(a)}>
        {label(a)}
      </button>
    );
  };

  const progress = steps[i.kind],
    at = progress?.indexOf(i.state) ?? -1;
  const turn = whoseTurn(i),
    waiting = turn && turn !== actor && turn !== role ? turn : "";
  const other = i.owner === actor ? i.partner : i.owner;
  const lot = data.items.find((x) => x.id === i.lot),
    destination = data.items.find((x) => x.id === i.destination);
  const quotes = data.items.filter((x) => x.kind === "quote" && x.resource === i.id && x.state === "offered");
  const trips = data.items.filter((x) => x.kind === "job" && x.destination === i.id);
  const back = homeOf(i, role);
  const service = ["booking", "appointment", "job"].includes(i.kind);
  const facts: [string, React.ReactNode][] = [
    [g("from"), other && other !== actor ? name(other) : ""],
    [t("driver"), i.driver && i.driver !== actor ? name(i.driver) : ""],
    [g("when"), dates(i)],
    [
      i.unit || i.kind === "quote" ? g("price") : t("income"),
      i.price > 0 && (
        <>
          <b className="amount">{money(i.price, l)}</b> {i.unit && g("perTonne_" + i.unit)}
          {service && i.paid < i.price && i.state !== "requested" && (
            <small>
              {money(i.price - i.paid, l)} {g("left")}
            </small>
          )}
        </>
      ),
    ],
    [t("settings"), i.fee > 0 && i.owner !== actor ? money(i.fee, l) : ""],
    [
      g("free"),
      i.available !== undefined ? `${i.available.toLocaleString(l)} / ${i.kg.toLocaleString(l)} kg` : "",
    ],
    [g("maxKg"), i.kind === "vehicle" ? i.kg.toLocaleString(l) + " kg" : ""],
    [t("vehicles"), i.kind === "window" ? i.stock : ""],
    [t("stock"), i.kind === "booking" && i.stock > 0 ? i.stock.toLocaleString(l) + " kg" : ""],
    [
      t("receive"),
      i.kind === "appointment" && i.state === "completed" ? i.stock.toLocaleString(l) + " kg" : "",
    ],
    [i.kind === "job" ? g("routeL") : g("where"), i.note],
  ];

  return (
    <article className="item">
      <Title
        back={role === "driver" ? undefined : back === "home" ? base : `${base}/${back}`}
        sub={
          <>
            {t(i.kind)} <State value={i.state} />
          </>
        }
      >
        {title(i)}
      </Title>

      {at >= 0 && (
        <div className="progress">
          <div className="progress-bar" aria-hidden="true">
            {progress.map((s, n) => (
              <span key={s} data-done={n <= at} />
            ))}
          </div>
          <p>
            {g("step")} {(at + 1).toLocaleString(l)} / {progress.length.toLocaleString(l)} ·{" "}
            <b>{t(i.state)}</b>
          </p>
        </div>
      )}

      {error && (
        <p className="error" role="alert">
          {t(error)}
        </p>
      )}
      {main && (
        <div className="main-action">
          {button(main, true)}
          {main === "confirm" && button("decline", false)}
          {main === "allow" && button("deny", false)}
        </div>
      )}
      {waiting && !main && (
        <div className="waiting">
          <p>
            {g("waiting")} <b>{name(waiting)}</b>
          </p>
          {mode === "demo" && (
            <Link
              className="btn"
              href={`/demo/${waiting}/item/${i.id}`}
              aria-label={`${g("continueAs")} ${t(waiting)}`}
            >
              {g("continueAs")} {t(waiting)}
              <ArrowRight size={18} aria-hidden="true" className="flip" />
            </Link>
          )}
        </div>
      )}

      {quotes.length > 0 && (
        <section>
          <h2>{g("quotes")}</h2>
          <Rows items={quotes} />
        </section>
      )}

      <dl className="facts">
        {facts
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        {lot && (
          <div>
            <dt>{g("harvestOf")}</dt>
            <dd>
              {lot.owner === actor ? <Link href={`${base}/item/${lot.id}`}>{title(lot)}</Link> : title(lot)}
            </dd>
          </div>
        )}
        {destination && (
          <div>
            <dt>{g("destinationOf")}</dt>
            <dd>
              <Link href={`${base}/item/${destination.id}`}>
                {t(destination.kind)} · {dates(destination)}
              </Link>
            </dd>
          </div>
        )}
      </dl>

      {trips.length > 0 && (
        <section>
          <h2>{t("carrier")}</h2>
          <Rows items={trips} />
        </section>
      )}
      {i.kind === "booking" && needsTransport(i, data.items, actor) && !main && button("arrange", true)}
      {i.kind === "lot" && role === "grower" && (
        <div className="main-action">
          {(["storage", "factory"] as const).map((n) => (
            <Link key={n} className="btn" href={`${base}/${n}?lot=${i.id}`}>
              <KindIcon kind={n === "storage" ? "room" : "window"} />
              {g("need_" + n)}
            </Link>
          ))}
        </div>
      )}

      {others.filter((a) => !(main === "confirm" && a === "decline") && !(main === "allow" && a === "deny"))
        .length > 0 && (
        <details>
          <summary>{g("otherActions")}</summary>
          <div className="other-actions">
            {others
              .filter((a) => !(main === "confirm" && a === "decline") && !(main === "allow" && a === "deny"))
              .sort((a, b) => Number(isDestructiveAction(a)) - Number(isDestructiveAction(b)))
              .map((a) => button(a, false))}
          </div>
        </details>
      )}
      <details>
        <summary>{g("history")}</summary>
        <History entries={data.events.filter((e) => e.ref === i.id)} />
        <p className="print-line">
          <small>#{i.id.slice(0, 7)}</small>
          <button type="button" className="btn" onClick={() => window.print()}>
            <Printer size={18} aria-hidden="true" />
            {t("print")}
          </button>
        </p>
      </details>
    </article>
  );
}

export function ItemPage({ id }: { id: string }) {
  const { data, base } = useWork(),
    { g } = useCopy();
  const i = data.items.find((x) => x.id === id);
  return i ? <ItemView i={i} /> : <Gone base={base} text={g("gone")} />;
}
export function Gone({ base, text }: { base: string; text: string }) {
  const { g } = useCopy();
  return (
    <>
      <Title>{text}</Title>
      <Empty text="">
        <Link className="btn btn-main" href={base}>
          {g("home")}
        </Link>
      </Empty>
    </>
  );
}
