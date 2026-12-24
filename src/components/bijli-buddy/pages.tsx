import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity, AirVent, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Calculator,
  BellRing, Building2, CalendarDays, Check, ChevronDown, CircleDollarSign,
  Clock3, CloudUpload, Computer, Download, Droplets, Fan, FileCheck2, FileText,
  Flame, Home, Info, Languages, Lightbulb, LockKeyhole, MessageCircle,
  Pencil, Plus, Refrigerator, Search, Send, ShieldCheck, Sparkles, Trash2, TrendingDown,
  TrendingUp, Tv, WashingMachine, Zap,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  formatPKR, formatUnits, getApplianceCost, getDailyUnits, getMonthlyUnits,
  getTotalUnits, monthlyHistory, t,
  type Appliance, type OutageSchedule,
} from "@/lib/bijli-buddy";
import { deliverFile } from "@/lib/download";
import { BrandLockup, PageHeading } from "./shell";
import { useDemo } from "./store";

type ApplianceDraft = Omit<Appliance, "id">;

const applianceIcon = (category: string) => {
  if (category === "Cooling") return AirVent;
  if (category === "Kitchen") return Refrigerator;
  if (category === "Laundry") return WashingMachine;
  if (category === "Entertainment") return Tv;
  if (category === "Utilities") return Droplets;
  if (category === "Office") return Computer;
  if (category === "Lighting") return Lightbulb;
  return Zap;
};

function MetricCard({ label, value, caption, icon: Icon, trend }: { label: string; value: string; caption: string; icon: typeof Zap; trend?: string }) {
  return (
    <div className="card metric-card">
      <div className="metric-top"><span className="metric-label">{label}</span><span className="metric-icon"><Icon /></span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">{trend && <span className="trend-good">{trend}</span>}{caption}</div>
    </div>
  );
}

function Card({ children, className = "", padded = true, id }: { children: ReactNode; className?: string; padded?: boolean; id?: string }) {
  return <section id={id} className={`card ${padded ? "card-pad" : ""} ${className}`}>{children}</section>;
}

function CardHeading({ title, caption, action }: { title: string; caption?: string; action?: ReactNode }) {
  return <div className="card-heading"><div><h2 className="card-title">{title}</h2>{caption && <div className="card-caption">{caption}</div>}</div>{action}</div>;
}

function EmptyState({ icon: Icon, title, copy, action }: { icon: typeof Zap; title: string; copy: string; action?: ReactNode }) {
  return <div className="empty-state"><div><div className="empty-state-icon"><Icon /></div><strong>{title}</strong><p>{copy}</p>{action && <div style={{ marginTop: 14 }}>{action}</div>}</div></div>;
}

export function DashboardPage() {
  const { data } = useDemo();
  const units = getTotalUnits(data.appliances);
  const estimatedBill = units * data.tariff;
  const dailyUnits = data.appliances.reduce((sum, item) => sum + getDailyUnits(item), 0);
  const applianceBreakdown = useMemo(() => [...data.appliances].map((item) => ({ ...item, units: getMonthlyUnits(item) })).sort((a, b) => b.units - a.units).slice(0, 5), [data.appliances]);
  const palette = ["var(--primary)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
  const firstAppliance = applianceBreakdown[0];
  const savings = firstAppliance ? Math.round(getApplianceCost(firstAppliance, data.tariff) * 0.18) : 0;

  return (
    <div>
      <PageHeading eyebrow={data.mode === "business" ? "Business overview" : t("hello", data.language)} title={t("dashboardTitle", data.language)} subtitle={t("dashboardSubtitle", data.language)} actions={<Link to="/reports"><Button variant="outline" size="sm"><BarChart3 />{t("viewReport", data.language)}</Button></Link>} />
      <div className="metric-grid">
        <MetricCard label={t("monthlyBill", data.language)} value={formatPKR(estimatedBill, true)} caption="estimate at your saved rate" icon={CircleDollarSign} trend="This month" />
        <MetricCard label={t("unitsThisMonth", data.language)} value={formatUnits(units)} caption="based on tracked appliances" icon={Zap} trend="Live estimate" />
        <MetricCard label={t("dailyAverage", data.language)} value={formatUnits(dailyUnits)} caption="across your appliances" icon={Activity} />
        <MetricCard label={t("activeAppliances", data.language)} value={String(data.appliances.length)} caption="in your energy profile" icon={Home} />
      </div>

      <div className="dashboard-grid">
        <Card>
          <CardHeading title={t("energyTrend", data.language)} caption={t("energyTrendSub", data.language)} action={<div className="chart-legend"><span><i className="legend-dot" />This year</span><span><i className="legend-dot previous" />Last year</span></div>} />
          <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthlyHistory} margin={{ top: 7, right: 6, left: -20, bottom: 0 }}>
            <defs><linearGradient id="usageFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.19} /><stop offset="90%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="var(--border)" strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} dy={8} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 9 }} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 10 }} formatter={(value) => [`${value} kWh`, ""]} />
            <Area type="monotone" dataKey="previous" stroke="var(--border)" strokeDasharray="4 4" fill="transparent" strokeWidth={2} />
            <Area type="monotone" dataKey="units" stroke="var(--primary)" fill="url(#usageFill)" strokeWidth={2.5} activeDot={{ r: 4 }} />
          </AreaChart></ResponsiveContainer></div>
        </Card>
        <Card>
          <CardHeading title={t("applianceBreakdown", data.language)} caption="Share of estimated monthly use" />
          {applianceBreakdown.length ? <>
            <div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={applianceBreakdown} dataKey="units" nameKey="name" innerRadius={49} outerRadius={69} paddingAngle={3} stroke="none">{applianceBreakdown.map((item, index) => <Cell key={item.id} fill={palette[index % palette.length]} />)}</Pie><Tooltip formatter={(value) => [`${Number(value).toFixed(1)} kWh`, "Use"]} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{formatUnits(units)}</strong><span>monthly estimate</span></div></div>
            <div className="legend-list">{applianceBreakdown.map((item, index) => <div className="legend-row" key={item.id}><i className="legend-dot" style={{ background: palette[index % palette.length] }} /><span className="legend-name">{item.name}</span><strong>{Math.round(item.units)} kWh</strong></div>)}</div>
          </> : <EmptyState icon={Zap} title="No appliances yet" copy="Add appliances to see how your electricity is being used." />}
        </Card>
      </div>

      <div className="dashboard-grid-lower">
        <Card padded={false}>
          <div style={{ padding: "20px 20px 0" }}><CardHeading title="Top energy users" caption="Estimated appliance consumption this month" action={<Link className="text-link" to="/appliances">See all</Link>} /></div>
          <div className="table-wrap"><table className="data-table"><thead><tr><th>APPLIANCE</th><th>USAGE</th><th>SHARE</th><th>EST. COST</th></tr></thead><tbody>
            {applianceBreakdown.slice(0, 4).map((item, index) => { const Icon = applianceIcon(item.category); return <tr key={item.id}><td><div className="appliance-cell"><span className="appliance-icon"><Icon /></span><span><span className="appliance-name">{item.name}</span><span className="appliance-sub">{item.quantity} unit{item.quantity === 1 ? "" : "s"} · {item.category}</span></span></div></td><td>{formatUnits(item.units)}</td><td>{units ? `${Math.round((item.units / units) * 100)}%` : "0%"}</td><td>{formatPKR(item.units * data.tariff)}</td></tr>; })}
          </tbody></table></div>
        </Card>
        <div className="card card-pad recommendation-card">
          <div className="metric-top"><span className="metric-icon"><Lightbulb /></span><Badge variant="secondary">PERSONALIZED TIP</Badge></div>
          <h2 className="card-title" style={{ marginTop: 17 }}>A small change, a lighter bill</h2>
          <p className="recommendation-copy">{firstAppliance ? `Your ${firstAppliance.name.toLowerCase()} is your biggest estimated energy user. Reduce its daily run time by about 1 hour where practical and keep filters clean.` : "Add appliances to receive a useful energy-saving suggestion."}</p>
          <div className="recommendation-saving"><TrendingDown size={16} /><span>Potential monthly saving</span><strong>{formatPKR(savings)}</strong></div>
          <Link to="/assistant" className="help-link" style={{ color: "white" }}>Explore energy tips <ArrowRight size={13} /></Link>
        </div>
      </div>

      <div className="dashboard-grid-lower">
        <Card>
          <CardHeading title={t("recentActivity", data.language)} action={<Link className="text-link" to="/notifications">View all</Link>} />
          <div className="activity-list">
            <div className="activity-item"><span className="activity-icon"><FileCheck2 /></span><div><div className="activity-copy">Your appliance profile is ready for this month’s estimate.</div><div className="activity-time">Today · Energy profile</div></div></div>
            <div className="activity-item"><span className="activity-icon"><TrendingDown /></span><div><div className="activity-copy">Review your biggest energy users for a personalized saving opportunity.</div><div className="activity-time">This month · Recommendation</div></div></div>
            <div className="activity-item"><span className="activity-icon"><ShieldCheck /></span><div><div className="activity-copy">Your tariff is set to {formatPKR(data.tariff)} per unit.</div><div className="activity-time">Settings · Estimate only</div></div></div>
          </div>
        </Card>
        <Card className="quick-actions">
          <CardHeading title="Quick actions" caption="Go straight to what you need" />
          <div className="quick-action-list">
            <Link to="/calculator" className="quick-action"><span className="quick-action-icon"><Calculator /></span><span><strong>Estimate a bill</strong><small>Check your appliance costs</small></span><ArrowRight /></Link>
            <Link to="/bill-reader" className="quick-action"><span className="quick-action-icon"><FileText /></span><span><strong>Understand a bill</strong><small>See a simple demo explanation</small></span><ArrowRight /></Link>
            <Link to="/load-shedding" className="quick-action"><span className="quick-action-icon"><CalendarDays /></span><span><strong>Plan around outages</strong><small>Keep your own schedule</small></span><ArrowRight /></Link>
          </div>
        </Card>
      </div>
      <p className="small-demo-note"><Info size={13} /> Estimates use your saved appliance details and rate. They are not official utility bills.</p>
    </div>
  );
}

