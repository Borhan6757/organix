import { useEffect, useMemo, useState } from "react";
import {
  Activity, Bell, BookOpen, CalendarDays, CheckCircle2, ChevronRight,
  CircleDollarSign, ClipboardList, FileText, Globe2, HeartHandshake,
  Home, LogIn, LogOut, Menu, Settings, ShieldCheck, Users, Wallet
} from "lucide-react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db, firebaseReady } from "./firebase";

const copy = {
  bn: {
    subtitle: "সাংগঠনিক ব্যবস্থাপনা ব্যবস্থা",
    overview: "সারসংক্ষেপ", members: "সদস্য", committee: "কমিটি",
    meetings: "সভা", projects: "কার্যক্রম", finance: "আর্থিক হিসাব",
    notices: "নোটিশ", documents: "নথিপত্র", settings: "সেটিংস",
    login: "সদস্য লগইন", email: "ইমেইল", password: "পাসওয়ার্ড",
    signIn: "লগইন করুন", welcome: "স্বাগতম", organization: "ধনু মিয়ার বাপের বাড়ি একতা সংঘ",
    totalMembers: "মোট সদস্য", activeProjects: "চলমান কার্যক্রম",
    pendingApprovals: "অনুমোদনের অপেক্ষায়", recentNotices: "সাম্প্রতিক নোটিশ",
    quickLinks: "দ্রুত প্রবেশ", setup: "সিস্টেম সেটআপ প্রয়োজন",
    setupText: "Firebase প্রজেক্ট তৈরি করে src/firebase.js ফাইলে আপনার কনফিগারেশন বসান।",
    noData: "এখনো কোনো তথ্য যোগ করা হয়নি।", logout: "লগআউট",
    demo: "প্রিভিউ মোড", demoText: "এটি প্রাথমিক UI প্রিভিউ। Firebase সংযুক্ত না হওয়া পর্যন্ত কোনো তথ্য সংরক্ষণ হবে না।",
    access: "অনুমতি সীমাবদ্ধ", accessText: "আপনার অ্যাকাউন্টের জন্য এই বিভাগে প্রবেশের অনুমতি নেই।",
    loginError: "লগইন করা যায়নি। ইমেইল ও পাসওয়ার্ড যাচাই করুন।"
  },
  en: {
    subtitle: "Organization Management System",
    overview: "Overview", members: "Members", committee: "Committee",
    meetings: "Meetings", projects: "Activities", finance: "Finance",
    notices: "Notices", documents: "Documents", settings: "Settings",
    login: "Member login", email: "Email", password: "Password",
    signIn: "Sign in", welcome: "Welcome", organization: "Dhonu Miar Baper Bari Ekota Sangha",
    totalMembers: "Total members", activeProjects: "Active activities",
    pendingApprovals: "Pending approvals", recentNotices: "Recent notices",
    quickLinks: "Quick access", setup: "Setup required",
    setupText: "Create a Firebase project and add your configuration in src/firebase.js.",
    noData: "No information has been added yet.", logout: "Log out",
    demo: "Preview mode", demoText: "This is an initial UI preview. Data will not be saved until Firebase is connected.",
    access: "Restricted access", accessText: "Your account does not have permission to access this section.",
    loginError: "Could not sign in. Check your email and password."
  }
};

const nav = [
  ["overview", Home], ["members", Users], ["committee", ShieldCheck],
  ["meetings", CalendarDays], ["projects", HeartHandshake],
  ["finance", Wallet], ["notices", Bell], ["documents", FileText],
  ["settings", Settings]
];

