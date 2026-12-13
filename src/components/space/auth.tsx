"use client";
import { Eye, EyeOff } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { uiLabel } from "@/lib/demo-ui";
import { Title } from "./parts";
import { useCopy, useSpace } from "./provider";

/** Sign in, sign up, password reset and the administrator's authenticator. */
export function AuthPage() {
  const { client: getClient, auth, setAuth, status, setStatus, reload } = useSpace(),
    { l, t, g } = useCopy(),
    ui = uiLabel(l);
  const [busy, setBusy] = useState(false),
    [qr, setQr] = useState(""),
    [secret, setSecret] = useState(""),
    [show, setShow] = useState(false);
  const factorId = useRef("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>,
      client = getClient();
    if (!client || busy) return;
    setBusy(true);
    setStatus("");
    try {
      if (auth === "setup") {
        const { data: factors, error } = await client.auth.mfa.listFactors();
        if (error) throw Error("setupError");
        if (factors.totp.length) return setAuth("mfa");
        const { data: factor, error: failure } = await client.auth.mfa.enroll({
          factorType: "totp",
          issuer: "COOLOG",
          friendlyName: "COOLOG " + crypto.randomUUID().slice(0, 8),
        });
        if (failure || !factor) throw Error("setupError");
        factorId.current = factor.id;
        const raw = factor.totp.qr_code;
        setQr(
          raw.startsWith("data:image/svg+xml;utf-8,")
            ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(raw.slice(raw.indexOf(",") + 1))
            : raw,
        );
        setSecret(factor.totp.secret);
        return setAuth("mfa");
      }
      if (auth === "forgot") {
        const { error } = await client.auth.resetPasswordForEmail(f.email, {
          redirectTo: location.origin + "/" + l + "/pilot",
        });
        if (error) throw Error("invalid");
        setStatus("verify");
        return setAuth("login");
      }
      if (auth === "change") {
        const { error } = await client.auth.updateUser({ password: f.password });
        if (error) throw Error("invalid");
        setAuth("login");
        return await reload();
      }
      if (auth === "mfa") {
        const { data } = await client.auth.mfa.listFactors();
        const id = factorId.current || data?.totp[0]?.id;
        if (!id || (await client.auth.mfa.challengeAndVerify({ factorId: id, code: f.code })).error)
          throw Error("badCode");
        setSecret("");
        setQr("");
        factorId.current = "";
      } else {
        const credentials = { email: f.email, password: f.password };
        const result =
          auth === "signup"
            ? await client.auth.signUp(credentials)
            : await client.auth.signInWithPassword(credentials);
        if (result.error) throw Error("invalid");
        if (!result.data.session) {
          setStatus("verify");
          return setAuth("login");
        }
      }
      await reload();
    } catch {
      setStatus(auth === "setup" ? "setupError" : auth === "mfa" ? "badCode" : "invalid");
    } finally {
      setBusy(false);
    }
  }

  if (status === "unconfigured")
    return (
      <>
        <Title>{t("pilot")}</Title>
        <p className="quiet">{t("unconfigured")}</p>
      </>
    );
  return (
    <>
      <Title>{t(auth)}</Title>
      {status && (
        <p
          className={status === "verify" ? "flash" : "error"}
          role={status === "verify" ? "status" : "alert"}
        >
          {t(status)}
        </p>
      )}
      <form className="form" onSubmit={submit}>
        {auth === "setup" ? (
          <p>{t("setupInfo")}</p>
        ) : auth === "mfa" ? (
          <>
            {qr && (
              <>
                <p>{t("scan")}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qr} alt="COOLOG QR" width={260} height={260} className="qr" />
                <details>
                  <summary>{t("manual")}</summary>
                  <code dir="ltr">{secret}</code>
                </details>
              </>
            )}
            <div className="field">
              <label htmlFor="code">{t("six")}</label>
              <input
                id="code"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
              />
            </div>
          </>
        ) : (
          <>
            {auth !== "change" && (
              <div className="field">
                <label htmlFor="email">{t("email")}</label>
                <input id="email" name="email" type="email" autoComplete="email" dir="ltr" required />
              </div>
            )}
            {auth !== "forgot" && (
              <div className="field">
                <label htmlFor="password">{t("password")}</label>
                <div className="with-button">
                  <input
                    id="password"
                    name="password"
                    type={show ? "text" : "password"}
                    autoComplete={auth === "login" ? "current-password" : "new-password"}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="btn"
                    aria-pressed={show}
                    aria-label={g("showPassword")}
                    onClick={() => setShow(!show)}
                  >
                    {show ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
        <button disabled={busy} className="btn btn-main">
          {busy ? ui("saving") : t(auth === "mfa" ? "verifyCode" : auth)}
        </button>
      </form>
      {["login", "signup", "forgot"].includes(auth) && (
        <p className="auth-links">
          <button type="button" onClick={() => setAuth(auth === "login" ? "signup" : "login")}>
            {t(auth === "login" ? "signup" : "login")}
          </button>
          {auth === "login" && (
            <button type="button" onClick={() => setAuth("forgot")}>
              {t("forgot")}
            </button>
          )}
        </p>
      )}
    </>
  );
}