export function CalculatorPage() {
  const { data, setData } = useDemo();
  const [draft, setDraft] = useState<ApplianceDraft>({ name: "Inverter air conditioner", category: "Cooling", wattage: 1500, quantity: 1, dailyHours: 8, monthlyDays: 30 });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const dailyUnits = getDailyUnits(draft);
  const monthlyUnits = getMonthlyUnits(draft);
  const cost = monthlyUnits * data.tariff;
  const setNumber = (key: "wattage" | "quantity" | "dailyHours" | "monthlyDays", value: string) => setDraft((current) => ({ ...current, [key]: value === "" ? 0 : Number(value) }));
  const saveAppliance = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return setError("Enter an appliance name.");
    if (!Number.isFinite(draft.wattage) || draft.wattage <= 0 || !Number.isInteger(draft.quantity) || draft.quantity < 1 || draft.dailyHours < 0 || draft.dailyHours > 24 || draft.monthlyDays < 1 || draft.monthlyDays > 31) return setError("Check the values: watts must be above 0, quantity at least 1, daily hours 0–24, and days 1–31.");
    setData((current) => ({ ...current, appliances: [...current.appliances, { ...draft, name: draft.name.trim(), id: crypto.randomUUID() }] }));
    setError("");
    setSaved(true);
  };

  return <div>
    <PageHeading eyebrow="Planning tool" title="Electricity bill calculator" subtitle="Estimate what your appliances could use in a typical month. Adjust the tariff to match your own bill." />
    <div className="calculator-grid">
      <Card>
        <CardHeading title="Appliance details" caption="All values can be adjusted before you save." />
        <form onSubmit={saveAppliance}>
          <div className="form-grid">
            <div className="form-field full"><label className="form-label" htmlFor="calc-name">Appliance name</label><Input id="calc-name" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Inverter air conditioner" /></div>
            <div className="form-field"><label className="form-label" htmlFor="calc-wattage">Power rating</label><div className="input-with-unit"><Input id="calc-wattage" type="number" min="1" value={draft.wattage || ""} onChange={(event) => setNumber("wattage", event.target.value)} /><span className="input-unit">watts</span></div></div>
            <div className="form-field"><label className="form-label" htmlFor="calc-quantity">Number of appliances</label><div className="input-with-unit"><Input id="calc-quantity" type="number" min="1" step="1" value={draft.quantity || ""} onChange={(event) => setNumber("quantity", event.target.value)} /><span className="input-unit">units</span></div></div>
            <div className="form-field"><label className="form-label" htmlFor="calc-hours">Average daily use</label><div className="input-with-unit"><Input id="calc-hours" type="number" min="0" max="24" step="0.25" value={draft.dailyHours || ""} onChange={(event) => setNumber("dailyHours", event.target.value)} /><span className="input-unit">hours / day</span></div></div>
            <div className="form-field"><label className="form-label" htmlFor="calc-days">Days used each month</label><div className="input-with-unit"><Input id="calc-days" type="number" min="1" max="31" step="1" value={draft.monthlyDays || ""} onChange={(event) => setNumber("monthlyDays", event.target.value)} /><span className="input-unit">days</span></div></div>
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
          {saved && <p className="success-message" role="status"><Check size={14} /> Added to your appliance tracker.</p>}
          <Button type="submit" className="save-calc-button"><Plus />Save appliance to tracker</Button>
        </form>
      </Card>
      <div className="calculator-side">
        <Card className="summary-card">
          <CardHeading title="Your estimate" caption="Updates as you change the details." />
          <div className="summary-line"><span>Daily consumption</span><strong>{formatUnits(dailyUnits)}</strong></div>
          <div className="summary-line"><span>Monthly consumption</span><strong>{formatUnits(monthlyUnits)}</strong></div>
          <div className="summary-line"><span>Quantity</span><strong>{draft.quantity || 0} appliance{draft.quantity === 1 ? "" : "s"}</strong></div>
          <div className="summary-total"><span>Estimated monthly cost</span><strong>{formatPKR(cost)}</strong></div>
        </Card>
        <Card>
          <CardHeading title="Your estimated rate" caption="Edit this to personalize every estimate." />
          <div className="form-field"><label className="form-label" htmlFor="tariff-calculator">Electricity rate per unit</label><div className="input-with-unit"><Input id="tariff-calculator" type="number" min="1" step="0.01" value={data.tariff} onChange={(event) => { const next = Number(event.target.value); if (Number.isFinite(next) && next > 0) setData((current) => ({ ...current, tariff: next })); }} /><span className="input-unit">PKR / kWh</span></div><span className="form-hint">Illustrative editable rate — use a value from your own bill.</span></div>
        </Card>
        <div className="formula-card"><div className="formula-title"><Zap size={15} />How we calculate</div><div className="formula-equation">(Watts × quantity × hours/day × days) ÷ 1,000</div><div className="formula-equation">Monthly units × your rate = estimated cost</div></div>
        <div className="callout"><Info />This is a usage-based estimate only. It does not include taxes, fixed charges, slabs, or utility adjustments, and is not an official electricity bill.</div>
      </div>
    </div>
  </div>;
}

