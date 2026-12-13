"use client";
import {
  Boxes,
  CalendarClock,
  CircleEllipsis,
  ClipboardList,
  Factory,
  House,
  LogOut,
  PackageSearch,
  RefreshCw,
  Route,
  Settings,
  Snowflake,
  Sprout,
  Truck,
  Users,
  ChartNoAxesColumn,
  History as HistoryIcon,
  type LucideIcon,
} from "lucide-react";
import { Suspense, useEffect, type ReactNode } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { homeOf, menu, needs, sections } from "@/lib/guide";
import { Logo } from "../logo";
import { LocaleSwitcher } from "../locale-switcher";
import { AuthPage } from "./auth";
import { FormPage } from "./form";
import { Gone, ItemPage } from "./item";
import { Home, Journeys, List, Need, People, Platform, Records, Reports } from "./pages";
import { ChoiceCard, roleIcons, Title } from "./parts";
import { SpaceProvider, useCopy, useSpace, useWork, type Mode } from "./provider";

const icons: Record<string, LucideIcon> = {
  home: House,
  more: CircleEllipsis,
  harvest: Sprout,
  activity: ClipboardList,
  rooms: Snowflake,
  stock: Boxes,
  windows: CalendarClock,
  deliveries: Factory,
  loads: PackageSearch,
  trips: Route,
  fleet: Truck,
  people: Users,
  operations: ClipboardList,
  platform: Settings,
};

function Menu() {
  const { data, base, path, role } = useWork(),
    { g } = useCopy();
  const item = path[0] === "item" ? data.items.find((i) => i.id === path[1]) : undefined;
  const here = item ? homeOf(item, role) : (path[0] ?? "home");
  const current = menu[role].includes(here)
    ? here
    : ["reports", "records", "journeys"].includes(here)
      ? "more"
      : "home";
  return (
    <nav className="menu" aria-label={g("menu")}>
      {menu[role].map((k) => {
        const Icon = icons[k];
        return (
          <Link
            key={k}
            href={k === "home" ? base : `${base}/${k}`}
            aria-current={k === current ? "page" : undefined}
          >
            <Icon size={22} aria-hidden="true" />
            {g(k)}
          </Link>
        );
      })}
    </nav>
  );
}

function DemoBar() {
  const { me } = useSpace(),
    { g, t } = useCopy();
  return (
    <div className="demo-line">
      <p>
        {g("demoLine")}
        {me && <b>{t(me.role)}</b>}
      </p>
      {me && <Link href="/demo">{g("change")}</Link>}
    </div>
  );
}

/** Frame around every page: brand, language, and the menu once a profile is open. */
function Frame({ children }: { children: ReactNode }) {
  const { mode, me, data } = useSpace();
  const open = Boolean(data && me?.status === "approved" && (mode !== "admin" || me.role === "admin"));
  return (
    <div className={open ? "co space with-menu" : "co space"}>
      <header className="bar">
        <Link href="/">
          <Logo />
        </Link>
        <LocaleSwitcher />
      </header>
      {mode === "demo" && <DemoBar />}
      <div className="space-body">
        {open && <Menu />}
        <main>{children}</main>
      </div>
    </div>
  );
}

export function Space({ mode, children }: { mode: Mode; children: ReactNode }) {
  return (
    <SpaceProvider mode={mode}>
      <Frame>{children}</Frame>
    </SpaceProvider>
  );
}

function More() {
  const { base, role, mode, me, reload, reset, busy, client } = useWork(),
    { t, g } = useCopy(),
    router = useRouter();
  return (
    <>
      <Title sub={me.name}>{g("more")}</Title>
      <div className="choices">
        <ChoiceCard
          href={`${base}/reports`}
          icon={ChartNoAxesColumn}
          tone="cyan"
          title={t("reports")}
          text={g("reports_d")}
        />
        {["grower", "admin"].includes(role) && (
          <ChoiceCard
            href={`${base}/journeys`}
            icon={Route}
            tone="emerald"
            title={t("journey")}
            text={g("journeys_d")}
          />
        )}
        <ChoiceCard
          href={`${base}/records`}
          icon={HistoryIcon}
          tone="slate"
          title={t("records")}
          text={g("records_d")}
        />
      </div>
      {mode === "demo" && (
        <div className="main-action">
          <button
            type="button"
            className="btn"
            onClick={() => {
              reset();
              router.push(base);
            }}
          >
            <RefreshCw size={20} aria-hidden="true" />
            {g("restart")}
          </button>
        </div>
      )}
      {mode !== "demo" && (
        <div className="main-action">
          <button type="button" className="btn" disabled={busy} onClick={() => reload()}>
            <RefreshCw size={20} aria-hidden="true" />
            {t("refresh")}
          </button>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              await client()?.auth.signOut();
              location.reload();
            }}
          >
            <LogOut size={20} aria-hidden="true" />
            {t("logout")}
          </button>
        </div>
      )}
    </>
  );
}

