import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity, Bell, BookOpenCheck, Building2, Calculator, ChevronRight, CircleHelp,
  ClipboardList, FileSearch, Gauge, Home, Languages, Lightbulb, Menu, Settings,
  Sparkles, X, Zap,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { t } from "@/lib/bijli-buddy";
import { useDemo } from "./store";

const authPaths = ["/login", "/signup", "/forgot-password"];

export function BrandLockup() {
  return (
    <div className="brand-lockup">
      <span className="brand-mark"><Zap size={21} fill="currentColor" strokeWidth={2.2} /></span>
      <span><span className="brand-name">Bijli Buddy</span><span className="brand-caption">Energy, understood</span></span>
    </div>
  );
}

export function PageHeading({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-heading-actions">{actions}</div>}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { data, setData } = useDemo();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAuth = authPaths.includes(path);

  useEffect(() => {
    document.documentElement.lang = data.language;
    document.documentElement.dir = data.language === "ur" ? "rtl" : "ltr";
  }, [data.language]);

  if (isAuth) return <div dir={data.language === "ur" ? "rtl" : "ltr"}>{children}</div>;

  const setMode = (mode: "household" | "business") => {
    setData((current) => ({ ...current, mode }));
    if (mode === "business" && path === "/") void navigate({ to: "/business" });
    if (mode === "household" && path === "/business") void navigate({ to: "/" });
  };

  const nav = (
    <>
      <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}><BrandLockup /></Link>
      <div className="nav-section-label">{t("overview", data.language)}</div>
      <Link to="/" className={`side-link ${path === "/" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><Home /><span>{t("dashboard", data.language)}</span></Link>
      <Link to="/business" className={`side-link ${path === "/business" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><Building2 /><span>{t("business", data.language)}</span></Link>
      <div className="nav-section-label">{t("manage", data.language)}</div>
      <Link to="/calculator" className={`side-link ${path === "/calculator" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><Calculator /><span>{t("calculator", data.language)}</span></Link>
      <Link to="/appliances" className={`side-link ${path === "/appliances" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><Gauge /><span>{t("appliances", data.language)}</span></Link>
      <Link to="/load-shedding" className={`side-link ${path === "/load-shedding" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><Activity /><span>{t("loadShedding", data.language)}</span></Link>
      <div className="nav-section-label">{t("insights", data.language)}</div>
      <Link to="/bill-reader" className={`side-link ${path === "/bill-reader" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><FileSearch /><span>{t("billReader", data.language)}</span></Link>
      <Link to="/assistant" className={`side-link ${path === "/assistant" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><Sparkles /><span>{t("assistant", data.language)}</span></Link>
      <Link to="/reports" className={`side-link ${path === "/reports" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><ClipboardList /><span>{t("reports", data.language)}</span></Link>
      <Link to="/notifications" className={`side-link ${path === "/notifications" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><Bell /><span>{t("notifications", data.language)}</span></Link>
      <Link to="/settings" className={`side-link ${path === "/settings" ? "active" : ""}`} onClick={() => setMenuOpen(false)}><Settings /><span>{t("settings", data.language)}</span></Link>
      <div className="sidebar-spacer" />
      <div className="help-card"><span className="help-card-icon"><Lightbulb size={15} /></span><div className="help-card-title">A little more clarity?</div><div className="help-card-copy">Ask Buddy to make sense of your electricity use.</div><Link to="/assistant" className="help-link" onClick={() => setMenuOpen(false)}>Ask the assistant <ChevronRight size={13} /></Link></div>
      <div className="sidebar-profile"><div className="profile-avatar">AS</div><div><div className="profile-name">Abdullah Sohail</div><div className="profile-subtitle">Demo account · Karachi</div></div></div>
    </>
  );

  return (
    <div className={data.language === "ur" ? "app-shell rtl-content" : "app-shell"}>
      <button className={`mobile-backdrop ${menuOpen ? "visible" : ""}`} aria-label="Close navigation" onClick={() => setMenuOpen(false)} />
      <aside className={`sidebar ${menuOpen ? "mobile-open" : ""}`}>
        <div className="mobile-drawer-close"><button className="icon-action" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X /></button></div>
        {nav}
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-action mobile-menu-button" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu /></button>
            <div className="topbar-location"><span className="location-dot" />{data.area}, {data.city}<span className="location-separator">·</span>{data.provider}</div>
          </div>
          <div className="topbar-actions">
            <div className="mode-switch" aria-label="Choose workspace mode">
              <button className={data.mode === "household" ? "selected" : ""} onClick={() => setMode("household")}><Home size={13} />{t("household", data.language)}</button>
              <button className={data.mode === "business" ? "selected" : ""} onClick={() => setMode("business")}><Building2 size={13} />{t("businessMode", data.language)}</button>
            </div>
            <button className="icon-action language-toggle" aria-label="Switch language" title={data.language === "en" ? "اردو" : "English"} onClick={() => setData((current) => ({ ...current, language: current.language === "en" ? "ur" : "en" }))}><Languages /></button>
            <Link to="/notifications" className="icon-action" aria-label="Notifications"><Bell /><span className="notification-dot" /></Link>
            <Link to="/login" className="profile-avatar top-avatar" aria-label="Open profile">AS</Link>
          </div>
        </header>
        <main className="content-wrap" dir={data.language === "ur" ? "rtl" : "ltr"}>{children}</main>
      </div>
    </div>
  );
}