const categoryFilters = ["All", "Cooling", "Kitchen", "Laundry", "Entertainment", "Utilities", "Lighting", "Office"];

export function AppliancesPage() {
  const { data, setData } = useDemo();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState<Appliance | null>(null);
  const [draft, setDraft] = useState<ApplianceDraft>({ name: "", category: "Cooling", wattage: 900, quantity: 1, dailyHours: 4, monthlyDays: 30 });
  const [deleteTarget, setDeleteTarget] = useState<Appliance | null>(null);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const filtered = useMemo(() => data.appliances.filter((item) => (filter === "All" || item.category === filter) && item.name.toLowerCase().includes(search.toLowerCase())).sort((a, b) => getMonthlyUnits(b) - getMonthlyUnits(a)), [data.appliances, filter, search]);
  const totalUnits = getTotalUnits(data.appliances);
  const openNew = () => { setEditing(null); setDraft({ name: "", category: "Cooling", wattage: 900, quantity: 1, dailyHours: 4, monthlyDays: 30 }); setError(""); setDialogOpen(true); };
  const openEdit = (appliance: Appliance) => { setEditing(appliance); setDraft({ name: appliance.name, category: appliance.category, wattage: appliance.wattage, quantity: appliance.quantity, dailyHours: appliance.dailyHours, monthlyDays: appliance.monthlyDays }); setError(""); setDialogOpen(true); };
  const saveDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return setError("Enter an appliance name.");
    if (draft.wattage <= 0 || !Number.isInteger(draft.quantity) || draft.quantity < 1 || draft.dailyHours < 0 || draft.dailyHours > 24 || draft.monthlyDays < 1 || draft.monthlyDays > 31) return setError("Enter valid values: watts above 0, quantity at least 1, hours 0–24, and days 1–31.");
    if (editing) setData((current) => ({ ...current, appliances: current.appliances.map((item) => item.id === editing.id ? { ...draft, name: draft.name.trim(), id: editing.id } : item) }));
    else setData((current) => ({ ...current, appliances: [...current.appliances, { ...draft, name: draft.name.trim(), id: crypto.randomUUID() }] }));
    setDialogOpen(false); setSavedMessage(editing ? "Appliance updated." : "Appliance added to your tracker."); setError("");
  };
  const removeAppliance = () => {
    if (!deleteTarget) return;
    setData((current) => ({ ...current, appliances: current.appliances.filter((item) => item.id !== deleteTarget.id) }));
    setSavedMessage(`${deleteTarget.name} removed from your tracker.`); setDeleteTarget(null);
  };

  return <div>
    <PageHeading eyebrow="Your energy profile" title="Appliance tracker" subtitle="See which appliances shape your estimated monthly consumption, and keep the details up to date." actions={<Button onClick={openNew}><Plus />Add appliance</Button>} />
    <div className="metric-grid compact-metrics"><MetricCard label="Tracked appliances" value={String(data.appliances.length)} caption="in your profile" icon={Zap} /><MetricCard label="Estimated monthly use" value={formatUnits(totalUnits)} caption="all tracked appliances" icon={Activity} /><MetricCard label="Largest energy user" value={data.appliances.length ? [...data.appliances].sort((a, b) => getMonthlyUnits(b) - getMonthlyUnits(a))[0]?.name ?? "—" : "—"} caption="by estimated usage" icon={Flame} /><MetricCard label="Estimated appliance cost" value={formatPKR(totalUnits * data.tariff, true)} caption="before taxes and fixed fees" icon={CircleDollarSign} /></div>
    <Card className="appliance-table-card" padded={false}>
      <div style={{ padding: "19px 20px 0" }}><div className="toolbar"><div><h2 className="card-title">Your appliances</h2><div className="card-caption">Sorted from highest to lowest estimated monthly use.</div></div><div className="search-box"><Search /><Input aria-label="Search appliances" placeholder="Search appliances" value={search} onChange={(event) => setSearch(event.target.value)} /></div></div>
      <div className="filter-row" style={{ paddingBottom: 15 }}>{categoryFilters.map((category) => <button key={category} className={`filter-chip ${filter === category ? "active" : ""}`} onClick={() => setFilter(category)}>{category}</button>)}</div>{savedMessage && <p className="success-message" role="status"><Check size={14} />{savedMessage}<button aria-label="Dismiss message" onClick={() => setSavedMessage("")}>×</button></p>}</div>
      {filtered.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>APPLIANCE</th><th>POWER</th><th>DAILY USE</th><th>MONTHLY USE</th><th>EST. COST</th><th aria-label="Actions" /></tr></thead><tbody>{filtered.map((item) => { const Icon = applianceIcon(item.category); const monthly = getMonthlyUnits(item); return <tr key={item.id}><td><div className="appliance-cell"><span className="appliance-icon"><Icon /></span><span><span className="appliance-name">{item.name}</span><span className="appliance-sub">{item.quantity} unit{item.quantity === 1 ? "" : "s"} · {item.category}</span></span></div></td><td>{item.wattage.toLocaleString()} W</td><td>{item.dailyHours} hrs/day</td><td>{formatUnits(monthly)}</td><td>{formatPKR(monthly * data.tariff)}</td><td><div className="table-actions"><button className="small-icon-button" aria-label={`Edit ${item.name}`} onClick={() => openEdit(item)}><Pencil /></button><button className="small-icon-button" aria-label={`Delete ${item.name}`} onClick={() => setDeleteTarget(item)}><Trash2 /></button></div></td></tr>; })}</tbody></table></div> : <EmptyState icon={Search} title="No matching appliances" copy={search || filter !== "All" ? "Try a different search or category." : "Add an appliance to start tracking your electricity."} action={!data.appliances.length ? <Button onClick={openNew}><Plus />Add appliance</Button> : undefined} />}
    </Card>
    <p className="small-demo-note"><Info size={13} /> Consumption and costs are estimates from the wattage and usage you entered.</p>

    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent className="form-dialog"><DialogHeader><DialogTitle>{editing ? "Edit appliance" : "Add an appliance"}</DialogTitle><DialogDescription>Enter the details you know; your estimate updates automatically.</DialogDescription></DialogHeader><form onSubmit={saveDraft}><div className="form-grid"><div className="form-field full"><label className="form-label" htmlFor="appliance-name">Appliance name</label><Input id="appliance-name" value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Water dispenser" /></div><div className="form-field"><label className="form-label" htmlFor="appliance-category">Category</label><Input id="appliance-category" list="appliance-categories" value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} placeholder="Cooling" /><datalist id="appliance-categories">{categoryFilters.slice(1).map((category) => <option key={category} value={category} />)}</datalist></div><div className="form-field"><label className="form-label" htmlFor="appliance-watts">Wattage</label><Input id="appliance-watts" type="number" min="1" value={draft.wattage || ""} onChange={(event) => setDraft((current) => ({ ...current, wattage: Number(event.target.value) }))} /></div><div className="form-field"><label className="form-label" htmlFor="appliance-quantity">Quantity</label><Input id="appliance-quantity" type="number" min="1" step="1" value={draft.quantity || ""} onChange={(event) => setDraft((current) => ({ ...current, quantity: Number(event.target.value) }))} /></div><div className="form-field"><label className="form-label" htmlFor="appliance-hours">Hours per day</label><Input id="appliance-hours" type="number" min="0" max="24" step="0.25" value={draft.dailyHours} onChange={(event) => setDraft((current) => ({ ...current, dailyHours: Number(event.target.value) }))} /></div><div className="form-field"><label className="form-label" htmlFor="appliance-days">Days per month</label><Input id="appliance-days" type="number" min="1" max="31" step="1" value={draft.monthlyDays} onChange={(event) => setDraft((current) => ({ ...current, monthlyDays: Number(event.target.value) }))} /></div></div>{error && <p className="field-error" role="alert">{error}</p>}<DialogFooter className="dialog-actions"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">{editing ? "Save changes" : "Add appliance"}</Button></DialogFooter></form></DialogContent></Dialog>
    <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}><DialogContent><DialogHeader><DialogTitle>Remove this appliance?</DialogTitle><DialogDescription>{deleteTarget?.name} will be removed from your local energy profile. This does not affect a utility account.</DialogDescription></DialogHeader><DialogFooter className="dialog-actions"><Button variant="outline" onClick={() => setDeleteTarget(null)}>Keep appliance</Button><Button variant="destructive" onClick={removeAppliance}><Trash2 />Remove</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}