export default function App() {
  const [lang, setLang] = useState("bn");
  const [section, setSection] = useState("overview");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [counts, setCounts] = useState({ members: 0, projects: 0, approvals: 0 });
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = copy[lang];

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u || !db) { setProfile(null); return; }
      // User profile must be provisioned by an administrator in Firestore.
      const { doc, getDoc } = await import("firebase/firestore");
      const snap = await getDoc(doc(db, "users", u.uid));
      setProfile(snap.exists() ? snap.data() : null);
    });
  }, []);

  useEffect(() => {
    if (!db || !user) return;
    const unsubscribers = [];
    const listen = (name, setter, filters = []) => {
      const q = filters.length ? query(collection(db, name), ...filters) : collection(db, name);
      unsubscribers.push(onSnapshot(q, (s) => setter(s.size), () => setter(0)));
    };
    listen("members", (v) => setCounts((c) => ({ ...c, members: v })), [where("status", "==", "active")]);
    listen("projects", (v) => setCounts((c) => ({ ...c, projects: v })), [where("status", "==", "active")]);
    listen("approvals", (v) => setCounts((c) => ({ ...c, approvals: v })), [where("status", "==", "pending")]);
    return () => unsubscribers.forEach((fn) => fn());
  }, [user]);

  const activeTitle = useMemo(() => t[section] || t.overview, [section, t]);

  async function login(e) {
    e.preventDefault(); setError("");
    if (!auth) return setError(t.setupText);
    try { await signInWithEmailAndPassword(auth, email.trim(), password); }
    catch { setError(t.loginError); }
  }

  if (!user) return (
    <main className="login-shell">
      <section className="login-card">
        <div className="brand-mark">O</div>
        <p className="eyebrow">ORGANIX · {t.subtitle}</p>
        <h1>{t.organization}</h1>
        <p className="muted">{t.login}</p>
        <form onSubmit={login} className="login-form">
          <label>{t.email}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>{t.password}<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          <button className="primary-btn" type="submit"><LogIn size={17}/>{t.signIn}</button>
        </form>
        {error && <p className="error">{error}</p>}
        {!firebaseReady && <div className="notice-box"><strong>{t.setup}</strong><p>{t.setupText}</p></div>}
        <div className="login-bottom"><span>© ORGANIX</span><button className="text-btn" onClick={() => setLang(lang === "bn" ? "en" : "bn")}><Globe2 size={15}/>{lang === "bn" ? "English" : "বাংলা"}</button></div>
      </section>
    </main>
  );

  const role = profile?.role || "member";
  const allowed = {
    admin: nav.map(([id]) => id),
    president: ["overview","members","committee","meetings","projects","finance","notices","documents"],
    general_secretary: ["overview","members","committee","meetings","projects","finance","notices","documents"],
    treasurer: ["overview","finance","documents"],
    member: ["overview","notices","projects","documents"]
  }[role] || ["overview","notices"];

  const titleMap = {
    overview: t.overview, members: t.members, committee: t.committee,
    meetings: t.meetings, projects: t.projects, finance: t.finance,
    notices: t.notices, documents: t.documents, settings: t.settings
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="side-brand"><div className="brand-mark small">O</div><div><b>ORGANIX</b><small>Ekota Sangha</small></div></div>
        <div className="side-label">{t.subtitle}</div>
        <nav>{nav.filter(([id]) => allowed.includes(id)).map(([id, Icon]) =>
          <button key={id} className={`nav-item ${section === id ? "selected" : ""}`} onClick={() => {setSection(id);setMobileOpen(false);}}>
            <Icon size={18}/><span>{titleMap[id]}</span><ChevronRight className="nav-chevron" size={15}/>
          </button>
        )}</nav>
        <div className="sidebar-bottom"><span className="online-dot"/><span>{profile?.name || user.email}</span></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}><Menu/></button>
          <div><span className="breadcrumb">ORGANIX /</span> <b>{activeTitle}</b></div>
          <div className="top-actions">
            <button className="text-btn" onClick={() => setLang(lang === "bn" ? "en" : "bn")}><Globe2 size={16}/>{lang === "bn" ? "EN" : "বাংলা"}</button>
            <button className="icon-btn" title={t.logout} onClick={() => signOut(auth)}><LogOut size={18}/></button>
          </div>
        </header>

        <div className="content">
          {!firebaseReady && <div className="notice-box"><strong>{t.demo}</strong><p>{t.demoText}</p></div>}
          <div className="page-heading"><div><p className="eyebrow">{t.organization}</p><h1>{section === "overview" ? t.welcome : activeTitle}</h1></div><span className="role-pill">{role.replaceAll("_"," ")}</span></div>

          {section === "overview" ? <>
            <div className="stats-grid">
              <Stat icon={Users} label={t.totalMembers} value={counts.members}/>
              <Stat icon={Activity} label={t.activeProjects} value={counts.projects}/>
              <Stat icon={CircleDollarSign} label={t.pendingApprovals} value={counts.approvals}/>
            </div>
            <div className="dashboard-grid">
              <section className="panel"><div className="panel-head"><h2>{t.quickLinks}</h2><ClipboardList size={18}/></div>
                <div className="quick-grid">{nav.filter(([id]) => allowed.includes(id) && id !== "overview").slice(0,6).map(([id, Icon]) =>
                  <button key={id} className="quick-link" onClick={() => setSection(id)}><span><Icon size={19}/></span><b>{titleMap[id]}</b><ChevronRight size={15}/></button>
                )}</div>
              </section>
              <section className="panel"><div className="panel-head"><h2>{t.recentNotices}</h2><Bell size={18}/></div><div className="empty-state"><BookOpen size={25}/><p>{t.noData}</p></div></section>
            </div>
          </> : (
            <section className="panel section-panel">
              <div className="empty-state"><CheckCircle2 size={30}/><h2>{activeTitle}</h2><p>{t.noData}</p><small>এই মডিউলটি পরবর্তী ডেভেলপমেন্ট ধাপে যুক্ত হবে।</small></div>
            </section>
          )}
          {profile?.status === "disabled" && <div className="notice-box warning">এই অ্যাকাউন্টটি নিষ্ক্রিয়। প্রশাসকের সঙ্গে যোগাযোগ করুন।</div>}
          {!profile && <div className="notice-box warning">এই অ্যাকাউন্টের ORGANIX user profile এখনো তৈরি হয়নি। প্রশাসকের সহায়তা নিন।</div>}
        </div>
        <footer>ORGANIX <span>·</span> {t.organization} <span>·</span> v1.0</footer>
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return <div className="stat-card"><div className="stat-icon"><Icon size={19}/></div><div><p>{label}</p><strong>{value}</strong></div></div>;
}