"use client";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  Factory,
  FileText,
  Megaphone,
  Navigation,
  Package,
  Scale,
  ShieldCheck,
  Snowflake,
  Sprout,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { formatFriendlyDate, kindTones, stateTone } from "@/lib/demo-ui";
import { cropName, task } from "@/lib/guide";
import { roles, type Item } from "@/lib/pilot";
import { useCopy, useSpace, useWork } from "./provider";

export const roleIcons: Record<string, LucideIcon> = {
  grower: Sprout,
  store: Snowflake,
  factory: Factory,
  transport: Truck,
  carrier: Truck,
  driver: Navigation,
  admin: ShieldCheck,
};
const kindIcons: Record<string, LucideIcon> = {
  lot: Sprout,
  room: Snowflake,
  booking: Snowflake,
  window: Factory,
  appointment: Factory,
  vehicle: Truck,
  job: Truck,
  quote: FileText,
  extension: Clock,
  case: Scale,
  bulletin: Megaphone,
};
export const money = (v: number, l: string) =>
  new Intl.NumberFormat(l, { minimumFractionDigits: 3, maximumFractionDigits: 3 }).format(v / 1000) +
  (l === "ar" ? " د.ت" : l === "fr" ? " DT" : " TND");

let opened = false;
/** Page heading. Takes focus after a page change so screen readers announce the new page. */
export function Title({ children, back, sub }: { children: ReactNode; back?: string; sub?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null),
    { g } = useCopy(),
    { flash } = useSpace();
  useEffect(() => {
    if (opened) ref.current?.focus({ preventScroll: true });
    opened = true;
  }, []);
  return (
    <div className="title">
      {back && (
        <Link href={back} className="back">
          <ArrowLeft size={18} aria-hidden="true" className="flip" />
          {g("back")}
        </Link>
      )}
      <h1 ref={ref} tabIndex={-1}>
        {children}
      </h1>
      {sub && <p className="sub">{sub}</p>}
      <div role="status">
        {flash && (
          <p className="flash">
            <CheckCircle2 size={20} aria-hidden="true" />
            {flash}
          </p>
        )}
      </div>
    </div>
  );
}

export function ChoiceCard({
  href,
  icon: Icon,
  tone,
  title,
  text,
}: {
  href: string;
  icon: LucideIcon;
  tone: string;
  title: string;
  text: string;
}) {
  return (
    <Link href={href} className={`choice tone-${tone}`}>
      <span className="choice-icon">
        <Icon size={28} aria-hidden="true" />
      </span>
      <span className="choice-text">
        <b>{title}</b>
        <span>{text}</span>
      </span>
      <ChevronRight size={22} aria-hidden="true" className="flip choice-go" />
    </Link>
  );
}

export function State({ value }: { value: string }) {
  const { t } = useCopy();
  return <span className={`state state-${stateTone(value)}`}>{t(value)}</span>;
}
export function KindIcon({ kind }: { kind: string }) {
  const Icon = kindIcons[kind] ?? Package;
  return (
    <span className={`kind tone-${kindTones[kind] ?? "slate"}`}>
      <Icon size={20} aria-hidden="true" />
    </span>
  );
}
export function Empty({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <p>{text}</p>
      {children}
    </div>
  );
}

export function useNames() {
  const { data } = useWork(),
    { t } = useCopy();
  return (id?: string) =>
    data.members.find((m) => m.id === id)?.name ?? (roles.some((r) => r === id) ? t(id!) : "");
}
export function useTitle() {
  const { l } = useCopy();
  return (i: Item) =>
    (["vehicle", "quote", "bulletin"].includes(i.kind) ? i.name : cropName(i.name, l)) +
    (i.kg && !["room", "window", "vehicle", "quote"].includes(i.kind)
      ? ` · ${i.kg.toLocaleString(l)} kg`
      : "");
}
export function useDates() {
  const { l } = useCopy();
  return (i: Item) =>
    i.start && i.kind === "window"
      ? `${formatFriendlyDate(i.start, l)} – ${i.end.slice(11)}`
      : i.start.includes("T")
        ? formatFriendlyDate(i.start, l)
        : i.start
          ? `${formatFriendlyDate(i.start, l)} – ${formatFriendlyDate(i.end, l)}`
          : "";
}

/** One line per item. What to do about it comes first when there is something to do. */
export function Row({ i }: { i: Item }) {
  const { base, data, actor, role, today } = useWork(),
    { g, t, l } = useCopy(),
    title = useTitle(),
    dates = useDates(),
    name = useNames();
  const todo = task(i, data, actor, role, today);
  const other = i.owner === actor ? i.partner : i.owner;
  const detail = [
    role === "admin" || ["job", "quote", "extension", "case"].includes(i.kind) ? t(i.kind) : "",
    other && other !== actor ? name(other) : "",
    i.kind === "quote" ? money(i.price, l) : dates(i) || i.note,
  ].filter(Boolean);
  return (
    <li>
      <Link href={`${base}/item/${i.id}`} className={todo ? "line line-todo" : "line"}>
        <KindIcon kind={i.kind} />
        <span className="line-text">
          {todo && (
            <span className="line-todo-label">
              {g(todo === "next" && i.state === "delivered" ? "task_received" : "task_" + todo)}
            </span>
          )}
          <b>{title(i)}</b>
          <span>{detail.join(" · ")}</span>
        </span>
        {!todo && <State value={i.state} />}
        <ChevronRight size={20} aria-hidden="true" className="flip" />
      </Link>
    </li>
  );
}
export function Rows({ items }: { items: Item[] }) {
  return (
    <ul className="lines">
      {items.map((i) => (
        <Row i={i} key={i.id} />
      ))}
    </ul>
  );
}
export function useTasks() {
  const { data, actor, role, today } = useWork();
  return data.items.filter((i) => task(i, data, actor, role, today)).reverse();
}