export function BillReaderPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (!file || !file.type.startsWith("image/")) { setPreviewUrl(null); return; } const url = URL.createObjectURL(file); setPreviewUrl(url); return () => URL.revokeObjectURL(url); }, [file]);
  const setBillFile = (selected: File | undefined) => {
    if (!selected) return;
    if (!(selected.type.startsWith("image/") || selected.type === "application/pdf")) { setError("Choose an image or PDF file."); return; }
    if (selected.size > 15 * 1024 * 1024) { setError("This file is larger than 15 MB. Choose a smaller file."); return; }
    setError(""); setFile(selected);
  };

  return <div>
    <PageHeading eyebrow="Bill companion" title="Understand your electricity bill" subtitle="Add a bill image or PDF to preview it, then explore a clearly labeled sample explanation." />
    <div className="bill-reader-grid">
      <Card>
        <CardHeading title="Your bill file" caption="Images and PDF files up to 15 MB are supported in this demo." />
        <label className="bill-upload" htmlFor="bill-file-input"><span><span className="bill-upload-icon"><CloudUpload /></span><strong>{file ? "Choose a different file" : "Upload an electricity bill"}</strong><span className="bill-upload-hint">PNG, JPG, WEBP, or PDF · maximum 15 MB</span><span className="bill-upload-button">Browse files</span></span><Input id="bill-file-input" type="file" accept="image/*,application/pdf" className="sr-only" onChange={(event) => setBillFile(event.target.files?.[0])} /></label>
        {error && <p className="field-error" role="alert">{error}</p>}
        {file && <div className="bill-preview"><span className="bill-preview-icon"><FileText /></span>{previewUrl && <img src={previewUrl} alt="Preview of selected electricity bill" />}<span className="bill-file-meta"><strong>{file.name}</strong><small>{(file.size / 1024 / 1024).toFixed(2)} MB · {file.type === "application/pdf" ? "PDF document" : "Image file"}</small></span><Badge variant="secondary">Ready</Badge><Button variant="ghost" size="icon-sm" aria-label="Remove uploaded bill" onClick={() => setFile(null)}><Trash2 /></Button></div>}
        <div className="callout" style={{ marginTop: 16 }}><Info />No bill-reading service is connected. Your file stays in this browser session; this demo does not extract data from it.</div>
      </Card>
      <Card>
        <CardHeading title="Sample bill explanation" caption="Example data for demonstrating the layout." />
        <div className="bill-demo-banner"><Sparkles size={14} />DEMO EXAMPLE · NOT EXTRACTED FROM YOUR FILE</div>
        <div className="bill-demo-card"><span className="eyebrow">Example bill · June 2026</span><div className="bill-total-display">PKR 38,090</div><span className="form-hint">Sample values only · not an official bill</span><div className="bill-detail-grid"><div className="bill-detail"><span>Units consumed</span><strong>586 kWh</strong></div><div className="bill-detail"><span>Billing period</span><strong>May 10 – Jun 09</strong></div><div className="bill-detail"><span>Meter reading</span><strong>Previous 12,480 · Current 13,066</strong></div><div className="bill-detail"><span>Due date</span><strong>June 24, 2026</strong></div><div className="bill-detail"><span>Energy charges</span><strong>PKR 29,300</strong></div><div className="bill-detail"><span>Taxes & adjustments</span><strong>PKR 8,790</strong></div></div></div>
        <div className="plain-language-box"><span className="plain-language-icon"><MessageCircle size={15} /></span><div><strong>In simple words</strong><p>This sample shows 586 units used during the billing period. The final amount also includes example taxes and other charges. Check your provider’s official bill for the exact breakdown.</p></div></div>
      </Card>
    </div>
  </div>;
}

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function LoadSheddingPage() {
  const { data, setData } = useDemo();
  const [editing, setEditing] = useState<OutageSchedule | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<OutageSchedule | null>(null);
  const [draft, setDraft] = useState<Omit<OutageSchedule, "id">>({ day: "Monday", startTime: "18:00", endTime: "20:00", note: "" });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const schedulesByDay = weekdays.map((day) => ({ day, schedules: data.schedules.filter((schedule) => schedule.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime)) }));
  const openNew = () => { setEditing(null); setDraft({ day: "Monday", startTime: "18:00", endTime: "20:00", note: "" }); setError(""); setDialogOpen(true); };
  const openEdit = (schedule: OutageSchedule) => { setEditing(schedule); setDraft({ day: schedule.day, startTime: schedule.startTime, endTime: schedule.endTime, note: schedule.note }); setError(""); setDialogOpen(true); };
  const saveSchedule = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!weekdays.includes(draft.day)) return setError("Enter a valid day of the week.");
    if (!draft.startTime || !draft.endTime || draft.startTime === draft.endTime) return setError("Choose a start and end time that are different.");
    if (editing) setData((current) => ({ ...current, schedules: current.schedules.map((entry) => entry.id === editing.id ? { ...draft, id: editing.id } : entry) }));
    else setData((current) => ({ ...current, schedules: [...current.schedules, { ...draft, id: crypto.randomUUID() }] }));
    setDialogOpen(false); setError(""); setSaved(editing ? "Schedule updated." : "Schedule added. This is your manual entry, not live utility information.");
  };
  const removeSchedule = () => { if (!deleteTarget) return; setData((current) => ({ ...current, schedules: current.schedules.filter((entry) => entry.id !== deleteTarget.id) })); setDeleteTarget(null); };

  return <div>
    <PageHeading eyebrow="Plan your week" title="Load-shedding tracker" subtitle="Keep the outage timings you have been told in one place. Bijli Buddy does not provide live outage information." actions={<Button onClick={openNew}><Plus />Add schedule</Button>} />
    <Card className="location-card">
      <span className="location-icon"><Home size={17} /></span><div className="location-summary"><strong>{data.area || "Set your area"}, {data.city || "Set your city"}</strong><span>{data.provider || "Add your electricity provider"} · Manually managed schedule</span></div><Link to="/settings" className="text-link">Edit location</Link>
    </Card>
    <div className="callout safety-note"><Info />Schedules are entered by you. They are not verified or updated from your electricity provider, so confirm timings locally.</div>
    {saved && <p className="success-message" role="status"><Check size={14} />{saved}<button aria-label="Dismiss message" onClick={() => setSaved("")}>×</button></p>}
    <div className="schedule-grid"><Card><CardHeading title="Your weekly schedule" caption="Add, update, or remove times as they change." />{data.schedules.length ? <div className="day-list">{schedulesByDay.map(({ day, schedules }) => <div className="day-row" key={day}><div className="day-label">{day}</div>{schedules.length ? <div className="outage-pills">{schedules.map((schedule) => <span className="outage-pill schedule-entry" key={schedule.id}><span>{schedule.startTime} – {schedule.endTime}{schedule.note ? ` · ${schedule.note}` : ""}</span><button aria-label={`Edit ${day} ${schedule.startTime} schedule`} onClick={() => openEdit(schedule)}><Pencil size={12} /></button><button aria-label={`Delete ${day} ${schedule.startTime} schedule`} onClick={() => setDeleteTarget(schedule)}><Trash2 size={12} /></button></span>)}</div> : <span className="form-hint">No schedule added</span>}</div>)}</div> : <EmptyState icon={CalendarDays} title="No outage times added" copy="Add timings you have been told for your area. No live schedule is shown here." action={<Button onClick={openNew}><Plus />Add schedule</Button>} />}</Card>
      <Card><CardHeading title="Set a reminder" caption="A local reminder preference for your own schedule." /><div className="reminder-feature"><span className="reminder-feature-icon"><BellRing /></span><strong>Keep a note before an outage</strong><p>Manage your reminder preference in Settings. This demo does not send push notifications or contact your provider.</p><Link to="/settings" className="text-link">Notification settings <ArrowRight size={13} /></Link></div><div className="week-at-a-glance"><div className="week-stat"><span>Manual entries</span><strong>{data.schedules.length}</strong></div><div className="week-stat"><span>Saved area</span><strong>{data.city || "—"}</strong></div></div></Card></div>
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent><DialogHeader><DialogTitle>{editing ? "Edit outage schedule" : "Add outage schedule"}</DialogTitle><DialogDescription>Use timings shared by your provider or community. These are not verified live.</DialogDescription></DialogHeader><form onSubmit={saveSchedule}><div className="form-grid"><div className="form-field"><label className="form-label" htmlFor="schedule-day">Day</label><Input id="schedule-day" list="weekdays" value={draft.day} onChange={(event) => setDraft((current) => ({ ...current, day: event.target.value }))} /><datalist id="weekdays">{weekdays.map((day) => <option key={day} value={day} />)}</datalist></div><div className="form-field"><label className="form-label" htmlFor="schedule-note">Label (optional)</label><Input id="schedule-note" value={draft.note} onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))} placeholder="e.g. Local notice" /></div><div className="form-field"><label className="form-label" htmlFor="schedule-start">Start time</label><Input id="schedule-start" type="time" value={draft.startTime} onChange={(event) => setDraft((current) => ({ ...current, startTime: event.target.value }))} /></div><div className="form-field"><label className="form-label" htmlFor="schedule-end">End time</label><Input id="schedule-end" type="time" value={draft.endTime} onChange={(event) => setDraft((current) => ({ ...current, endTime: event.target.value }))} /></div></div>{error && <p className="field-error" role="alert">{error}</p>}<DialogFooter className="dialog-actions"><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit">{editing ? "Save schedule" : "Add schedule"}</Button></DialogFooter></form></DialogContent></Dialog>
    <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}><DialogContent><DialogHeader><DialogTitle>Delete this schedule?</DialogTitle><DialogDescription>This removes your manual outage entry from this browser.</DialogDescription></DialogHeader><DialogFooter className="dialog-actions"><Button variant="outline" onClick={() => setDeleteTarget(null)}>Keep schedule</Button><Button variant="destructive" onClick={removeSchedule}><Trash2 />Delete schedule</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}