function Page() {
  const { path, base, role } = useWork(),
    { g } = useCopy();
  const [page, a, b] = path;
  if (!page) return <Home />;
  if (page === "item" && a) return <ItemPage id={a} />;
  if (page === "do" && a) return <FormPage action={a} id={b} />;
  if (role === "grower" && needs.some((n) => n === page))
    return <Need need={page as (typeof needs)[number]} />;
  if (page === "more") return <More />;
  if (page === "reports") return <Reports />;
  if (page === "records") return <Records />;
  if (page === "journeys" && ["grower", "admin"].includes(role)) return <Journeys />;
  if (menu[role].includes(page)) {
    if (page === "people") return <People />;
    if (page === "platform") return <Platform />;
    if (sections[page]) return <List section={page} />;
  }
  return <Gone base={base} text={g("gone")} />;
}

/** Decides between sign-in, application and the working pages. */
export function Screen() {
  const { data, me, mode, status, base, auth } = useSpace(),
    { t, g } = useCopy();
  if (mode === "demo" && !data && base === "/demo/") return <Gone base="/demo" text={g("gone")} />;
  if (!data) return mode === "demo" ? <Waiting /> : <AuthPage key={auth === "change" ? "change" : "auth"} />;
  if (status === "offline" && !me)
    return (
      <p className="error" role="alert">
        {t(status)}
      </p>
    );
  if (mode === "admin" && me?.role !== "admin") return <Title>{t("forbidden")}</Title>;
  if (!me) return <FormPage action="apply" />;
  if (me.status !== "approved")
    return (
      <>
        <Title sub={me.reason}>{t(me.status)}</Title>
        {me.status === "rejected" && <FormPage action="apply" />}
      </>
    );
  return (
    <Suspense fallback={<Waiting />}>
      <div className="enter">
        <Page />
      </div>
    </Suspense>
  );
}
function Waiting() {
  return (
    <div className="skeleton" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}

const profiles = [
  ["grower", "/demo/grower", "emerald"],
  ["store", "/demo/store", "cyan"],
  ["factory", "/demo/factory", "amber"],
  ["transport", "/demo/transport", "indigo"],
] as const;
/** First question. Also shown on the public page. */
export function Profiles() {
  const { g } = useCopy();
  return (
    <div className="choices choices-2">
      {profiles.map(([k, href, tone]) => (
        <ChoiceCard
          key={k}
          href={href}
          icon={roleIcons[k]}
          tone={tone}
          title={g("who_" + k)}
          text={g(`who_${k}_d`)}
        />
      ))}
    </div>
  );
}
export function WhoPage() {
  const { g } = useCopy(),
    router = useRouter();
  // Links shared before profiles had their own pages: /demo?view=store
  useEffect(() => {
    const view = new URLSearchParams(location.search).get("view");
    if (view && view in menu) router.replace("/demo/" + view);
  }, [router]);
  return (
    <div className="enter ask">
      <Title sub={g("whoHint")}>{g("who")}</Title>
      <Profiles />
      <p className="team">
        <Link href="/demo/admin">{g("team")}</Link>
      </p>
    </div>
  );
}
export function TransportPage() {
  const { g } = useCopy();
  return (
    <div className="enter ask">
      <Title back="/demo">{g("transportQ")}</Title>
      <div className="choices choices-2">
        {(["carrier", "driver"] as const).map((k) => (
          <ChoiceCard
            key={k}
            href={"/demo/" + k}
            icon={roleIcons[k]}
            tone={k === "carrier" ? "indigo" : "violet"}
            title={g("who_" + k)}
            text={g(`who_${k}_d`)}
          />
        ))}
      </div>
    </div>
  );
}
