"use client";
import { Download, Megaphone, Plus, Search, Snowflake, Factory, Truck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { isDestructiveAction, roleTones } from "@/lib/demo-ui";
import { createFor, cropName, finished, needs, needsTransport, sections } from "@/lib/guide";
import type { Entry, Item } from "@/lib/pilot";
import { ItemView } from "./item";
import {
  Empty,
  KindIcon,
  money,
  Rows,
  State,
  Title,
  ChoiceCard,
  useDates,
  useNames,
  useTasks,
} from "./parts";
import { useCopy, useWork } from "./provider";

const needIcon = { storage: Snowflake, factory: Factory, transport: Truck };
const needTone = { storage: "cyan", factory: "amber", transport: "indigo" };

function Bulletins() {
  const { data, role } = useWork();
  const shown = data.items.filter((i) => i.kind === "bulletin" && i.state === "open");
  if (role === "admin" || !shown.length) return null;
  return (
    <>
      {shown.map((b) => (
        <div className="bulletin" key={b.id}>
          <Megaphone size={20} aria-hidden="true" />
          <p>
            <b>{b.name}</b> {b.note}
          </p>
        </div>
      ))}
    </>
  );
}

export function Home() {
  const { data, base, me, role, actor } = useWork(),
    { g } = useCopy(),
    tasks = useTasks();
  const waiting = role === "admin" ? data.members.filter((m) => m.status === "pending") : [];
  const create = createFor[role];
  if (role === "driver") {
    const trip = data.items.find((i) => i.kind === "job" && i.driver === actor && !finished(i));
    return trip ? (
      <ItemView i={trip} />
    ) : (
      <>
        <Title>{me.name}</Title>
        <Bulletins />
        <Empty text={g("noTrip")} />
      </>
    );
  }
  return (
    <>
      <Title sub={role === "grower" ? me.name : undefined}>{role === "grower" ? g("needQ") : me.name}</Title>
      <Bulletins />
      {role === "grower" && (
        <div className="choices choices-3">
          {needs.map((n) => (
            <ChoiceCard
              key={n}
              href={`${base}/${n}`}
              icon={needIcon[n]}
              tone={needTone[n]}
              title={g("need_" + n)}
              text={g(`need_${n}_d`)}
            />
          ))}
        </div>
      )}
      <section>
        <h2>{g("tasks")}</h2>
        {!tasks.length && !waiting.length && <p className="quiet">{g("clear")}</p>}
        {waiting.length > 0 && (
          <ul className="lines">
            {waiting.map((m) => (
              <li key={m.id}>
                <Link href={`${base}/people`} className="line line-todo">
                  <KindIcon kind="lot" />
                  <span className="line-text">
                    <span className="line-todo-label">{g("task_member")}</span>
                    <b>{m.name}</b>
                    <span>{m.region}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {tasks.length > 0 && <Rows items={tasks} />}
      </section>
      {role === "carrier" && <Loads compact />}
      {create && (
        <Link className="btn" href={`${base}/do/${create}`}>
          <Plus size={20} aria-hidden="true" />
          {g("add_" + create)}
        </Link>
      )}
    </>
  );
}

function Loads({ compact = false }: { compact?: boolean }) {
  const { data } = useWork(),
    { g } = useCopy();
  const open = data.items.filter((i) => i.kind === "job" && i.state === "open").reverse();
  if (compact && !open.length) return null;
  return compact ? (
    <section>
      <h2>{g("loads_h")}</h2>
      <Rows items={open.slice(0, 3)} />
    </section>
  ) : (
    <>
      <Title>{g("loads_h")}</Title>
      {open.length ? <Rows items={open} /> : <Empty text={g("nothing")} />}
    </>
  );
}

/** A grower's need: pick the harvest, then see only what fits it. */
export function Need({ need }: { need: (typeof needs)[number] }) {
  const { data, base, actor, today } = useWork(),
    { g, l } = useCopy(),
    dates = useDates(),
    name = useNames(),
    chosen = useSearchParams().get("lot");
  const lots = data.items.filter((i) => i.kind === "lot" && i.owner === actor);
  const lot = lots.find((i) => i.id === chosen) ?? lots[0];
  const kind = { storage: "booking", factory: "appointment", transport: "job" }[need];
  const mine = data.items.filter((i) => i.kind === kind && i.owner === actor).reverse();
  const heading = (
    <Title back={base} sub={g(`need_${need}_d`)}>
      {g("need_" + need)}
    </Title>
  );
  if (!lot)
    return (
      <>
        {heading}
        <Empty text={g("noLot")}>
          <Link className="btn btn-main" href={`${base}/do/lot`}>
            <Plus size={20} aria-hidden="true" />
            {g("add_lot")}
          </Link>
        </Empty>
      </>
    );
  const offers = data.items.filter(
    (i) =>
      i.kind === (need === "storage" ? "room" : "window") &&
      i.state === "open" &&
      i.name.toLowerCase() === lot.name.toLowerCase() &&
      (need === "storage" || i.start.slice(0, 10) >= today),
  );
  const toMove = data.items.filter((i) => needsTransport(i, data.items, actor));
  return (
    <>
      {heading}
      {need !== "transport" && lots.length > 1 && (
        <section>
          <h2>{g("whichLot")}</h2>
          <div className="chips">
            {lots.map((i) => (
              <Link
                key={i.id}
                replace
                scroll={false}
                href={`${base}/${need}?lot=${i.id}`}
                aria-current={i.id === lot.id ? "true" : undefined}
                className="chip"
              >
                {cropName(i.name, l)} · {i.kg.toLocaleString(l)} kg
              </Link>
            ))}
          </div>
        </section>
      )}
      {need !== "transport" ? (
        <section>
          <h2>{g("offers_" + need)}</h2>
          {offers.length ? (
            <ul className="offers">
              {offers.map((o) => (
                <li className="offer" key={o.id}>
                  <div>
                    <h3>{name(o.owner)}</h3>
                    <p>{o.note}</p>
                    {o.start && <p>{dates(o)}</p>}
                  </div>
                  <p className="offer-figures">
                    {o.price > 0 && (
                      <span>
                        <b className="amount">{money(o.price, l)}</b> {g("perTonne_" + o.unit)}
                      </span>
                    )}
                    <span>
                      <b>{(o.available ?? o.kg).toLocaleString(l)} kg</b> {g("free")}
                    </span>
                  </p>
                  <Link
                    className="btn btn-main"
                    href={`${base}/do/${need === "storage" ? "book" : "reserve"}/${o.id}?lot=${lot.id}`}
                    aria-label={`${g("choose")} ${name(o.owner)}`}
                  >
                    {g("choose")}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty text={g("noOffer")} />
          )}
        </section>
      ) : (
        <>
          {toMove.length > 0 && (
            <section>
              <h2>{g("toMove")}</h2>
              <Rows items={toMove} />
            </section>
          )}
          <Link className="btn btn-main" href={`${base}/do/job`}>
            <Plus size={20} aria-hidden="true" />
            {g("add_job")}
          </Link>
        </>
      )}
      {mine.length > 0 && (
        <section>
          <h2>{g("mine_" + need)}</h2>
          <Rows items={mine} />
        </section>
      )}
    </>
  );
}

export function List({ section }: { section: string }) {
  const { data, base, actor, role } = useWork(),
    { g, t, l } = useCopy(),
    name = useNames(),
    tasks = useTasks(),
    [q, setQ] = useState("");
  if (section === "loads") return <Loads />;
  const { kinds, create, mine } = sections[section];
  const all = data.items
    .filter(
      (i) =>
        kinds.includes(i.kind) &&
        (role === "admin" || !mine || [i.owner, i.partner, i.driver].includes(actor)) &&
        (role === "admin" || !create || i.owner === actor),
    )
    .reverse();
  const found = all.filter((i) =>
    [i.id, i.note, cropName(i.name, l), i.name, name(i.owner), name(i.partner), t(i.state), t(i.kind)]
      .join(" ")
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  const todo = found.filter((i) => tasks.includes(i)),
    rest = found.filter((i) => !todo.includes(i)),
    now = rest.filter((i) => !finished(i)),
    past = rest.filter(finished);
  return (
    <>
      <Title>{g(role === "driver" ? "driver_h" : section + "_h")}</Title>
      {create && role !== "admin" && (
        <Link className="btn btn-main" href={`${base}/do/${create}`}>
          <Plus size={20} aria-hidden="true" />
          {g("add_" + create)}
        </Link>
      )}
      {all.length > 6 && (
        <label className="search">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      )}
      {!found.length && <Empty text={q ? t("empty") : g("nothing")} />}
      {todo.length > 0 && (
        <section>
          <h2>{g("tasks")}</h2>
          <Rows items={todo} />
        </section>
      )}
      {now.length > 0 && (
        <section>
          {(todo.length > 0 || past.length > 0) && <h2>{g("ongoing")}</h2>}
          <Rows items={now} />
        </section>
      )}
      {past.length > 0 && (
        <details open={!todo.length && !now.length}>
          <summary>
            {g("past")} ({past.length})
          </summary>
          <Rows items={past} />
        </details>
      )}
    </>
  );
}

export function People() {
  const { data, base } = useWork(),
    { g, t } = useCopy();
  const order = ["pending", "approved", "suspended", "rejected"];
  const members = data.members
    .filter((m) => m.role !== "admin")
    .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  return (
    <>
      <Title>{g("people_h")}</Title>
      <ul className="offers">
        {members.map((m) => {
          // Providers need reviewed documents before they can be approved.
          const provider = ["store", "factory", "carrier"].includes(m.role);
          const main = m.status === "approved" ? "" : provider && !m.tier ? "documents" : "approve";
          const others = [
            ...(m.status !== "approved" && main !== "documents" && !m.tier ? ["documents"] : []),
            ...(m.status === "approved" && m.tier === "documents" ? ["site"] : []),
            ...(m.status === "approved" ? ["suspend"] : []),
            ...(m.status === "pending" ? ["reject"] : []),
          ];
          return (
            <li className={`offer tone-${roleTones[m.role]}`} key={m.id}>
              <div>
                <h3>{m.name}</h3>
                <p>
                  {t(m.role)} · {m.region}
                  {m.tier && ` · ${t(m.tier)}`}
                </p>
                {m.reason && <p>{m.reason}</p>}
              </div>
              <State value={m.status} />
              <div className="offer-actions">
                {main && (
                  <Link
                    className="btn btn-main"
                    href={`${base}/do/${main}/${m.id}`}
                    aria-label={`${t(main)} ${m.name}`}
                  >
                    {t(main)}
                  </Link>
                )}
                {others.map((a) => (
                  <Link
                    className={`btn ${isDestructiveAction(a) ? "btn-danger" : ""}`}
                    key={a}
                    href={`${base}/do/${a}/${m.id}`}
                    aria-label={`${t(a)} ${m.name}`}
                  >
                    {t(a)}
                  </Link>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Platform() {
  const { data, base } = useWork(),
    { g, t } = useCopy();
  const posted = data.items.filter((i) => i.kind === "bulletin").reverse();
  return (
    <>
      <Title>{g("platform_h")}</Title>
      <section className="offer">
        <div>
          <h3>{g("commissionNow")}</h3>
          <p className="amount">{data.fees} %</p>
        </div>
        <Link className="btn" href={`${base}/do/fees`}>
          {t("fees")}
        </Link>
      </section>
      <section>
        <h2>{t("bulletin")}</h2>
        {posted.length ? <Rows items={posted} /> : <p className="quiet">{g("nothing")}</p>}
        <Link className="btn" href={`${base}/do/bulletin`}>
          <Plus size={20} aria-hidden="true" />
          {g("add_bulletin")}
        </Link>
      </section>
    </>
  );
}

export function History({ entries }: { entries: Entry[] }) {
  const { t, l } = useCopy(),
    name = useNames();
  if (!entries.length) return <p className="quiet">{t("empty")}</p>;
  return (
    <ol className="history">
      {[...entries].reverse().map((e) => (
        <li key={e.id}>
          <b>{t(e.action)}</b>
          {e.amount !== 0 && (
            <span>
              {" "}
              ·{" "}
              {["payment", "reverse"].includes(e.action)
                ? money(e.amount, l)
                : e.amount.toLocaleString(l) +
                  (["intake", "release", "receive"].includes(e.action)
                    ? " kg"
                    : e.action === "fees"
                      ? " %"
                      : e.action === "review"
                        ? " / 5"
                        : "")}
            </span>
          )}
          {e.note && <p>{e.note}</p>}
          <small>
            {name(e.actor)} ·{" "}
            {new Date(e.at).toLocaleString(l, {
              timeZone: "Africa/Tunis",
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </small>
        </li>
      ))}
    </ol>
  );
}

const isService = (i: Item) =>
  ["booking", "job", "appointment"].includes(i.kind) &&
  !["cancelled", "declined", "requested", "open"].includes(i.state);

function csv(items: Item[]) {
  const lines = [
    ["id", "kind", "state", "kg", "start", "end", "TND", "paid", "commission"],
    ...items.map((i) => [
      i.id,
      i.kind,
      i.state,
      i.kg,
      i.start,
      i.end,
      i.price / 1000,
      i.paid / 1000,
      i.fee / 1000,
    ]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
  a.download = "COOLOG.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

export function Reports() {
  const { data, base } = useWork(),
    { g, t, l } = useCopy();
  const services = data.items.filter(isService);
  const sum = (f: (i: Item) => number, kind?: string) =>
    services.filter((i) => !kind || i.kind === kind).reduce((n, i) => n + f(i), 0);
  const kg = (n: number) => n.toLocaleString(l) + " kg";
  const figures: [string, string][] = [
    [t("operations"), String(services.length)],
    [
      t("income"),
      money(
        sum((i) => i.price),
        l,
      ),
    ],
    [
      t("paid"),
      money(
        sum((i) => i.paid),
        l,
      ),
    ],
    [
      t("unpaid"),
      money(
        sum((i) => i.price - i.paid),
        l,
      ),
    ],
    [
      t("settings"),
      money(
        sum((i) => i.fee),
        l,
      ),
    ],
    [t("stock"), kg(sum((i) => i.stock, "booking"))],
    [t("receive"), kg(sum((i) => i.stock, "appointment"))],
    [t("lost"), kg(sum((i) => (i.state === "completed" ? i.kg - i.stock : 0), "appointment"))],
  ];
  return (
    <>
      <Title back={`${base}/more`}>{t("reports")}</Title>
      <dl className="figures">
        {figures.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {services.length > 0 && (
        <section>
          <h2>{g("operations")}</h2>
          <Rows items={services} />
        </section>
      )}
      <button type="button" className="btn" onClick={() => csv(data.items)}>
        <Download size={20} aria-hidden="true" />
        CSV
      </button>
    </>
  );
}

export function Journeys() {
  const { data, base } = useWork(),
    { g, t, l } = useCopy();
  const lots = data.items.filter((i) => i.kind === "lot");
  return (
    <>
      <Title back={`${base}/more`}>{t("journey")}</Title>
      {!lots.length && <Empty text={g("nothing")} />}
      {lots.map((lot) => {
        const legs = data.items
          .filter((i) => i.lot === lot.id && ["appointment", "job", "booking"].includes(i.kind))
          .sort((a, b) => a.start.localeCompare(b.start));
        return (
          <section key={lot.id}>
            <h2>
              {cropName(lot.name, l)} · {lot.kg.toLocaleString(l)} kg
            </h2>
            {legs.length ? <Rows items={legs} /> : <p className="quiet">{g("nothing")}</p>}
            {legs.some(isService) && (
              <p className="total">
                {t("income")}{" "}
                <b>
                  {money(
                    legs.filter(isService).reduce((n, i) => n + i.price, 0),
                    l,
                  )}
                </b>
              </p>
            )}
          </section>
        );
      })}
    </>
  );
}

export function Records() {
  const { data, base } = useWork(),
    { t } = useCopy();
  return (
    <>
      <Title back={`${base}/more`}>{t("records")}</Title>
      <History entries={data.events} />
    </>
  );
}