interface ChatMessage { id: string; role: "assistant" | "user"; text: string; }

function demoAnswer(prompt: string, language: "en" | "ur", data: ReturnType<typeof useDemo>["data"]): string {
  if (language === "ur") return "یہ ایک نمائشی جواب ہے، حقیقی اے آئی سے تیار نہیں کیا گیا۔ بجلی کے بل کا اندازہ آلات کے واٹ، روزانہ استعمال اور آپ کے درج کردہ فی یونٹ نرخ سے لگائیں۔ درست معلومات کے لیے اپنے بجلی کے بل کو دیکھیں۔";
  const normalized = prompt.toLowerCase();
  if (normalized.includes("ac") || normalized.includes("air conditioner")) {
    const ac = data.appliances.find((item) => item.name.toLowerCase().includes("air conditioner"));
    return ac ? `Your tracked ${ac.name.toLowerCase()} is estimated at ${formatUnits(getMonthlyUnits(ac))} per month, or about ${formatPKR(getApplianceCost(ac, data.tariff))} at your saved rate. Your actual AC use can vary with its model, thermostat setting, room, and weather. This is a demo estimate, not a meter reading.` : "An AC's estimated use is watts × daily hours × days ÷ 1,000. Add your AC in Appliance tracker for a personalized demo estimate.";
  }
  if (normalized.includes("most") || normalized.includes("highest")) {
    const top = [...data.appliances].sort((a, b) => getMonthlyUnits(b) - getMonthlyUnits(a))[0];
    return top ? `Based on the wattage and hours you entered, your ${top.name.toLowerCase()} is currently the highest estimated user at ${formatUnits(getMonthlyUnits(top))} per month. Check that the hours and quantity are accurate before drawing conclusions.` : "Add appliances with their wattage and daily usage to compare estimated consumption.";
  }
  if (normalized.includes("high") || normalized.includes("bill")) return `Your current appliance-based estimate is ${formatUnits(getTotalUnits(data.appliances))} per month at ${formatPKR(data.tariff)} per unit. Actual bills can also include taxes, fixed charges, tariff slabs, and adjustments. Review your provider's official bill for the final amount.`;
  return "Try reducing standby use, choosing efficient settings, and tracking high-wattage appliances such as air conditioners and water pumps. Change one habit at a time and compare your next meter reading. This is a fixed demo response, not a live AI recommendation.";
}

const suggestions = ["Why is my electricity bill so high?", "Which appliance consumes the most electricity?", "How can I reduce my monthly bill?", "How much electricity does my AC consume?", "Explain my electricity bill."];

export function AssistantPage() {
  const { data } = useDemo();
  const welcome = data.language === "ur" ? "السلام علیکم! میں آپ کے بجلی کے استعمال کو سمجھنے میں مدد کر سکتا ہوں۔ یہ صرف ڈیمو ہے؛ حقیقی اے آئی جواب نہیں دیتا۔" : "Assalamu alaikum! I can help make your electricity use easier to understand. This is a demo assistant with fixed sample responses — no AI service is connected.";
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "welcome", role: "assistant", text: welcome }]);
  const [ready, setReady] = useState(false);
  const [prompt, setPrompt] = useState("");
  useEffect(() => { try { const saved = window.localStorage.getItem("bijli-buddy-chat-v1"); if (saved) { const parsed: unknown = JSON.parse(saved); if (Array.isArray(parsed)) setMessages(parsed.filter((item): item is ChatMessage => Boolean(item && typeof item === "object" && typeof (item as ChatMessage).id === "string" && ["assistant", "user"].includes((item as ChatMessage).role) && typeof (item as ChatMessage).text === "string"))); } } catch { window.localStorage.removeItem("bijli-buddy-chat-v1"); } finally { setReady(true); } }, []);
  useEffect(() => { if (ready) window.localStorage.setItem("bijli-buddy-chat-v1", JSON.stringify(messages)); }, [messages, ready]);
  const send = (text: string) => { const trimmed = text.trim(); if (!trimmed) return; const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", text: trimmed }; const answer: ChatMessage = { id: crypto.randomUUID(), role: "assistant", text: demoAnswer(trimmed, data.language, data) }; setMessages((current) => [...current, userMessage, answer]); setPrompt(""); };

  return <div>
    <PageHeading eyebrow="Your energy companion" title="Ask Bijli Buddy" subtitle="Get simple explanations about the energy details you have entered." />
    <div className="chat-layout"><Card padded={false} className="chat-panel"><div className="chat-header"><span className="assistant-orb"><Sparkles /></span><div><div className="card-title">Bijli Buddy assistant</div><div className="card-caption"><span className="online-dot" />Demo mode · replies use examples and your tracked appliances</div></div><Badge variant="secondary" style={{ marginLeft: "auto" }}>Demo</Badge></div><div className="chat-content" aria-live="polite">{messages.map((message) => <div key={message.id} className={`message ${message.role}`}>{message.text}</div>)}</div><form className="chat-compose" onSubmit={(event) => { event.preventDefault(); send(prompt); }}><Input aria-label="Ask Bijli Buddy a question" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder={data.language === "ur" ? "اپنا سوال لکھیں..." : "Ask about your electricity use..."} /><Button type="submit" aria-label="Send message" disabled={!prompt.trim()}><Send /></Button></form></Card><aside className="chat-aside"><Card><CardHeading title="Try asking" caption="Choose a question to get started." /><div className="suggestion-list">{suggestions.map((suggestion) => <button key={suggestion} className="suggestion-button" onClick={() => send(suggestion)}>{suggestion}</button>)}</div></Card><Card className="assistant-disclaimer"><div className="disclaimer-icon"><Info size={15} /></div><p className="chat-note"><strong>Demo responses only.</strong> No AI service is connected. Answers may simplify details and should not replace your official utility bill.</p><Link to="/bill-reader" className="help-link">Open bill reader <ArrowRight size={13} /></Link></Card></aside></div>
  </div>;
}

export function BusinessPage() {
  const { data, setData } = useDemo();
  const units = getTotalUnits(data.appliances);
  const monthlyCost = units * data.tariff;
  const reportRows = data.appliances.map((item) => [item.name, item.category, item.wattage, item.quantity, getMonthlyUnits(item).toFixed(1), Math.round(getApplianceCost(item, data.tariff))]);
  const download = () => deliverFile(new Blob([["Equipment,Category,Watts,Quantity,Monthly units (kWh),Estimated cost (PKR)", ...reportRows.map((row) => row.map(csvCell).join(","))].join("\n")], { type: "text/csv;charset=utf-8" }), "bijli-buddy-business-report.csv");
  return <div>
    <PageHeading eyebrow="Commercial energy" title="Business energy overview" subtitle="Keep an eye on equipment, operating use, and estimated monthly spend for a shop, office, or small business." actions={<Button variant="outline" onClick={() => setData((current) => ({ ...current, mode: current.mode === "business" ? "household" : "business" }))}><Building2 />{data.mode === "business" ? "Business mode on" : "Switch to business"}</Button>} />
    <section className="business-hero"><div className="business-hero-tag"><Building2 size={14} />BUSINESS WORKSPACE</div><h2>Make energy costs easier to plan.</h2><p>Estimate consumption by equipment and review a monthly snapshot for your business.</p><Button variant="secondary" size="sm" onClick={download}><Download />Download equipment report</Button><div className="business-hero-stat"><span>Estimated monthly energy cost</span><strong>{formatPKR(monthlyCost)}</strong><small>At your saved rate of {formatPKR(data.tariff)} / unit</small></div></section>
    <div className="metric-grid business-metrics"><MetricCard label="Monthly energy use" value={formatUnits(units)} caption="tracked equipment estimate" icon={Zap} /><MetricCard label="Equipment tracked" value={String(data.appliances.length)} caption="appliances and equipment" icon={Building2} /><MetricCard label="Estimated monthly spend" value={formatPKR(monthlyCost, true)} caption="before provider charges" icon={CircleDollarSign} /><MetricCard label="Potential monthly savings" value={formatPKR(monthlyCost * 0.12, true)} caption="illustrative 12% target" icon={TrendingDown} /></div>
    <div className="dashboard-grid"><Card><CardHeading title="Business consumption" caption="Sample six-month view · planning illustration" /><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthlyHistory} margin={{ top: 6, right: 5, left: -18, bottom: 0 }}><CartesianGrid stroke="var(--border)" strokeDasharray="4 5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} dy={8} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 9 }} /><Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 10 }} /><Bar dataKey="units" fill="var(--primary)" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></Card><Card><CardHeading title="Operational focus" caption="Practical ways to manage energy" /><div className="business-tip"><span className="business-tip-icon"><Lightbulb /></span><div><strong>Review cooling schedules</strong><p>Cooling equipment is often a major cost driver. Compare operating hours and keep filters clean.</p></div></div><div className="business-tip"><span className="business-tip-icon"><Clock3 /></span><div><strong>Track opening hours</strong><p>Use your actual working days in Appliance tracker for a more useful estimate.</p></div></div><Link to="/appliances" className="help-link">Manage business equipment <ArrowRight size={13} /></Link></Card></div>
    <Card className="business-equipment" padded={false}><div className="business-table-heading"><div><h2 className="card-title">Tracked business equipment</h2><p className="card-caption">Use your tracker to adjust equipment and operating patterns.</p></div><Link to="/appliances"><Button size="sm" variant="outline"><Plus />Manage equipment</Button></Link></div><div className="table-wrap"><table className="data-table"><thead><tr><th>EQUIPMENT</th><th>POWER</th><th>DAILY HOURS</th><th>MONTHLY UNITS</th><th>EST. MONTHLY COST</th></tr></thead><tbody>{data.appliances.slice(0, 6).map((item) => <tr key={item.id}><td><span className="appliance-name">{item.name}</span><span className="appliance-sub">{item.category}</span></td><td>{item.wattage} W × {item.quantity}</td><td>{item.dailyHours}</td><td>{formatUnits(getMonthlyUnits(item))}</td><td>{formatPKR(getApplianceCost(item, data.tariff))}</td></tr>)}</tbody></table></div></Card>
    <p className="small-demo-note"><Info size={13} />Business-mode figures use the same local appliance profile and editable demo tariff; they are not utility invoices or accounting records.</p>
  </div>;
}

function csvCell(value: string | number): string {
  const text = String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function ReportsPage() {
  const { data } = useDemo();
  const [period, setPeriod] = useState("Monthly");
  const monthlyUnits = getTotalUnits(data.appliances);
  const savings = Math.round(monthlyUnits * data.tariff * 0.1);
  const exportCsv = () => {
    const rows = [
      ["Bijli Buddy energy report"], ["Demo estimate only; not an official utility bill"], ["Appliance", "Category", "Wattage", "Quantity", "Hours per day", "Days per month", "Estimated units (kWh)", "Estimated cost (PKR)"],
      ...data.appliances.map((item) => [item.name, item.category, item.wattage, item.quantity, item.dailyHours, item.monthlyDays, getMonthlyUnits(item).toFixed(1), Math.round(getApplianceCost(item, data.tariff))]),
      ["TOTAL", "", "", "", "", "", monthlyUnits.toFixed(1), Math.round(monthlyUnits * data.tariff)],
    ];
    void deliverFile(new Blob([rows.map((row) => row.map(csvCell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }), "bijli-buddy-energy-report.csv");
  };
  return <div>
    <PageHeading eyebrow="Make informed choices" title="Reports & analytics" subtitle="Explore consumption patterns and a bill estimate based on your saved appliance profile." actions={<Button onClick={exportCsv}><Download />Download CSV report</Button>} />
    <div className="report-period" role="group" aria-label="Report period">{["Daily", "Weekly", "Monthly"].map((item) => <button key={item} className={`filter-chip ${period === item ? "active" : ""}`} onClick={() => setPeriod(item)}>{item}</button>)}<span className="form-hint">Period selector updates the chart view; sample history is illustrative.</span></div>
    <div className="metric-grid"><MetricCard label="Current estimated use" value={formatUnits(monthlyUnits)} caption="from your appliances" icon={Zap} /><MetricCard label="Estimated bill" value={formatPKR(monthlyUnits * data.tariff, true)} caption={`at ${formatPKR(data.tariff)} per unit`} icon={CircleDollarSign} /><MetricCard label="Potential savings" value={formatPKR(savings, true)} caption="illustrative 10% reduction" icon={TrendingDown} /><MetricCard label="Compared with last month" value="−6.1%" caption="sample historic illustration" icon={ArrowDownRight} trend="Lower" /></div>
    <div className="dashboard-grid"><Card><CardHeading title={`${period} energy use`} caption="Historical example · not meter data" /><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthlyHistory} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}><defs><linearGradient id="reportsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.2} /><stop offset="100%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="var(--border)" strokeDasharray="4 5" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} dy={8} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 9 }} /><Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 10, fontSize: 10 }} /><Area type="monotone" dataKey="units" stroke="var(--primary)" fill="url(#reportsFill)" strokeWidth={2.5} /></AreaChart></ResponsiveContainer></div></Card><Card><CardHeading title="Estimated appliance costs" caption="Current profile at your saved rate" /><div className="report-appliance-list">{[...data.appliances].sort((a, b) => getMonthlyUnits(b) - getMonthlyUnits(a)).slice(0, 5).map((item, index) => <div className="report-appliance-row" key={item.id}><span className={`rank-chip rank-${index + 1}`}>{index + 1}</span><span className="report-appliance-name">{item.name}<small>{formatUnits(getMonthlyUnits(item))}</small></span><strong>{formatPKR(getApplianceCost(item, data.tariff))}</strong></div>)}</div></Card></div>
    <Card className="comparison-card"><CardHeading title="Monthly comparison" caption="Illustrative bill history for exploring the report view." /><div className="table-wrap"><table className="data-table"><thead><tr><th>MONTH</th><th>CONSUMPTION</th><th>ESTIMATED AMOUNT</th><th>CHANGE</th></tr></thead><tbody>{monthlyHistory.slice(-4).map((item, index) => <tr key={item.month}><td><strong>{item.month} 2026</strong></td><td>{item.units} kWh</td><td>{formatPKR(item.bill)}</td><td><span className={index > 1 ? "trend-warn" : "trend-good"}>{index > 1 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{index > 1 ? "+4.8%" : "−3.2%"}</span></td></tr>)}</tbody></table></div></Card>
    <p className="small-demo-note"><Info size={13} />Historical bars and comparison rows are sample illustrations. Appliance totals are calculated from your local profile; exported reports clearly identify demo estimates.</p>
  </div>;
}

export function NotificationsPage() {
  const { data, setData } = useDemo();
  const toggles = [
    { key: "billReminder" as const, title: "Bill due-date reminder", copy: "A reminder preference for the date you enter from your own bill.", icon: CalendarDays },
    { key: "highUsage" as const, title: "High-consumption alert", copy: "Highlight when one of your tracked appliances is using the most energy.", icon: TrendingUp },
    { key: "outageReminder" as const, title: "Load-shedding reminders", copy: "Use your manually entered outage schedule as a planning note.", icon: BellRing },
    { key: "recommendations" as const, title: "Energy-saving suggestions", copy: "Show practical ways to review your estimated use.", icon: Lightbulb },
  ];
  return <div>
    <PageHeading eyebrow="Stay informed" title="Notifications & reminders" subtitle="Choose which reminders appear in your Bijli Buddy demo workspace." />
    <div className="notifications-layout"><Card><CardHeading title="Your preferences" caption="These are saved on this browser. No email or push notifications are sent." />{toggles.map(({ key, title, copy, icon: Icon }) => <div className="setting-row notification-setting" key={key}><span className="setting-icon"><Icon /></span><div className="setting-copy"><div className="setting-title">{title}</div><div className="setting-description">{copy}</div></div><Switch aria-label={title} checked={data.notifications[key]} onCheckedChange={(checked) => setData((current) => ({ ...current, notifications: { ...current.notifications, [key]: checked } }))} /></div>)}</Card><Card className="notification-summary"><span className="summary-card-icon"><BellRing /></span><h2>One place for your energy nudges</h2><p>Your choices are stored locally on this device. This demo does not send messages or alerts outside the app.</p><Link to="/settings" className="help-link">Manage notification settings <ArrowRight size={13} /></Link></Card></div>
    <Card><CardHeading title="Recent activity" caption="Example activity related to the app’s current demo data." /><div className="notification-item"><span className="notification-type-icon"><Info /></span><div><strong>Bill estimates are ready</strong><p>Your current estimate uses {data.appliances.length} tracked appliances and an editable rate of {formatPKR(data.tariff)} per unit.</p><small>Shown inside this demo workspace</small></div><Badge variant="secondary">Demo</Badge></div><div className="notification-item"><span className="notification-type-icon"><CalendarDays /></span><div><strong>Outage schedule</strong><p>{data.schedules.length ? `${data.schedules.length} manually entered timing${data.schedules.length === 1 ? "" : "s"} saved for ${data.city}.` : "No manual outage timings have been added yet."}</p><small>Not live or provider verified</small></div><Link className="text-link" to="/load-shedding">Open</Link></div></Card>
  </div>;
}

export function SettingsPage() {
  const { data, setData } = useDemo();
  const [saved, setSaved] = useState(false);
  const [location, setLocation] = useState({ city: data.city, area: data.area, provider: data.provider });
  const saveLocation = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setData((current) => ({ ...current, ...location })); setSaved(true); };
  const updateTariff = (value: string) => { const next = Number(value); if (Number.isFinite(next) && next > 0) setData((current) => ({ ...current, tariff: next })); };
  return <div>
    <PageHeading eyebrow="Make it yours" title="Settings" subtitle="Manage your local profile, language, electricity rate, and reminder preferences." />
    <div className="settings-layout"><aside className="settings-menu card"><a href="#profile" className="settings-menu-link active"><Home />Profile & location</a><a href="#preferences" className="settings-menu-link"><Languages />Language & mode</a><a href="#tariff" className="settings-menu-link"><CircleDollarSign />Electricity rate</a><a href="#notifications" className="settings-menu-link"><BellRing />Notifications</a></aside>
      <div className="settings-content">
        <Card id="profile"><CardHeading title="Profile & location" caption="Keep your household or business location details handy." /><form onSubmit={saveLocation}><div className="form-grid"><div className="form-field"><label htmlFor="profile-city" className="form-label">City</label><Input id="profile-city" value={location.city} onChange={(event) => setLocation((current) => ({ ...current, city: event.target.value }))} placeholder="e.g. Lahore" /></div><div className="form-field"><label htmlFor="profile-area" className="form-label">Area</label><Input id="profile-area" value={location.area} onChange={(event) => setLocation((current) => ({ ...current, area: event.target.value }))} placeholder="e.g. Model Town" /></div><div className="form-field full"><label htmlFor="profile-provider" className="form-label">Electricity provider</label><Input id="profile-provider" value={location.provider} onChange={(event) => setLocation((current) => ({ ...current, provider: event.target.value }))} placeholder="e.g. LESCO, K-Electric, IESCO" /></div></div><div className="settings-save-row">{saved && <span className="success-message"><Check size={14} />Saved on this browser</span>}<Button type="submit">Save location</Button></div></form></Card>
        <Card id="preferences"><CardHeading title="Language & mode" caption="Choose the language and workspace that feel right to you." /><div className="setting-row"><div><div className="setting-title">App language</div><div className="setting-description">Urdu switches the layout to right-to-left.</div></div><div className="segmented-setting"><button className={data.language === "en" ? "selected" : ""} onClick={() => setData((current) => ({ ...current, language: "en" }))}>English</button><button className={data.language === "ur" ? "selected" : ""} onClick={() => setData((current) => ({ ...current, language: "ur" }))}>اردو</button></div></div><div className="setting-row"><div><div className="setting-title">Workspace mode</div><div className="setting-description">Household and business views share this local appliance profile.</div></div><div className="segmented-setting"><button className={data.mode === "household" ? "selected" : ""} onClick={() => setData((current) => ({ ...current, mode: "household" }))}>Household</button><button className={data.mode === "business" ? "selected" : ""} onClick={() => setData((current) => ({ ...current, mode: "business" }))}>Business</button></div></div></Card>
        <Card id="tariff"><CardHeading title="Electricity rate" caption="Your rate is used for estimated costs across the app." /><div className="form-field tariff-setting"><label htmlFor="settings-tariff" className="form-label">Estimated rate per unit</label><div className="input-with-unit"><Input id="settings-tariff" type="number" min="1" step="0.01" value={data.tariff} onChange={(event) => updateTariff(event.target.value)} /><span className="input-unit">PKR / kWh</span></div><span className="form-hint">Editable demo value. Check your latest bill; tariffs can vary by provider, slab, taxes, and adjustments.</span></div></Card>
        <Card id="notifications"><CardHeading title="Notification preferences" caption="Saved locally; this demo does not send alerts." /><div className="setting-row"><div><div className="setting-title">Bill reminder</div><div className="setting-description">Keep the in-app reminder preference on.</div></div><Switch aria-label="Bill reminder in Settings" checked={data.notifications.billReminder} onCheckedChange={(checked) => setData((current) => ({ ...current, notifications: { ...current.notifications, billReminder: checked } }))} /></div><div className="setting-row"><div><div className="setting-title">High usage alert</div><div className="setting-description">Highlight your highest estimated appliance user.</div></div><Switch aria-label="High usage alert in Settings" checked={data.notifications.highUsage} onCheckedChange={(checked) => setData((current) => ({ ...current, notifications: { ...current.notifications, highUsage: checked } }))} /></div><Link className="help-link" to="/notifications">See all notification preferences <ArrowRight size={13} /></Link></Card>
        <div className="callout"><Info />This first-phase app is a frontend demo. Profile details, schedules, appliance data, and preferences are stored only in this browser and are not an account or cloud backup.</div>
      </div>
    </div>
  </div>;
}

export function AuthPage({ kind }: { kind: "login" | "signup" | "forgot" }) {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const login = kind === "login";
  const signup = kind === "signup";
  const title = login ? "Welcome back" : signup ? "Create your account" : "Reset your password";
  const subtitle = login ? "Sign in to pick up where you left off." : signup ? "Start understanding your electricity use." : "Enter the email address you use for your account.";
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) { setError("Please complete the required fields with valid details."); form.reportValidity(); return; }
    setError("");
    setNotice(login ? "Demo only: no sign-in service is connected. You can continue to the dashboard." : signup ? "Demo only: no account was created. You can explore the dashboard." : "Demo only: no reset email was sent. Authentication is not connected.");
  };
  return <div className="auth-page"><aside className="auth-aside"><Link to="/" className="auth-brand"><BrandLockup /></Link><div className="auth-aside-copy"><div className="auth-kicker"><Zap size={13} />ENERGY, UNDERSTOOD</div><h1>A little clarity can go a long way.</h1><p>Make sense of electricity use, keep an eye on your estimates, and find practical ways to save.</p><div className="auth-quote"><span>“</span><strong>Know what uses energy. Plan with confidence.</strong><small>Bijli Buddy · Pakistan</small></div></div><div className="auth-aside-foot">A local demo experience · No utility account connection</div></aside><main className="auth-form-wrap" dir="ltr"><div className="auth-form"><div className="auth-mobile-brand"><Link to="/"><BrandLockup /></Link></div><div className="auth-small-mark"><span className="brand-mark"><Zap size={20} fill="currentColor" /></span></div><h2>{title}</h2><p>{subtitle}</p><form onSubmit={submit}>
    {signup && <div className="form-field"><label className="form-label" htmlFor="auth-name">Full name</label><Input id="auth-name" type="text" placeholder="Your name" autoComplete="name" required /></div>}
    <div className="form-field"><label className="form-label" htmlFor="auth-email">Email address</label><Input id="auth-email" type="email" placeholder="you@example.com" autoComplete="email" required /></div>
    {kind !== "forgot" && <div className="form-field"><div className="auth-password-label"><label className="form-label" htmlFor="auth-password">Password</label>{login && <Link to="/forgot-password" className="text-link">Forgot password?</Link>}</div><Input id="auth-password" type="password" placeholder={signup ? "At least 8 characters" : "Enter your password"} autoComplete={signup ? "new-password" : "current-password"} minLength={8} required /></div>}
    {error && <p className="field-error" role="alert">{error}</p>}
    {notice ? <div className="auth-success" role="status"><Info size={17} /><span>{notice}{(login || signup) && <button className="auth-continue" onClick={() => void navigate({ to: "/" })}>Continue to dashboard <ArrowRight size={13} /></button>}</span></div> : <Button type="submit" className="auth-submit">{login ? "Sign in" : signup ? "Create account" : "Send reset instructions"}<ArrowRight /></Button>}
    </form><div className="auth-divider"><span>or</span></div><Button variant="outline" className="demo-login-button" onClick={() => void navigate({ to: "/" })}><Home />Continue to demo dashboard</Button><div className="auth-links"><span>{login ? "New to Bijli Buddy?" : "Already have an account?"}<Link to={login ? "/signup" : "/login"} className="text-link">{login ? "Create account" : "Sign in"}</Link></span>{kind === "forgot" && <Link to="/login" className="text-link">Back to sign in</Link>}</div><div className="demo-notice"><LockKeyhole size={13} />Frontend demo only. No account is created, and no password or email is sent anywhere.</div><div className="auth-legal">By continuing, you agree to use this preview as a demo only.</div></div></main></div>;
}