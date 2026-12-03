import { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import * as mammoth from "mammoth";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import {
  Activity,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  Clipboard,
  Copy,
  Download,
  FileText,
  FolderKanban,
  Gauge,
  Lightbulb,
  Link2,
  LayoutDashboard,
  MapPin,
  Moon,
  LockKeyhole,
  LogOut,
  PenLine,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Target,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import "./styles.css";
import "./enhancements.css";
import "./app.css";
import "./studio.css";
import "./privacy.css";
import "./diagnostic.css";
import "./phase3.css";
import "./redesign.css";
import { redactText } from "./privacy";
import { exportCareerBrief } from "./pdf";
import { UnifiedCvStudio } from "./unifiedStudio";
GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/5.4.54/pdf.worker.min.mjs";
type Tab =
  | "overview"
  | "cv"
  | "vacancies"
  | "applications"
  | "reports"
  | "settings";
type Job = {
  id: string;
  title: string;
  company: string;
  source: string;
  location: string;
  url?: string;
  description: string;
  status: "Saved" | "Applied" | "Interview" | "Offer" | "Closed";
  savedAt: string;
};
type Toast = { message: string; kind?: "ok" | "error" };
type LocalAccount = { name: string; email: string; passwordHash: string };
const demoCv = `Aruzhan S.\naruzhan.example@gmail.com · +7 701 555 12 34 · linkedin.com/in/aruzhan-s\n\nEDUCATION\nSDU University — BSc Information Systems, expected 2027\n\nEXPERIENCE\nStudent project — Campus Events Platform | Sep 2025 – May 2026\n• Built responsive React interfaces for students and event organisers.\n• Collaborated with 4 teammates using GitHub and weekly planning.\n• Presented product updates in English to a student audience.\n\nSKILLS\nReact, TypeScript, HTML/CSS, Figma, Git, SQL, English (B2)`;
const seedJobs: Job[] = [
  {
    id: "kaspi-frontend",
    title: "Junior Frontend Developer",
    company: "Kaspi.kz",
    source: "hh.kz",
    location: "Almaty · Hybrid",
    description:
      "We are looking for a final-year student or graduate who can build responsive web interfaces with React and TypeScript. You will work with a product team, communicate clearly in English and use Git. Experience with REST APIs is a plus.",
    status: "Interview",
    savedAt: "2 days ago",
  },
  {
    id: "kolesa-product",
    title: "Product Design Intern",
    company: "Kolesa Group",
    source: "LinkedIn",
    location: "Almaty · On-site",
    description:
      "Support a product designer with Figma, user research and clear presentation of interface ideas. English communication and portfolio projects are useful.",
    status: "Applied",
    savedAt: "4 days ago",
  },
  {
    id: "air-astana-analyst",
    title: "IT Business Analyst Trainee",
    company: "Air Astana",
    source: "enbek.kz",
    location: "Almaty · Remote",
    description:
      "We need a student who can communicate clearly, document requirements, work with a team and use Excel or SQL. English is a plus.",
    status: "Saved",
    savedAt: "Today",
  },
  {
    id: "choco-ux",
    title: "UX Research Intern",
    company: "Choco",
    source: "LinkedIn",
    location: "Almaty · Hybrid",
    description:
      "Sample opportunity: help plan interviews, synthesize user feedback and present insights to a product team. Portfolio projects and clear written communication are useful.",
    status: "Applied",
    savedAt: "6 days ago",
  },
  {
    id: "halyk-data",
    title: "Junior Data Analyst",
    company: "Halyk Bank",
    source: "hh.kz",
    location: "Almaty · Hybrid",
    description:
      "Sample opportunity: work with Excel and SQL, prepare clear reporting and support business teams with data-backed answers.",
    status: "Interview",
    savedAt: "1 week ago",
  },
  {
    id: "beeline-support",
    title: "Digital Product Intern",
    company: "Beeline Kazakhstan",
    source: "enbek.kz",
    location: "Almaty · On-site",
    description:
      "Sample opportunity: support product delivery, map customer journeys and collaborate with analysts and designers.",
    status: "Saved",
    savedAt: "Yesterday",
  },
  {
    id: "freedom-qa",
    title: "QA Engineer Intern",
    company: "Freedom Finance",
    source: "hh.kz",
    location: "Almaty · Hybrid",
    description:
      "Sample opportunity: test web flows, document bugs clearly and collaborate with developers in an agile team.",
    status: "Applied",
    savedAt: "3 days ago",
  },
  {
    id: "yandex-ops",
    title: "Operations Analyst Intern",
    company: "Yandex Qazaqstan",
    source: "LinkedIn",
    location: "Astana · Hybrid",
    description:
      "Sample opportunity: organize operational data, build concise reports and communicate findings across teams.",
    status: "Saved",
    savedAt: "Today",
  },
  {
    id: "magnum-marketing",
    title: "Digital Marketing Assistant",
    company: "Magnum",
    source: "hh.kz",
    location: "Almaty · On-site",
    description:
      "Sample opportunity: support campaign reporting, content coordination and performance analysis for digital channels.",
    status: "Offer",
    savedAt: "2 weeks ago",
  },
  {
    id: "bi-group",
    title: "Project Coordinator Intern",
    company: "BI Group",
    source: "enbek.kz",
    location: "Astana · On-site",
    description:
      "Sample opportunity: keep project documentation current, coordinate tasks and prepare meeting notes for a delivery team.",
    status: "Closed",
    savedAt: "3 weeks ago",
  },
  {
    id: "epm-design",
    title: "Junior UX/UI Designer",
    company: "EPAM Kazakhstan",
    source: "LinkedIn",
    location: "Remote · Kazakhstan",
    description:
      "Sample opportunity: create interface concepts in Figma, explain design decisions and refine work from feedback.",
    status: "Saved",
    savedAt: "Yesterday",
  },
  {
    id: "solva-cs",
    title: "Customer Success Associate",
    company: "Solva",
    source: "hh.kz",
    location: "Almaty · Hybrid",
    description:
      "Sample opportunity: support customers, document recurring issues and collaborate with product teams to improve the journey.",
    status: "Closed",
    savedAt: "1 month ago",
  },
];
const uid = () => Math.random().toString(36).slice(2, 9);
const mask = (s: string) =>
  s
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, "[email hidden]")
    .replace(
      /(?:\+7|8)\s?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/g,
      "[phone hidden]",
    )
    .replace(
      /(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com)\/[\w/-]+/gi,
      "[profile hidden]",
    );
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "CV";
const hashPassword = async (password: string) => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(password),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};
const storedAccounts = () => {
  try {
    return JSON.parse(
      localStorage.getItem("cvfit.localAccounts") || "[]",
    ) as LocalAccount[];
  } catch {
    return [];
  }
};
function App() {
  const [account, setAccount] = useState<LocalAccount | null>(() => {
    const email = localStorage.getItem("cvfit.localSession");
    return storedAccounts().find((item) => item.email === email) || null;
  });
  const completeSignIn = (nextAccount: LocalAccount) => {
    localStorage.setItem("cvfit.localSession", nextAccount.email);
    setAccount(nextAccount);
  };
  const signOut = () => {
    localStorage.removeItem("cvfit.localSession");
    setAccount(null);
  };
  return account ? (
    <Workspace account={account} onSignOut={signOut} />
  ) : (
    <AuthScreen onComplete={completeSignIn} />
  );
}
function AuthScreen({
  onComplete,
}: {
  onComplete: (account: LocalAccount) => void;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password)
      return setMessage("Enter your email and password.");
    if (mode === "signup" && name.trim().length < 2)
      return setMessage("Add the name you want to use in your workspace.");
    if (password.length < 6)
      return setMessage("Use at least 6 characters for your password.");
    setWorking(true);
    const accounts = storedAccounts();
    const passwordHash = await hashPassword(password);
    const existing = accounts.find((item) => item.email === normalizedEmail);
    if (mode === "signin") {
      if (!existing || existing.passwordHash !== passwordHash) {
        setMessage(
          "That email or password does not match this browser account.",
        );
      } else {
        onComplete(existing);
      }
    } else if (existing) {
      setMessage("An account with this email already exists in this browser.");
    } else {
      const account = {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
      };
      localStorage.setItem(
        "cvfit.localAccounts",
        JSON.stringify([...accounts, account]),
      );
      onComplete(account);
    }
    setWorking(false);
  };
  return (
    <main className="auth-shell">
      <section className="auth-intro">
        <button className="logo" type="button">
          <span>CV</span> Fit <i>Kz</i>
        </button>
        <div>
          <span className="eyebrow">
            <ShieldCheck size={14} /> PRIVATE CAREER WORKSPACE
          </span>
          <h1>
            Your next application, <em>more intentional.</em>
          </h1>
          <p>
            Build a truthful CV, track opportunities, and prepare your next move
            in one focused workspace.
          </p>
        </div>
        <div className="auth-benefits">
          <span>
            <Check size={15} /> Sample vacancies and reports ready to explore
          </span>
          <span>
            <Check size={15} /> CV details stay in this browser
          </span>
          <span>
            <Check size={15} /> Evidence-first career guidance
          </span>
        </div>
      </section>
      <section className="auth-card">
        <div className="auth-tabs">
          <button
            className={mode === "signup" ? "active" : ""}
            onClick={() => {
              setMode("signup");
              setMessage("");
            }}
          >
            Create account
          </button>
          <button
            className={mode === "signin" ? "active" : ""}
            onClick={() => {
              setMode("signin");
              setMessage("");
            }}
          >
            Sign in
          </button>
        </div>
        <div className="auth-heading">
          <div className="auth-icon">
            <UserRound size={22} />
          </div>
          <h2>{mode === "signup" ? "Start your workspace" : "Welcome back"}</h2>
          <p>
            {mode === "signup"
              ? "Create a simple local account to enter the demo workspace."
              : "Sign in with the account created in this browser."}
          </p>
        </div>
        <form onSubmit={submit}>
          {mode === "signup" && (
            <label>
              Your name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Aruzhan S."
                autoComplete="name"
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
            />
          </label>
          {message && <p className="auth-message">{message}</p>}
          <button className="primary auth-submit" disabled={working}>
            {working
              ? "Please wait…"
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
            <ChevronRight size={16} />
          </button>
        </form>
        <p className="auth-note">
          <LockKeyhole size={14} /> This is a browser-only demo sign-in. It is
          not a shared cloud account yet.
        </p>
      </section>
    </main>
  );
}
function Workspace({
  account,
  onSignOut,
}: {
  account: LocalAccount;
  onSignOut: () => void;
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [cv, setCv] = useState(
    () => localStorage.getItem("nextstep.cv") || demoCv,
  );
  const [jobs, setJobs] = useState<Job[]>(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("nextstep.jobs") || "[]",
      ) as Job[];
      return saved.length >= 8
        ? saved
        : [
            ...saved,
            ...seedJobs.filter(
              (seed) => !saved.some((job) => job.id === seed.id),
            ),
          ];
    } catch {
      return seedJobs;
    }
  });
  const [dark, setDark] = useState(
    () => localStorage.getItem("nextstep.dark") === "1",
  );
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("All sources");
  const [selected, setSelected] = useState<Job | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [cvMode, setCvMode] = useState<"edit" | "preview">("edit");
  const [coverJob, setCoverJob] = useState<Job | null>(null);
  const [cover, setCover] = useState("");
  const [url, setUrl] = useState("");
  useEffect(() => {
    localStorage.setItem("nextstep.cv", cv);
  }, [cv]);
  useEffect(() => {
    localStorage.setItem("nextstep.jobs", JSON.stringify(jobs));
  }, [jobs]);
  useEffect(() => {
    localStorage.setItem("nextstep.dark", dark ? "1" : "0");
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  const notify = (message: string, kind: "ok" | "error" = "ok") => {
    setToast({ message, kind });
    setTimeout(() => setToast(null), 3600);
  };
  const filtered = useMemo(
    () =>
      jobs.filter(
        (j) =>
          (source === "All sources" || j.source === source) &&
          `${j.title} ${j.company} ${j.location}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [jobs, query, source],
  );
  const score = useMemo(() => {
    let n = 0;
    if (cv.length > 280) n += 25;
    if (/\b(19|20)\d{2}\b/.test(cv)) n += 20;
    if (/[•-]\s/.test(cv)) n += 20;
    if (/\b(react|figma|python|excel|sql|java|typescript)/i.test(cv)) n += 20;
    if (/education|experience|skills/i.test(cv)) n += 15;
    return n;
  }, [cv]);
  const nav = (t: Tab) => {
    setTab(t);
    setSelected(null);
    scrollTo(0, 0);
  };
  const addUrl = async () => {
    if (!url.trim()) {
      notify("Paste a vacancy URL first.", "error");
      return;
    }
    try {
      new URL(url);
    } catch {
      notify("Use a full URL beginning with https://.", "error");
      return;
    }
    try {
      const response = await fetch("/api/fetch-vacancy", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Could not import this vacancy.");
      const job: Job = {
        id: uid(),
        title: data.title || "Untitled vacancy",
        company: data.company || "Company not listed",
        source: data.source || "Imported link",
        location: data.city || "Location not listed",
        url: data.canonicalUrl || url,
        description:
          data.vacancyText || data.text || "No description was returned.",
        status: "Saved",
        savedAt: "Just now",
      };
      setJobs((x) => [job, ...x]);
      setSelected(job);
      setUrl("");
      notify("Vacancy imported. Review the source text before applying.");
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Could not import this link. Add the role manually instead.",
        "error",
      );
    }
  };
  const importFile = async (f: File) => {
    try {
      if (f.name.toLowerCase().endsWith(".pdf")) {
        const data = await f.arrayBuffer();
        const pdf = await getDocument({ data }).promise;
        let text = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          text += content.items.map((x: any) => x.str).join(" ") + "\n";
        }
        setCv(text.trim());
        notify("PDF imported. Review the extracted text and formatting.");
      } else if (f.name.toLowerCase().endsWith(".docx")) {
        const result = await mammoth.extractRawText({
          arrayBuffer: await f.arrayBuffer(),
        });
        setCv(result.value.trim());
        notify("DOCX imported. Review the extracted text and formatting.");
      } else {
        const r = new FileReader();
        r.onload = () => {
          setCv(String(r.result || ""));
          notify("Text file imported. Review the formatting before saving.");
        };
        r.readAsText(f);
      }
    } catch {
      notify(
        "We could not read that file. Try a text-based PDF, DOCX, TXT, or MD file.",
        "error",
      );
    }
  };
  const draft = (job: Job) => {
    setCoverJob(job);
    setCover(
      `Dear ${job.company} team,\n\nI am excited to apply for the ${job.title} role. My experience with ${cv.match(/\b(React|TypeScript|Figma|SQL|Python|Excel)\b/i)?.[0] || "the skills described in my CV"} and my student project work make this an opportunity I would value.\n\nI would welcome the chance to discuss how my experience can support your team.\n\nBest regards,\nYour name`,
    );
  };
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="logo" onClick={() => nav("overview")}>
          <span>CV</span> Fit <i>Kz</i>
        </button>
        <div className="profile">
          <div className="avatar">{initials(account.name)}</div>
          <div>
            <b>{account.name}</b>
            <small>Local workspace</small>
          </div>
        </div>
        <nav className="side-nav">
          <small>WORKSPACE</small>
          <NavButton
            active={tab === "overview"}
            icon={<LayoutDashboard />}
            label="Overview"
            onClick={() => nav("overview")}
          />
          <NavButton
            active={tab === "cv"}
            icon={<FileText />}
            label="CV Studio"
            onClick={() => nav("cv")}
          />
          <NavButton
            active={tab === "vacancies"}
            icon={<Search />}
            label="Vacancies"
            onClick={() => nav("vacancies")}
            badge={jobs.length}
          />
          <NavButton
            active={tab === "applications"}
            icon={<BriefcaseBusiness />}
            label="Applications"
            onClick={() => nav("applications")}
          />
          <small>INSIGHTS</small>
          <NavButton
            active={tab === "reports"}
            icon={<Gauge />}
            label="Reports"
            onClick={() => nav("reports")}
          />
          <NavButton
            active={tab === "settings"}
            icon={<Settings />}
            label="Settings"
            onClick={() => nav("settings")}
          />
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-mini">
            <ShieldCheck size={15} />
            <span>
              <b>Private by default</b>
              <small>Your CV stays in this browser.</small>
            </span>
          </div>
          <button className="theme-switch" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={15} /> : <Moon size={15} />}{" "}
            {dark ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <span className="mobile-brand">
              CV Fit <i>Kz</i>
            </span>
            <div className="crumb">
              Workspace <ChevronRight size={14} />
              <b>{tab[0].toUpperCase() + tab.slice(1)}</b>
            </div>
          </div>
          <div className="top-actions">
            <span className="version-tag">CV Fit Kz · v2 Workspace</span>
            <button
              onClick={() =>
                notify("Your workspace is stored locally in this browser.")
              }
            >
              <ShieldCheck size={16} /> Private
            </button>
            <button className="icon-btn" onClick={() => setDark(!dark)}>
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button className="sign-out" onClick={onSignOut} title="Sign out">
              <LogOut size={16} /> <span>Sign out</span>
            </button>
            <div className="avatar small">{initials(account.name)}</div>
          </div>
        </header>
        {tab === "overview" && (
          <Overview
            score={score}
            jobs={jobs}
            onNav={nav}
            onDemo={() => {
              setCv(demoCv);
              notify("Demo CV loaded.");
              nav("cv");
            }}
          />
        )}
        {tab === "cv" && (
          <CVStudioPro
            cv={cv}
            setCv={setCv}
            score={score}
            mode={cvMode}
            setMode={setCvMode}
            importFile={importFile}
            notify={notify}
            onVacancies={() => nav("vacancies")}
          />
        )}{" "}
        {tab === "vacancies" && (
          <Vacancies
            jobs={filtered}
            query={query}
            setQuery={setQuery}
            source={source}
            setSource={setSource}
            url={url}
            setUrl={setUrl}
            addUrl={addUrl}
            select={setSelected}
            update={setJobs}
          />
        )}{" "}
        {tab === "applications" && (
          <Applications jobs={jobs} update={setJobs} onCover={draft} />
        )}{" "}
        {tab === "reports" && <Reports cv={cv} jobs={jobs} score={score} />}{" "}
        {tab === "settings" && (
          <SettingsPanel
            cv={cv}
            setCv={setCv}
            jobs={jobs}
            setJobs={setJobs}
            dark={dark}
            setDark={setDark}
            notify={notify}
          />
        )}{" "}
        {selected && (
          <JobDrawer
            job={selected}
            close={() => setSelected(null)}
            onApply={(s) => {
              setJobs((x) =>
                x.map((j) => (j.id === selected.id ? { ...j, status: s } : j)),
              );
              setSelected(null);
              notify(`Moved ${selected.title} to ${s}.`);
            }}
            onCover={() => {
              draft(selected);
              setSelected(null);
            }}
          />
        )}
        {coverJob && (
          <CoverModal
            job={coverJob}
            cover={cover}
            setCover={setCover}
            close={() => setCoverJob(null)}
            notify={notify}
          />
        )}{" "}
        {toast && (
          <div className={"toast " + (toast.kind || "")}>
            <Check size={16} />
            {toast.message}
          </div>
        )}
      </main>
    </div>
  );
}
function NavButton({
  active,
  icon,
  label,
  onClick,
  badge,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  badge?: number;
}) {
  return (
    <button
      className={"nav-item " + (active ? "active" : "")}
      onClick={onClick}
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && <em>{badge}</em>}
    </button>
  );
}
function Overview({
  score,
  jobs,
  onNav,
  onDemo,
}: {
  score: number;
  jobs: Job[];
  onNav: (t: Tab) => void;
  onDemo: () => void;
}) {
  return (
    <section className="page">
      <div className="welcome">
        <div>
          <span className="eyebrow">
            <Sparkles size={14} /> YOUR CAREER WORKSPACE
          </span>
          <h1>
            Make your next move
            <br />
            <em>more intentional.</em>
          </h1>
          <p>
            Track applications, sharpen your CV, and prepare for conversations
            ahead.
          </p>
        </div>
        <button className="primary" onClick={onDemo}>
          Open CV Studio <ChevronRight size={17} />
        </button>
      </div>
      <div className="metric-grid">
        <Metric
          icon={<Target />}
          label="CV readiness"
          value={`${score}%`}
          note={
            score >= 80 ? "Ready to review" : "A few improvements available"
          }
          tone="blue"
        />
        <Metric
          icon={<BriefcaseBusiness />}
          label="Active applications"
          value={String(jobs.filter((j) => j.status !== "Closed").length)}
          note="Keep your pipeline moving"
          tone="green"
        />
        <Metric
          icon={<Activity />}
          label="Saved vacancies"
          value={String(jobs.length)}
          note="Across your sources"
          tone="orange"
        />
        <Metric
          icon={<Lightbulb />}
          label="Next best action"
          value="CV Studio"
          note="Add one evidence bullet"
          tone="purple"
        />
      </div>
      <div className="overview-grid">
        <section className="panel next">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">RECOMMENDED NEXT</span>
              <h2>Turn one project into evidence.</h2>
            </div>
            <Lightbulb className="panel-icon" />
          </div>
          <p>
            Your CV mentions your project, but the strongest proof is still
            buried in the paragraph. Open CV Studio to turn it into a clear,
            truthful bullet.
          </p>
          <button className="text-link" onClick={() => onNav("cv")}>
            Improve my CV <ChevronRight size={15} />
          </button>
        </section>
        <section className="panel pipeline">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">APPLICATION PIPELINE</span>
              <h2>What needs attention?</h2>
            </div>
            <button className="text-link" onClick={() => onNav("applications")}>
              View all
            </button>
          </div>
          {jobs.slice(0, 3).map((j) => (
            <div className="mini-job" key={j.id}>
              <div className="company-mark">{j.company.slice(0, 1)}</div>
              <div>
                <b>{j.title}</b>
                <small>
                  {j.company} · {j.location}
                </small>
              </div>
              <Status status={j.status} />
            </div>
          ))}
        </section>
      </div>
      <section className="panel trust-strip">
        <ShieldCheck />
        <div>
          <b>Evidence-first feedback</b>
          <p>CV Fit Kz never turns “not mentioned” into “you cannot do it.”</p>
        </div>
        <button className="secondary" onClick={() => onNav("reports")}>
          See methodology
        </button>
      </section>
    </section>
  );
}
function Metric({
  icon,
  label,
  value,
  note,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  tone: string;
}) {
  return (
    <article className="metric">
      <div className={"metric-icon " + tone}>{icon}</div>
      <small>{label}</small>
      <strong>{value}</strong>
      <span>{note}</span>
    </article>
  );
}
function CVStudio({
  cv,
  setCv,
  score,
  mode,
  setMode,
  importFile,
  notify,
  onVacancies,
}: {
  cv: string;
  setCv: (s: string) => void;
  score: number;
  mode: "edit" | "preview";
  setMode: (m: "edit" | "preview") => void;
  importFile: (f: File) => void;
  notify: (s: string, k?: "ok" | "error") => void;
  onVacancies: () => void;
}) {
  const tips = [
    { ok: cv.length > 280, text: "Enough detail for a useful review." },
    {
      ok: /\b(19|20)\d{2}\b/.test(cv),
      text: "Add dates to each experience or project.",
    },
    {
      ok: /[•-]\s/.test(cv),
      text: "Use short bullet points to improve scanning.",
    },
    {
      ok: /\b(react|figma|python|excel|sql|java|typescript)/i.test(cv),
      text: "Name the tools you genuinely used.",
    },
    {
      ok: /education|experience|skills/i.test(cv),
      text: "Keep clear section headings.",
    },
  ];
  return (
    <section className="page">
      <div className="page-title">
        <div>
          <span className="eyebrow">
            <PenLine size={14} /> CV STUDIO
          </span>
          <h1>Your CV, in progress.</h1>
          <p>
            Make edits with live quality checks. Suggestions are structural;
            facts remain yours.
          </p>
        </div>
        <div className="button-row">
          <label className="upload-btn">
            <Upload size={16} /> Import text
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md,.text"
              onChange={(e) =>
                e.target.files?.[0] && importFile(e.target.files[0])
              }
            />
          </label>
          <button
            className="secondary"
            onClick={() => {
              setCv("");
              notify("CV cleared.", "error");
            }}
          >
            <Trash2 size={16} /> Clear
          </button>
        </div>
      </div>
      <div className="studio-grid">
        <section className="editor-card">
          <div className="editor-tabs">
            <button
              className={mode === "edit" ? "selected" : ""}
              onClick={() => setMode("edit")}
            >
              Edit text
            </button>
            <button
              className={mode === "preview" ? "selected" : ""}
              onClick={() => setMode("preview")}
            >
              Preview
            </button>
            <span>{cv.length.toLocaleString()} characters</span>
          </div>
          {mode === "edit" ? (
            <textarea
              className="cv-editor"
              value={cv}
              onChange={(e) => setCv(e.target.value)}
              placeholder="Paste your CV here…"
            />
          ) : (
            <pre className="cv-preview">
              {mask(cv) || "Your CV preview will appear here."}
            </pre>
          )}
          <div className="editor-footer">
            <span>
              <ShieldCheck size={15} /> Masking is applied before future
              analysis.
            </span>
            <button
              onClick={() =>
                navigator.clipboard
                  ?.writeText(cv)
                  .then(() => notify("CV copied to clipboard."))
              }
            >
              <Copy size={14} /> Copy
            </button>
          </div>
        </section>
        <aside className="side-card">
          <div className="score-ring">
            <b>{score}</b>
            <small>/100</small>
          </div>
          <h3>CV readiness</h3>
          <p>A checklist, not a hiring prediction.</p>
          <div className="tip-list">
            {tips.map((t) => (
              <div className={t.ok ? "tip pass" : "tip todo"} key={t.text}>
                {t.ok ? <Check size={14} /> : <span>!</span>}
                <p>{t.text}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
      <section className="studio-bottom">
        <div>
          <span className="eyebrow">NEXT BEST ACTION</span>
          <h2>Tailor this CV to a vacancy.</h2>
          <p>
            Choose a role, then compare your evidence requirement by
            requirement.
          </p>
        </div>
        <button className="primary" onClick={onVacancies}>
          Find a vacancy <ChevronRight size={16} />
        </button>
      </section>
    </section>
  );
}
function Vacancies({
  jobs,
  query,
  setQuery,
  source,
  setSource,
  url,
  setUrl,
  addUrl,
  select,
  update,
}: {
  jobs: Job[];
  query: string;
  setQuery: (s: string) => void;
  source: string;
  setSource: (s: string) => void;
  url: string;
  setUrl: (s: string) => void;
  addUrl: () => void;
  select: (j: Job) => void;
  update: React.Dispatch<React.SetStateAction<Job[]>>;
}) {
  const [manualOpen, setManualOpen] = useState(false);
  const [manual, setManual] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
  });
  const addManual = () => {
    if (!manual.title.trim() || !manual.company.trim()) return;
    const job: Job = {
      id: uid(),
      title: manual.title.trim(),
      company: manual.company.trim(),
      location: manual.location.trim() || "Location not listed",
      description: manual.description.trim() || "No description added.",
      source: "Manual entry",
      status: "Saved",
      savedAt: "Just now",
    };
    update((x) => [job, ...x]);
    setManual({ title: "", company: "", location: "", description: "" });
    setManualOpen(false);
  };
  const saved = jobs.filter((j) => j.status === "Saved").length;
  const active = jobs.filter(
    (j) => j.status === "Applied" || j.status === "Interview",
  ).length;
  const sources = new Set(jobs.map((j) => j.source)).size;
  return (
    <section className="page vacancies-page">
      <div className="page-title">
        <div>
          <span className="eyebrow">
            <Search size={14} /> VACANCY DISCOVERY
          </span>
          <h1>
            Find roles worth
            <br />
            <em>your next step.</em>
          </h1>
          <p>
            Search a focused shortlist, compare the opportunity, then move the
            roles you like straight into your application board.
          </p>
        </div>
        <button
          className="primary"
          onClick={() => document.getElementById("vacancy-url")?.focus()}
        >
          <Plus size={16} /> Import a vacancy
        </button>
      </div>
      <section className="vacancy-pulse">
        <article>
          <span>YOUR SHORTLIST</span>
          <strong>{saved}</strong>
          <small>roles ready to review</small>
        </article>
        <article>
          <span>ACTIVE APPLICATIONS</span>
          <strong>{active}</strong>
          <small>currently moving forward</small>
        </article>
        <article>
          <span>SOURCES WATCHED</span>
          <strong>{sources}</strong>
          <small>across your saved roles</small>
        </article>
        <div>
          <Sparkles size={18} />
          <p>
            <b>Make each application count.</b> Open a role, check its
            requirements, and tailor your CV before you apply.
          </p>
        </div>
      </section>
      <section className="vacancy-import">
        <div>
          <span>
            <Link2 size={15} /> ADD FROM A LINK
          </span>
          <b>Bring in a role you found elsewhere.</b>
          <small>
            Paste a public hh.kz or enbek.kz link to add it to your private
            workspace.
          </small>
        </div>
        <div className="import-bar">
          <input
            id="vacancy-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a public vacancy URL"
          />
          <button onClick={addUrl}>Import</button>
        </div>
        <button
          className="manual-add-button"
          onClick={() => setManualOpen((x) => !x)}
        >
          {manualOpen ? "Close manual entry" : "Add manually"}
        </button>
      </section>
      {manualOpen && (
        <section className="manual-vacancy-form">
          <div>
            <span>MANUAL ENTRY</span>
            <h2>Add a vacancy yourself</h2>
            <p>
              Use this when a link cannot be imported, or when someone shared a
              role directly with you.
            </p>
          </div>
          <div className="manual-fields">
            <input
              value={manual.title}
              onChange={(e) =>
                setManual((x) => ({ ...x, title: e.target.value }))
              }
              placeholder="Job title *"
            />
            <input
              value={manual.company}
              onChange={(e) =>
                setManual((x) => ({ ...x, company: e.target.value }))
              }
              placeholder="Company *"
            />
            <input
              value={manual.location}
              onChange={(e) =>
                setManual((x) => ({ ...x, location: e.target.value }))
              }
              placeholder="Location or work style"
            />
            <textarea
              value={manual.description}
              onChange={(e) =>
                setManual((x) => ({ ...x, description: e.target.value }))
              }
              placeholder="Paste a short job description or your notes"
            />
          </div>
          <button
            className="primary"
            disabled={!manual.title.trim() || !manual.company.trim()}
            onClick={addManual}
          >
            Save vacancy <Check size={15} />
          </button>
        </section>
      )}
      <section className="vacancy-results">
        <div className="vacancy-toolbar">
          <div>
            <h2>Explore opportunities</h2>
            <p>
              {jobs.length} role{jobs.length === 1 ? "" : "s"} match your
              current search.
            </p>
          </div>
          <div className="filter-row">
            <div className="search-field">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Role, company, or location…"
              />
            </div>
            <select
              aria-label="Filter vacancies by source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            >
              <option>All sources</option>
              <option>hh.kz</option>
              <option>LinkedIn</option>
              <option>enbek.kz</option>
            </select>
          </div>
        </div>
        {jobs.length === 0 ? (
          <div className="vacancy-empty">
            <Search size={24} />
            <b>No roles match yet.</b>
            <p>
              Try a different search, select another source, or import a vacancy
              link.
            </p>
          </div>
        ) : (
          <div className="job-grid enhanced-job-grid">
            {jobs.map((j, index) => (
              <article className="job-card enhanced-job-card" key={j.id}>
                <div className="job-card-top">
                  <div className="company-mark large">
                    {j.company.slice(0, 1)}
                  </div>
                  <div>
                    <Status status={j.status} />
                    <small className="fresh-role">
                      {index === 0 ? "NEW TO YOUR LIST" : "SAVED ROLE"}
                    </small>
                  </div>
                </div>
                <h3>{j.title}</h3>
                <p className="company-name">{j.company}</p>
                <p className="job-location">
                  <MapPin size={13} />
                  {j.location}
                </p>
                <div className="job-tags">
                  <span>{j.source}</span>
                  <span>Student-friendly</span>
                </div>
                <p className="job-excerpt">
                  {j.description.slice(0, 145)}
                  {j.description.length > 145 ? "…" : ""}
                </p>
                <div className="job-actions">
                  <button className="secondary" onClick={() => select(j)}>
                    Review role <ArrowUpRight size={14} />
                  </button>
                  {j.status === "Saved" ? (
                    <button
                      className="save-role"
                      onClick={() =>
                        update((x) =>
                          x.map((k) =>
                            k.id === j.id ? { ...k, status: "Applied" } : k,
                          ),
                        )
                      }
                    >
                      <BriefcaseBusiness size={14} /> Add to pipeline
                    </button>
                  ) : (
                    <button
                      className="save-role added"
                      onClick={() => select(j)}
                    >
                      <Check size={14} /> In pipeline
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
function Applications({
  jobs,
  update,
  onCover,
}: {
  jobs: Job[];
  update: React.Dispatch<React.SetStateAction<Job[]>>;
  onCover: (j: Job) => void;
}) {
  const ss: ["Saved", "Applied", "Interview", "Offer", "Closed"] = [
    "Saved",
    "Applied",
    "Interview",
    "Offer",
    "Closed",
  ];
  const count = (s: Job["status"]) => jobs.filter((j) => j.status === s).length;
  const active = jobs.filter((j) => j.status !== "Closed").length;
  const applied = count("Applied");
  const interviews = count("Interview");
  const momentum = active
    ? Math.round(((applied + interviews + count("Offer")) / active) * 100)
    : 0;
  const next =
    jobs.find((j) => j.status === "Interview") ||
    jobs.find((j) => j.status === "Applied") ||
    jobs.find((j) => j.status === "Saved");
  const advance = (job: Job) => {
    const at = ss.indexOf(job.status);
    if (at < ss.length - 1)
      update((x) =>
        x.map((k) => (k.id === job.id ? { ...k, status: ss[at + 1] } : k)),
      );
  };
  return (
    <section className="page applications-page">
      <div className="page-title">
        <div>
          <span className="eyebrow">
            <FolderKanban size={14} /> APPLICATIONS
          </span>
          <h1>Your application pipeline.</h1>
          <p>
            Keep every opportunity moving with a clear next action and an
            at-a-glance view of your momentum.
          </p>
        </div>
        <button
          className="primary"
          onClick={() =>
            document
              .querySelector<HTMLButtonElement>(
                ".kanban-col:first-child .pipeline-card button",
              )
              ?.focus()
          }
        >
          <Plus size={16} /> Review saved roles
        </button>
      </div>
      <section className="pipeline-overview">
        <article>
          <span>ACTIVE PIPELINE</span>
          <strong>{active}</strong>
          <small>{count("Saved")} waiting for your review</small>
        </article>
        <article>
          <span>IN PROGRESS</span>
          <strong>{applied + interviews}</strong>
          <small>
            {applied} applied · {interviews} interview
            {interviews === 1 ? "" : "s"}
          </small>
        </article>
        <article>
          <span>PIPELINE MOMENTUM</span>
          <strong>{momentum}%</strong>
          <div className="momentum-bar">
            <i style={{ width: `${momentum}%` }} />
          </div>
          <small>Roles beyond saved</small>
        </article>
        <aside className="next-action">
          <div>
            <span>FOCUS NEXT</span>
            <b>{next ? next.title : "Add your first opportunity"}</b>
            <small>
              {next
                ? `${next.company} · ${next.status === "Interview" ? "Prepare for the conversation" : next.status === "Applied" ? "Follow up and keep preparing" : "Review and tailor your CV"}`
                : "Your pipeline will appear here."}
            </small>
          </div>
          {next && (
            <button
              className="secondary"
              onClick={() =>
                next.status === "Saved" ? advance(next) : onCover(next)
              }
            >
              {next.status === "Saved" ? "Move to applied" : "Open cover draft"}{" "}
              <ChevronRight size={14} />
            </button>
          )}
        </aside>
      </section>
      <div className="board-heading">
        <div>
          <h2>Application board</h2>
          <p>
            Drag-free tracking: update a role’s stage from its card whenever
            something changes.
          </p>
        </div>
        <span>
          <CalendarDays size={14} /> Stored locally
        </span>
      </div>
      <div className="kanban upgraded-kanban">
        {ss.map((s, index) => (
          <section className={"kanban-col stage-" + s.toLowerCase()} key={s}>
            <div className="kanban-head">
              <div>
                <i>{String(index + 1).padStart(2, "0")}</i>
                <b>{s}</b>
              </div>
              <span>{count(s)}</span>
            </div>
            <div className="kanban-rule" />
            {jobs
              .filter((j) => j.status === s)
              .map((j) => (
                <article className="pipeline-card" key={j.id}>
                  <div className="pipeline-card-top">
                    <div className="company-mark">{j.company.slice(0, 1)}</div>
                    <Status status={j.status} />
                  </div>
                  <b>{j.title}</b>
                  <small>{j.company}</small>
                  <p>
                    <MapPin size={12} />
                    {j.location}
                  </p>
                  <div className="pipeline-meta">
                    <span>{j.source}</span>
                    <span>Saved {j.savedAt}</span>
                  </div>
                  <div className="pipeline-actions">
                    <select
                      aria-label={`Update status for ${j.title}`}
                      value={j.status}
                      onChange={(e) =>
                        update((x) =>
                          x.map((k) =>
                            k.id === j.id
                              ? {
                                  ...k,
                                  status: e.target.value as Job["status"],
                                }
                              : k,
                          ),
                        )
                      }
                    >
                      {ss.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    {s === "Saved" ? (
                      <button onClick={() => advance(j)}>
                        Move forward <ChevronRight size={13} />
                      </button>
                    ) : (
                      <button onClick={() => onCover(j)}>
                        <PenLine size={13} /> Cover letter
                      </button>
                    )}
                  </div>
                </article>
              ))}
            {count(s) === 0 && (
              <div className="empty-stage">
                <span>+</span>
                <p>
                  {s === "Saved"
                    ? "Save roles to review them here."
                    : `No ${s.toLowerCase()} roles yet.`}
                </p>
              </div>
            )}
          </section>
        ))}
      </div>
    </section>
  );
}
function Reports({
  cv,
  jobs,
  score,
}: {
  cv: string;
  jobs: Job[];
  score: number;
}) {
  const stages: Job["status"][] = [
    "Saved",
    "Applied",
    "Interview",
    "Offer",
    "Closed",
  ];
  const total = Math.max(jobs.length, 1);
  const count = (status: Job["status"]) =>
    jobs.filter((job) => job.status === status).length;
  const active = count("Applied") + count("Interview") + count("Offer");
  const responseRate = Math.round(
    ((count("Interview") + count("Offer")) / total) * 100,
  );
  const bySource = ["hh.kz", "LinkedIn", "enbek.kz"].map((source) => ({
    source,
    value: jobs.filter((job) => job.source === source).length,
  }));
  const focus = jobs
    .filter((job) => ["Interview", "Offer", "Applied"].includes(job.status))
    .slice(0, 4);
  const copyReport = () =>
    navigator.clipboard?.writeText(
      `CV Fit Kz · workspace report\nCV readiness: ${score}/100\nOpportunities tracked: ${jobs.length}\nActive pipeline: ${active}\nInterview / offer response rate: ${responseRate}%`,
    );
  return (
    <section className="page reports-page">
      <div className="reports-hero">
        <div>
          <span className="eyebrow">
            <Gauge size={14} /> CAREER REPORT
          </span>
          <h1>
            Your job search, <em>in focus.</em>
          </h1>
          <p>
            A practical snapshot of your CV, application pipeline, and the
            opportunities that need attention next.
          </p>
        </div>
        <div className="report-actions">
          <span>
            <ShieldCheck size={15} /> Private browser data
          </span>
          <button className="secondary" onClick={copyReport}>
            <Clipboard size={16} /> Copy summary
          </button>
        </div>
      </div>
      <section className="report-kpis">
        <article className="report-kpi primary">
          <span>CV READINESS</span>
          <strong>
            {score}
            <small>/100</small>
          </strong>
          <div className="progress">
            <i style={{ width: `${score}%` }} />
          </div>
          <p>
            {score >= 80
              ? "Your CV is ready to tailor."
              : "Add clearer evidence before sending."}
          </p>
        </article>
        <article className="report-kpi">
          <span>ACTIVE PIPELINE</span>
          <strong>{active}</strong>
          <p>
            {count("Applied")} applied · {count("Interview")} interviewing ·{" "}
            {count("Offer")} offer
          </p>
        </article>
        <article className="report-kpi">
          <span>RESPONSE RATE</span>
          <strong>
            {responseRate}
            <small>%</small>
          </strong>
          <p>Interview or offer stages out of all tracked roles.</p>
        </article>
        <article className="report-kpi">
          <span>CV LENGTH</span>
          <strong>
            {cv.trim() ? cv.trim().split(/\s+/).length : 0}
            <small> words</small>
          </strong>
          <p>Specific evidence matters more than word count.</p>
        </article>
      </section>
      <section className="report-layout">
        <article className="report-panel funnel-panel">
          <div className="report-panel-heading">
            <div>
              <span>APPLICATION FUNNEL</span>
              <h2>Where opportunities are moving</h2>
            </div>
            <small>{jobs.length} roles tracked</small>
          </div>
          <div className="funnel-list">
            {stages.map((stage, index) => (
              <div className="funnel-row" key={stage}>
                <span className={`funnel-index stage-${stage.toLowerCase()}`}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <b>{stage}</b>
                <div>
                  <i
                    style={{
                      width: `${Math.max(8, Math.round((count(stage) / total) * 100))}%`,
                    }}
                  />
                </div>
                <strong>{count(stage)}</strong>
              </div>
            ))}
          </div>
          <p className="report-caption">
            The goal is not to fill every column—it is to make the next honest,
            useful move for each role.
          </p>
        </article>
        <article className="report-panel sources-panel">
          <div className="report-panel-heading">
            <div>
              <span>SOURCE MIX</span>
              <h2>Where your roles came from</h2>
            </div>
          </div>
          {bySource.map((item) => (
            <div className="source-row" key={item.source}>
              <div>
                <b>{item.source}</b>
                <small>
                  {item.value} opportunity{item.value === 1 ? "" : "ies"}
                </small>
              </div>
              <div>
                <i
                  style={{
                    width: `${Math.max(8, Math.round((item.value / total) * 100))}%`,
                  }}
                />
              </div>
              <strong>{item.value}</strong>
            </div>
          ))}
          <div className="source-note">
            <Lightbulb size={17} />
            <p>
              <b>Healthy mix:</b> use multiple sources, then double down on the
              ones producing conversations.
            </p>
          </div>
        </article>
      </section>
      <section className="report-panel focus-panel">
        <div className="report-panel-heading">
          <div>
            <span>PRIORITY QUEUE</span>
            <h2>Roles needing attention</h2>
          </div>
          <span className="demo-chip">Sample workspace data</span>
        </div>
        <div className="focus-list">
          {focus.length ? (
            focus.map((job) => (
              <article key={job.id}>
                <div className="company-mark">{job.company.slice(0, 1)}</div>
                <div>
                  <b>{job.title}</b>
                  <small>
                    {job.company} · {job.location}
                  </small>
                </div>
                <Status status={job.status} />
                <p>
                  {job.status === "Interview"
                    ? "Prepare examples and questions."
                    : job.status === "Offer"
                      ? "Review the offer details and next steps."
                      : "Follow up thoughtfully and keep preparing."}
                </p>
              </article>
            ))
          ) : (
            <p className="empty-report">
              Move a saved role forward to create your priority queue.
            </p>
          )}
        </div>
      </section>
      <section className="report-panel report-guidance">
        <Target size={24} />
        <div>
          <span>ONE ACTION THIS WEEK</span>
          <h2>
            {count("Interview")
              ? "Prepare two evidence-based interview stories."
              : count("Applied")
                ? "Follow up on your strongest submitted application."
                : "Tailor your CV to one saved role."}
          </h2>
          <p>
            Keep claims factual: turn projects, coursework, and real outcomes
            into concrete evidence.
          </p>
        </div>
        <ShieldCheck size={24} />
      </section>
    </section>
  );
}
function SettingsPanel({
  cv,
  setCv,
  jobs,
  setJobs,
  dark,
  setDark,
  notify,
}: {
  cv: string;
  setCv: (s: string) => void;
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
  dark: boolean;
  setDark: (b: boolean) => void;
  notify: (s: string, k?: "ok" | "error") => void;
}) {
  return (
    <section className="page narrow">
      <div className="page-title">
        <div>
          <span className="eyebrow">
            <Settings size={14} /> SETTINGS
          </span>
          <h1>Your workspace, your rules.</h1>
          <p>Control local data, display preferences, and demo content.</p>
        </div>
      </div>
      <section className="settings-list">
        <article>
          <div>
            <b>Appearance</b>
            <p>Choose a comfortable reading mode.</p>
          </div>
          <button className="secondary" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={15} /> : <Moon size={15} />}{" "}
            {dark ? "Light mode" : "Dark mode"}
          </button>
        </article>
        <article>
          <div>
            <b>Export workspace</b>
            <p>Download your CV and vacancy metadata as JSON.</p>
          </div>
          <button
            className="secondary"
            onClick={() => {
              const b = new Blob([JSON.stringify({ cv, jobs }, null, 2)], {
                type: "application/json",
              });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(b);
              a.download = "cv-fit-kz-workspace.json";
              a.click();
              notify("Workspace export downloaded.");
            }}
          >
            <Download size={15} /> Export
          </button>
        </article>
        <article>
          <div>
            <b>Delete local data</b>
            <p>Remove your CV and application history from this browser.</p>
          </div>
          <button
            className="danger"
            onClick={() => {
              setCv("");
              setJobs([]);
              notify("Local workspace data deleted.", "error");
            }}
          >
            <Trash2 size={15} /> Delete data
          </button>
        </article>
      </section>
    </section>
  );
}
function Status({ status }: { status: Job["status"] }) {
  return (
    <span className={"status-pill " + status.toLowerCase()}>{status}</span>
  );
}
function JobDrawer({
  job,
  close,
  onApply,
  onCover,
}: {
  job: Job;
  close: () => void;
  onApply: (s: Job["status"]) => void;
  onCover: () => void;
}) {
  return (
    <div className="drawer-backdrop" onClick={close}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={close}>
          <X />
        </button>
        <span className="eyebrow">
          {job.source} · {job.location}
        </span>
        <h2>{job.title}</h2>
        <p className="company-name">{job.company}</p>
        <div className="drawer-copy">
          <b>Vacancy description</b>
          <p>{job.description}</p>
          <b>Next steps</b>
          <p>
            Review requirements, tailor your CV, then track the application
            here.
          </p>
        </div>
        <div className="drawer-actions">
          <button className="primary" onClick={() => onApply("Applied")}>
            Mark as applied
          </button>
          <button className="secondary" onClick={onCover}>
            Draft cover letter
          </button>
        </div>
      </aside>
    </div>
  );
}
function CoverModal({
  job,
  cover,
  setCover,
  close,
  notify,
}: {
  job: Job;
  cover: string;
  setCover: (s: string) => void;
  close: () => void;
  notify: (s: string) => void;
}) {
  return (
    <div className="modal-backdrop">
      <section className="cover-modal">
        <div className="modal-head">
          <div>
            <span className="eyebrow">COVER LETTER STUDIO</span>
            <h2>{job.title}</h2>
            <p>{job.company}</p>
          </div>
          <button className="close" onClick={close}>
            <X />
          </button>
        </div>
        <p className="modal-note">
          <ShieldCheck size={15} /> Draft uses only role text and skills visible
          in your CV. Verify every sentence.
        </p>
        <textarea value={cover} onChange={(e) => setCover(e.target.value)} />
        <div className="modal-actions">
          <button
            className="secondary"
            onClick={() =>
              navigator.clipboard
                ?.writeText(cover)
                .then(() => notify("Cover letter copied."))
            }
          >
            <Copy size={15} /> Copy
          </button>
          <button
            className="primary"
            onClick={() => notify("Cover letter saved in this browser.")}
          >
            Save draft <Check size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

function CVStudioPro({
  cv,
  setCv,
  score,
  mode,
  setMode,
  importFile,
  notify,
  onVacancies,
}: {
  cv: string;
  setCv: (s: string) => void;
  score: number;
  mode: "edit" | "preview";
  setMode: (m: "edit" | "preview") => void;
  importFile: (f: File) => void;
  notify: (s: string, k?: "ok" | "error") => void;
  onVacancies: () => void;
}) {
  const [view, setView] = useState<
    "edit" | "builder" | "preview" | "diagnostic"
  >("builder");
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [vacancy, setVacancy] = useState(
    () => localStorage.getItem("nextstep.vacancy") || "",
  );
  const [language, setLanguage] = useState("EN");
  const [employer, setEmployer] = useState("KZ Tech / Startup");
  const [analysis, setAnalysis] = useState<any>(null);
  const [analysing, setAnalysing] = useState(false);
  const [fetchingVacancy, setFetchingVacancy] = useState(false);
  const [fetchUrl, setFetchUrl] = useState("");
  const [savedAnalyses, setSavedAnalyses] = useState<any[]>(() =>
    JSON.parse(sessionStorage.getItem("nextstep.analyses") || "[]"),
  );
  const [compareMode, setCompareMode] = useState(false);
  const [importedVacancy, setImportedVacancy] = useState<any>(null);
  const [importError, setImportError] = useState("");
  const [name, setName] = useState(
    () => localStorage.getItem("nextstep.name") || "Aruzhan S.",
  );
  const [headline, setHeadline] = useState(
    () => localStorage.getItem("nextstep.headline") || "",
  );
  const [email, setEmail] = useState(
    () => localStorage.getItem("nextstep.email") || "",
  );
  const [phone, setPhone] = useState(
    () => localStorage.getItem("nextstep.phone") || "",
  );
  const [location, setLocation] = useState(
    () => localStorage.getItem("nextstep.location") || "Almaty, Kazakhstan",
  );
  const [education, setEducation] = useState(
    () => localStorage.getItem("nextstep.education") || "",
  );
  const [experience, setExperience] = useState(
    () => localStorage.getItem("nextstep.experience") || "",
  );
  const [skills, setSkills] = useState(
    () => localStorage.getItem("nextstep.skills") || "",
  );
  const [summary, setSummary] = useState(
    () => localStorage.getItem("nextstep.summary") || "",
  );
  const [privacyOn, setPrivacyOn] = useState(true);
  const [customRedactions, setCustomRedactions] = useState("");
  const [showRedacted, setShowRedacted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(900);
  const fields = [
    ["Name", name, setName],
    ["Professional headline", headline, setHeadline],
    ["Email", email, setEmail],
    ["Phone", phone, setPhone],
    ["Location", location, setLocation],
    ["Education", education, setEducation],
    ["Experience", experience, setExperience],
    ["Skills", skills, setSkills],
    ["Profile summary", summary, setSummary],
  ] as const;
  useEffect(() => {
    localStorage.setItem("nextstep.name", name);
    localStorage.setItem("nextstep.headline", headline);
    localStorage.setItem("nextstep.email", email);
    localStorage.setItem("nextstep.phone", phone);
    localStorage.setItem("nextstep.location", location);
    localStorage.setItem("nextstep.education", education);
    localStorage.setItem("nextstep.experience", experience);
    localStorage.setItem("nextstep.skills", skills);
    localStorage.setItem("nextstep.summary", summary);
  }, [
    name,
    headline,
    email,
    phone,
    location,
    education,
    experience,
    skills,
    summary,
  ]);
  useEffect(() => {
    localStorage.setItem("nextstep.vacancy", vacancy);
  }, [vacancy]);
  useEffect(() => {
    sessionStorage.setItem(
      "nextstep.analyses",
      JSON.stringify(savedAnalyses.slice(-5)),
    );
  }, [savedAnalyses]);
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => setSecondsLeft((x) => x - 1), 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);
  const generated = () =>
    [
      name,
      headline,
      [email, phone, location].filter(Boolean).join(" · "),
      "",
      summary && "PROFILE\n" + summary,
      education && "EDUCATION\n" + education,
      experience && "EXPERIENCE\n" + experience,
      skills && "SKILLS\n" + skills,
    ]
      .filter(Boolean)
      .join("\n\n");
  const applyGenerated = () => {
    setCv(generated());
    setView("preview");
    notify("Your structured resume was written into the CV preview.");
  };
  const fillFromCv = () => {
    const lines = cv.split("\n").filter(Boolean);
    if (!name && lines[0]) setName(lines[0]);
    const skillLine = lines.find((x) =>
      /react|typescript|figma|sql|python|excel/i.test(x),
    );
    if (skillLine && !skills) setSkills(skillLine.replace(/^skills:?/i, ""));
    if (!experience) {
      const start = cv.indexOf("EXPERIENCE");
      const end = cv.indexOf("SKILLS");
      if (start >= 0)
        setExperience(
          cv.slice(start + 10, end > start ? end : undefined).trim(),
        );
    }
    notify(
      "Detected text was placed into the form. Review every field before exporting.",
    );
  };
  const checks = [
    { ok: !!name, text: "Name is present" },
    { ok: !!headline, text: "Add a role headline" },
    { ok: !!summary, text: "Write a short profile summary" },
    { ok: !!experience, text: "Add at least one experience or project" },
    { ok: !!skills, text: "List your real skills" },
  ];
  const redacted = redactText(
    cv,
    customRedactions.split(",").map((x) => x.trim()),
  );
  const shred = () => {
    setCv("");
    localStorage.clear();
    sessionStorage.clear();
    setShowRedacted(false);
    notify("Your CV and local session data were shredded.", "error");
  };
  const timerLabel = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;
  const importVacancy = async () => {
    if (!fetchUrl.trim()) {
      setImportError("Paste a vacancy URL first.");
      return;
    }
    setFetchingVacancy(true);
    setImportError("");
    try {
      const r = await fetch("/api/fetch-vacancy", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: fetchUrl }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not import this vacancy.");
      setVacancy(d.vacancyText || d.text || "");
      setImportedVacancy(d);
      if (
        /bank|банк|kaspi|halyk|forte|jusan|bcc|freedom|kcell|beeline|air astana/i.test(
          d.company || "",
        )
      )
        setEmployer("Almaty Corporate / Bank");
      if (/[А-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі]/.test(d.vacancyText || d.text || ""))
        setLanguage("RU");
      notify(`Imported ${d.title || "vacancy"} from ${d.source || "source"}.`);
    } catch (e) {
      setImportError(
        e instanceof Error
          ? e.message
          : "Could not import this vacancy. Paste the description below.",
      );
    } finally {
      setFetchingVacancy(false);
    }
  };
  const runAnalysis = async () => {
    if (!vacancy.trim()) {
      notify("Paste a vacancy before analysis.", "error");
      return;
    }
    setAnalysing(true);
    try {
      const payload = {
        redactedCv: privacyOn ? redacted.text : cv,
        vacancy,
        language,
        employer,
      };
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data);
      setSavedAnalyses((x) =>
        [
          ...x,
          {
            id: uid(),
            role: vacancy.split(/\n/)[0] || "Target role",
            vacancy,
            analysis: data,
            createdAt: new Date().toISOString(),
          },
        ].slice(-5),
      );
      setView("diagnostic" as any);
      setActiveStep(3);
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Analysis failed. Start the API with npm run dev:api.",
        "error",
      );
    } finally {
      setAnalysing(false);
    }
  };
  return (
    <section className="page">
      <nav className="guided-steps" aria-label="CV workflow">
        <button
          className={activeStep === 1 ? "active" : ""}
          onClick={() => setActiveStep(1)}
        >
          <strong>1</strong>
          <span>
            <b>Your CV & Privacy</b>
            <small>Upload, redact, edit</small>
          </span>
        </button>
        <button
          className={activeStep === 2 ? "active" : ""}
          onClick={() => setActiveStep(2)}
        >
          <strong>2</strong>
          <span>
            <b>Target Vacancy</b>
            <small>Paste text or import link</small>
          </span>
        </button>
        <button
          className={activeStep === 3 ? "active" : ""}
          onClick={() => analysis && setActiveStep(3)}
          disabled={!analysis}
        >
          <strong>3</strong>
          <span>
            <b>Fit Diagnosis</b>
            <small>Evidence, fixes, export</small>
          </span>
        </button>
      </nav>
      <div className="page-title">
        <div>
          <span className="eyebrow">
            <PenLine size={14} /> CV STUDIO · RESUME BUILDER
          </span>
          <h1>Build a resume that is actually yours.</h1>
          <p>
            Upload or paste your CV, see fixes while you work, then complete the
            same core fields used by job boards.
          </p>
        </div>
        <div className="button-row">
          <label className="upload-btn">
            <Upload size={16} /> Upload CV
            <input
              type="file"
              accept=".pdf,.docx,.txt,.md,.text"
              onChange={(e) =>
                e.target.files?.[0] && importFile(e.target.files[0])
              }
            />
          </label>
          <button className="secondary" onClick={fillFromCv}>
            <Sparkles size={15} /> Detect fields
          </button>
        </div>
      </div>
      {activeStep === 1 && (
        <>
          <section className="privacy-shield">
            <div>
              <span className="eyebrow">
                <ShieldCheck size={14} /> PRIVACY SHIELD
              </span>
              <b>{privacyOn ? "Redaction is on" : "Redaction is off"}</b>
              <small>Auto-shred in {timerLabel}</small>
            </div>
            <div className="privacy-controls">
              <button
                className={privacyOn ? "toggle on" : "toggle"}
                onClick={() => setPrivacyOn(!privacyOn)}
              >
                <i />
              </button>
              <button
                className="secondary"
                onClick={() => setShowRedacted(!showRedacted)}
              >
                {showRedacted ? "Hide preview" : "Review redacted preview"}
              </button>
              <button className="danger" onClick={shred}>
                <Trash2 size={14} /> Shred my CV now
              </button>
            </div>
          </section>
          {showRedacted && (
            <section className="redacted-panel">
              <div>
                <b>Redacted text sent for analysis</b>
                <small>
                  {redacted.matches.length} item(s) hidden. Add custom words
                  separated by commas.
                </small>
              </div>
              <input
                value={customRedactions}
                onChange={(e) => setCustomRedactions(e.target.value)}
                placeholder="Optional: add a surname, school, or username"
              />
              <pre>{privacyOn ? redacted.text : cv}</pre>
            </section>
          )}
        </>
      )}
      {activeStep === 2 && (
        <>
          <section className="analysis-controls">
            <div>
              <span className="eyebrow">PHASE 2 · VACANCY DIAGNOSTIC</span>
              <h2>Check this CV against a real vacancy.</h2>
              {importedVacancy && (
                <div className="imported-vacancy-card">
                  <div>
                    <b>{importedVacancy.title}</b>
                    <small>
                      {importedVacancy.company || ""}
                      {importedVacancy.city ? " · " + importedVacancy.city : ""}
                    </small>
                  </div>
                  <span>Imported from {importedVacancy.source || "hh.kz"}</span>
                  {importedVacancy.keySkills?.length > 0 && (
                    <div className="imported-skills">
                      {importedVacancy.keySkills.map((s: string) => (
                        <i key={s}>{s}</i>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <textarea
                value={vacancy}
                onChange={(e) => setVacancy(e.target.value)}
                placeholder="Paste the vacancy text here…"
              />
              <button
                className="secondary clipboard-import"
                onClick={async () => {
                  try {
                    setVacancy(await navigator.clipboard.readText());
                    notify("Pasted vacancy text from clipboard.");
                  } catch {
                    notify(
                      "Clipboard access was blocked. Use Ctrl+V in the textarea.",
                      "error",
                    );
                  }
                }}
              >
                Paste from Clipboard
              </button>
              <div className="control-row">
                <label>
                  Output language
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option value="KZ">Қазақша (KZ)</option>
                    <option value="RU">Русский (RU)</option>
                    <option value="EN">English (EN)</option>
                  </select>
                </label>
                <label>
                  Employer context
                  <select
                    value={employer}
                    onChange={(e) => setEmployer(e.target.value)}
                  >
                    <option>Almaty Corporate / Bank</option>
                    <option>KZ Tech / Startup</option>
                    <option>International Remote</option>
                  </select>
                </label>
                <button
                  className="primary"
                  onClick={runAnalysis}
                  disabled={analysing}
                >
                  {analysing ? "Analyzing…" : "Analyze with evidence"}
                </button>
              </div>
            </div>
            <div className="url-import">
              <Link2 size={16} />
              <input
                value={fetchUrl}
                onChange={(e) => setFetchUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") importVacancy();
                }}
                placeholder="Paste hh.kz / enbek.kz vacancy URL"
              />
              <button onClick={importVacancy} disabled={fetchingVacancy}>
                {fetchingVacancy ? "Importing…" : "Import Vacancy"}
              </button>
            </div>
            {importError && (
              <div className="import-error">
                {importError}
                <button
                  className="secondary"
                  onClick={async () => {
                    try {
                      setVacancy(await navigator.clipboard.readText());
                      notify("Pasted vacancy text from clipboard.");
                    } catch {
                      notify(
                        "Clipboard access was blocked. Use Ctrl+V in the textarea.",
                        "error",
                      );
                    }
                  }}
                >
                  Paste from Clipboard
                </button>
              </div>
            )}
          </section>
        </>
      )}
      {activeStep === 3 && (
        <>
          {analysis && (
            <LiveDiagnosticPanel
              analysis={analysis}
              redactedCv={redacted.text}
              role={vacancy.split(/\n/)[0] || "Target role"}
              notify={notify}
              cv={cv}
              setCv={setCv}
              language={language}
            />
          )}
          {compareMode && (
            <ComparePanel
              items={savedAnalyses}
              setAnalysis={setAnalysis}
              setVacancy={setVacancy}
            />
          )}
        </>
      )}
      {activeStep === 1 && (
        <UnifiedCvStudio
          cv={cv}
          setCv={setCv}
          notify={notify}
          language={language}
          employer={employer}
        />
      )}
      <div className="studio-nav">
        <button
          className={compareMode ? "active" : ""}
          onClick={() => setCompareMode(!compareMode)}
        >
          <Activity size={15} /> Compare target roles
        </button>
        <button
          className={view === "builder" ? "active" : ""}
          onClick={() => setView("builder")}
        >
          <Clipboard size={15} /> Resume form
        </button>
        <button
          className={view === "edit" ? "active" : ""}
          onClick={() => setView("edit")}
        >
          <FileText size={15} /> Raw editor
        </button>
        <button
          className={view === "preview" ? "active" : ""}
          onClick={() => setView("preview")}
        >
          <Target size={15} /> Live preview
        </button>
        <span>{score}/100 readiness</span>
      </div>
      {activeStep === 1 && view === "builder" && (
        <div className="builder-layout">
          <section className="builder-card">
            <div className="builder-heading">
              <div>
                <span className="eyebrow">STEP 1 · REQUIRED DETAILS</span>
                <h2>Tell us about yourself.</h2>
              </div>
              <span className="autosave">
                <Check size={13} /> Auto-saved
              </span>
            </div>
            <div className="form-grid">
              {fields.slice(0, 5).map(([label, value, setter]) => (
                <label key={label}>
                  {label}
                  <input
                    value={value}
                    onChange={(e) =>
                      (setter as (s: string) => void)(e.target.value)
                    }
                    placeholder={"Add " + label.toLowerCase()}
                  />
                </label>
              ))}
            </div>
            <label>
              Profile summary
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="2–4 sentences about the value you bring. Use only true information."
              />
            </label>
            <label>
              Education
              <textarea
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="Degree, university, dates, relevant coursework…"
              />
            </label>
            <label>
              Experience and projects
              <textarea
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Role or project, dates, actions, outcomes. One bullet per line."
              />
            </label>
            <label>
              Skills
              <textarea
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, SQL, Figma… only skills you genuinely have."
              />
            </label>
            <div className="builder-actions">
              <button className="secondary" onClick={fillFromCv}>
                Fill from uploaded CV
              </button>
              <button className="primary" onClick={applyGenerated}>
                Generate resume <ChevronRight size={16} />
              </button>
            </div>
          </section>
          <aside className="builder-side">
            <div className="builder-score">
              <b>{checks.filter((x) => x.ok).length}</b>
              <span>of {checks.length} essentials ready</span>
            </div>
            {checks.map((x) => (
              <div
                className={x.ok ? "check-row done" : "check-row"}
                key={x.text}
              >
                {x.ok ? <Check size={14} /> : <span>!</span>}
                <p>{x.text}</p>
              </div>
            ))}
            <div className="builder-note">
              <ShieldCheck size={16} />
              <p>
                We can improve wording and structure, but we will never invent
                experience, grades, employers, or results.
              </p>
            </div>
          </aside>
        </div>
      )}
      {activeStep === 1 && view === "edit" && (
        <section className="editor-card">
          <div className="editor-tabs">
            <button className="selected">Edit text</button>
            <span>{cv.length.toLocaleString()} characters</span>
          </div>
          <textarea
            className="cv-editor"
            value={cv}
            onChange={(e) => setCv(e.target.value)}
            placeholder="Paste your CV here…"
          />
          <div className="editor-footer">
            <span>
              <ShieldCheck size={15} /> Personal details are masked before
              future analysis.
            </span>
            <button
              onClick={() =>
                navigator.clipboard
                  ?.writeText(cv)
                  .then(() => notify("CV copied to clipboard."))
              }
            >
              <Copy size={14} /> Copy
            </button>
          </div>
        </section>
      )}
      {activeStep === 1 && view === "preview" && (
        <section className="resume-preview-card">
          <div className="resume-actions">
            <span className="eyebrow">LIVE RESUME PREVIEW</span>
            <div>
              <button
                className="secondary"
                onClick={() =>
                  navigator.clipboard
                    ?.writeText(generated())
                    .then(() => notify("Resume copied."))
                }
              >
                <Copy size={14} /> Copy
              </button>
              <button className="primary" onClick={() => window.print()}>
                <Download size={14} /> Print / PDF
              </button>
            </div>
          </div>
          <article className="resume-paper">
            <h2>{name || "Your name"}</h2>
            <h3>{headline || "Professional headline"}</h3>
            <p className="resume-contact">
              {[email, phone, location].filter(Boolean).join(" · ") ||
                "Contact details"}
            </p>
            {summary && <ResumeBlock title="PROFILE" text={summary} />}{" "}
            {education && <ResumeBlock title="EDUCATION" text={education} />}{" "}
            {experience && <ResumeBlock title="EXPERIENCE" text={experience} />}{" "}
            {skills && <ResumeBlock title="SKILLS" text={skills} />}
          </article>
        </section>
      )}
      {activeStep === 1 && (
        <section className="studio-bottom">
          <div>
            <span className="eyebrow">NEXT STEP</span>
            <h2>Tailor this resume to a vacancy.</h2>
            <p>
              Once the fields are complete, choose a role and compare each
              requirement against your evidence.
            </p>
          </div>
          <button className="primary" onClick={onVacancies}>
            Find a vacancy <ChevronRight size={16} />
          </button>
        </section>
      )}
    </section>
  );
}

function LiveDiagnosticPanel({
  analysis,
  redactedCv,
  role,
  notify,
  cv,
  setCv,
  language,
}: {
  analysis: any;
  redactedCv: string;
  role: string;
  notify: (s: string, k?: "ok" | "error") => void;
  cv: string;
  setCv: (s: string) => void;
  language: string;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [mode, setMode] = useState<
    Record<string, "direct" | "transferable" | "gap_kit">
  >({});
  const [context, setContext] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [adjacent, setAdjacent] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Record<string, any>>({});
  const [added, setAdded] = useState<
    Record<string, { bullet: string; skill: string; previous: string }>
  >({});
  const [pulse, setPulse] = useState<string | null>(null);
  const [selected, setSelected] = useState(
    analysis.requirements?.[0]?.id || "",
  );
  const [rating, setRating] = useState<number | null>(null);
  const [reportTier, setReportTier] = useState<"free" | "detailed">("free");
  const reqs = analysis.requirements || [];
  const visibleReqs = reportTier === "detailed" ? reqs : reqs.slice(0, 3);
  const active = reqs.find((r: any) => r.id === selected) || reqs[0];
  const addedCount = Object.keys(added).length;
  const languageLabel = language || "EN";
  const starter = (skill: string, chip: string) =>
    ({
      "University Course / Lab": `In my university coursework, I used ${skill} to `,
      "Pet Project / GitHub": `In a pet project, I used ${skill} to `,
      "Hackathon / Case": `During a hackathon, I used ${skill} to `,
      "Internship / Freelance": `In an internship or freelance project, I used ${skill} to `,
    })[chip] || "I used this skill to ";
  const setChip = (req: any, chip: string) => {
    setContext((x) => ({ ...x, [req.id]: chip }));
    setNotes((x) => ({ ...x, [req.id]: starter(req.text, chip) }));
    setMode((x) => ({ ...x, [req.id]: "direct" }));
  };
  const addToCv = (id: string, bullet: string, skill: string) => {
    const previous = cv;
    const cleanBullet = bullet.replace(/^[-•]\s*/, "").trim();
    if (!cleanBullet) return;
    let next = cv;
    const skillLine = /^SKILLS\s*$/im;
    const experienceLine = /^(EXPERIENCE|EXPERIENCE & PROJECTS)\s*$/im;
    if (
      skill &&
      !new RegExp(
        `\\b${skill.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}\\b`,
        "i",
      ).test(cv)
    ) {
      if (skillLine.test(next))
        next = next.replace(/^(SKILLS\s*)$/im, `$1\\n${skill}`);
      else next += `\\n\\nSKILLS\\n${skill}`;
    }
    if (
      !new RegExp(
        cleanBullet.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&"),
        "i",
      ).test(next)
    ) {
      if (experienceLine.test(next))
        next = next.replace(
          /^(EXPERIENCE(?: & PROJECTS)?\s*)$/im,
          `$1\\n• ${cleanBullet}`,
        );
      else next += `\\n\\nEXPERIENCE & PROJECTS\\n• ${cleanBullet}`;
    }
    setCv(next);
    setAdded((x) => ({ ...x, [id]: { bullet: cleanBullet, skill, previous } }));
    setPulse(id);
    window.setTimeout(() => setPulse(null), 1400);
    notify("Added to CV and rechecked for privacy.");
  };
  const undo = (id: string) => {
    const item = added[id];
    if (!item) return;
    setCv(item.previous);
    setAdded((x) => {
      const n = { ...x };
      delete n[id];
      return n;
    });
    notify("Change undone.");
  };
  const runGuard = async (req: any) => {
    const currentMode = mode[req.id] || "direct";
    if (currentMode !== "gap_kit" && !notes[req.id]?.trim()) {
      notify("Add a short note first.", "error");
      return;
    }
    try {
      const response = await fetch("/api/honesty-bullet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          skill: req.text,
          notes: notes[req.id] || "",
          context: context[req.id] || "",
          adjacentTool: adjacent[req.id] || "",
          mode: currentMode,
          language: languageLabel,
          cvStrengths: cv.slice(0, 1600),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Honesty Guard failed");
      setResult((x) => ({ ...x, [req.id]: data }));
      notify("Live Co-Pilot suggestion ready.");
    } catch (e) {
      notify(
        e instanceof Error ? e.message : "Could not generate a suggestion.",
        "error",
      );
    }
  };
  const download = () => {
    const blob = new Blob([cv], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "cv-fit-kz-tailored-cv.txt";
    link.click();
    URL.revokeObjectURL(url);
    notify("Tailored CV downloaded.");
  };
  const rate = (value: number) => {
    setRating(value);
    sessionStorage.setItem("nextstep.fitDiagnosisRating", String(value));
    notify("Thanks for your feedback!");
  };
  const statusFor = (req: any) => (added[req.id] ? "added" : req.status);
  return (
    <section className="diagnostic live-copilot">
      <div className="diagnostic-head">
        <div>
          <span className="eyebrow">
            <Sparkles size={14} /> LIVE CV CO-PILOT
          </span>
          <h2>Evidence, not a mystery score.</h2>
          <div className="copilot-actions">
            <button
              className="secondary brief-button"
              onClick={() =>
                exportCareerBrief(role, analysis)
                  .then(() => notify("Career Centre Brief PDF downloaded."))
                  .catch(() => notify("Could not create the PDF.", "error"))
              }
            >
              <Download size={14} /> Export Career Centre Brief (PDF)
            </button>
            <button className="primary" onClick={download}>
              <Download size={14} /> Download Tailored CV
            </button>
          </div>
          <p>
            Live evidence review · {addedCount} verified addition
            {addedCount === 1 ? "" : "s"} ·{" "}
            <b>{analysis.demoMode ? "Demo Mode" : "Live Analysis (Gemini)"}</b>
          </p>
        </div>
        {analysis.realityCheck?.flagged && (
          <div className="reality-flag">
            <span>⚠ Vacancy reality check</span>
            <p>{analysis.realityCheck.message}</p>
          </div>
        )}
      </div>
      <section
        className="report-tier-switch"
        aria-label="Diagnostic report type"
      >
        <div>
          <span>REPORT TYPE</span>
          <b>
            {reportTier === "free"
              ? "Free basic check"
              : "Detailed report · 1,000 ₸"}
          </b>
          <small>
            {reportTier === "free"
              ? "See your top 3 requirements and the overall result."
              : "Full evidence, every requirement, truthful edits, and gap tools."}
          </small>
        </div>
        <div className="tier-buttons">
          <button
            className={reportTier === "free" ? "active" : ""}
            onClick={() => setReportTier("free")}
          >
            Free check
          </button>
          <button
            className={reportTier === "detailed" ? "active premium" : "premium"}
            onClick={() => setReportTier("detailed")}
          >
            Detailed · 1,000 ₸
          </button>
        </div>
      </section>
      <div className="copilot-meter">
        <b>{(analysis.summary?.strong || 0) + addedCount} matched</b>
        <span>
          {reportTier === "free"
            ? `${Math.max(reqs.length - 3, 0)} more requirement${reqs.length - 3 === 1 ? "" : "s"} in the detailed report.`
            : "Privacy-safe CV updates stay local in this browser."}
        </span>
      </div>
      <section className="fit-feedback" aria-label="Fit diagnosis feedback">
        <div>
          <b>
            {rating
              ? "Thanks — your rating was saved."
              : "How useful was this fit diagnosis?"}
          </b>
          <small>
            {rating ? `${rating} out of 5 stars` : "One tap is all it takes."}
          </small>
        </div>
        <div
          className="star-rating"
          role="group"
          aria-label="Rate this diagnosis from 1 to 5 stars"
        >
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              className={rating !== null && value <= rating ? "selected" : ""}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              aria-pressed={rating === value}
              onClick={() => rate(value)}
            >
              <Star
                size={22}
                fill={
                  rating !== null && value <= rating ? "currentColor" : "none"
                }
              />
            </button>
          ))}
        </div>
      </section>
      <div className="evidence-grid">
        <div className="requirements-list">
          <div className="evidence-title">
            VACANCY REQUIREMENTS{" "}
            <span>
              {reqs.filter((r: any) => statusFor(r) === "strong").length} strong
              · {reqs.filter((r: any) => statusFor(r) === "weak").length} weak ·{" "}
              {reqs.filter((r: any) => statusFor(r) === "missing").length}{" "}
              missing · {addedCount} added
            </span>
          </div>
          {visibleReqs.map((req: any) => (
            <article
              className={
                "requirement-wrap " + (selected === req.id ? "selected" : "")
              }
              key={req.id}
            >
              <button
                className="requirement-card"
                onClick={() => setSelected(req.id)}
              >
                <span className={"req-dot " + statusFor(req)} />
                <span>
                  <b>{req.text}</b>
                  <small>
                    {statusFor(req) === "added"
                      ? "Added · Verified"
                      : statusFor(req) === "missing"
                        ? "Not evidenced in CV"
                        : req.reason}
                  </small>
                </span>
                <ChevronRight size={15} />
              </button>
              {reportTier === "detailed" &&
                (req.status === "missing" || req.status === "weak") &&
                !added[req.id] && (
                  <button
                    className="close-gap"
                    onClick={() => setOpenId(openId === req.id ? null : req.id)}
                  >
                    {openId === req.id ? "− Close drawer" : "+ Close this gap"}
                  </button>
                )}
              {added[req.id] && (
                <div className="added-state">
                  <span>✓ Added · Verified</span>
                  <button onClick={() => undo(req.id)}>Undo</button>
                </div>
              )}
              {reportTier === "detailed" &&
                openId === req.id &&
                !added[req.id] && (
                  <div className="gap-drawer">
                    <div className="drawer-modes">
                      <button
                        className={mode[req.id] === "direct" ? "selected" : ""}
                        onClick={() =>
                          setMode((x) => ({ ...x, [req.id]: "direct" }))
                        }
                      >
                        Yes, I used this
                      </button>
                      <button
                        className={
                          mode[req.id] === "transferable" ? "selected" : ""
                        }
                        onClick={() =>
                          setMode((x) => ({ ...x, [req.id]: "transferable" }))
                        }
                      >
                        I know a similar tool
                      </button>
                      <button
                        className={mode[req.id] === "gap_kit" ? "selected" : ""}
                        onClick={() =>
                          setMode((x) => ({ ...x, [req.id]: "gap_kit" }))
                        }
                      >
                        No, true skill gap
                      </button>
                    </div>
                    {mode[req.id] === "direct" && (
                      <>
                        <div className="context-chips">
                          {[
                            "University Course / Lab",
                            "Pet Project / GitHub",
                            "Hackathon / Case",
                            "Internship / Freelance",
                          ].map((chip) => (
                            <button
                              className={
                                context[req.id] === chip ? "selected" : ""
                              }
                              key={chip}
                              onClick={() => setChip(req, chip)}
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                        <input
                          value={notes[req.id] || ""}
                          onChange={(e) =>
                            setNotes((x) => ({
                              ...x,
                              [req.id]: e.target.value,
                            }))
                          }
                          placeholder="Add a few words about what you did…"
                        />
                      </>
                    )}
                    {mode[req.id] === "transferable" && (
                      <>
                        <input
                          value={adjacent[req.id] || ""}
                          onChange={(e) =>
                            setAdjacent((x) => ({
                              ...x,
                              [req.id]: e.target.value,
                            }))
                          }
                          placeholder="Adjacent tool you know (e.g. MySQL)"
                        />
                        <input
                          value={notes[req.id] || ""}
                          onChange={(e) =>
                            setNotes((x) => ({
                              ...x,
                              [req.id]: e.target.value,
                            }))
                          }
                          placeholder="Where you used it and what you did…"
                        />
                      </>
                    )}
                    {mode[req.id] === "gap_kit" && (
                      <p className="gap-copy">
                        Generate a transparent cover-letter line and HR answer
                        using your existing strengths.
                      </p>
                    )}
                    <button
                      className="primary guard-run"
                      onClick={() => runGuard(req)}
                    >
                      {mode[req.id] === "gap_kit"
                        ? "Create honest gap kit"
                        : "Create truthful bullet"}
                    </button>
                    {result[req.id] && (
                      <div className="guard-result">
                        {result[req.id].bullet && (
                          <>
                            <p>{result[req.id].bullet}</p>
                            <small>
                              {result[req.id].skillKeyword || req.text}
                            </small>
                            <button
                              className="primary"
                              onClick={() =>
                                addToCv(
                                  req.id,
                                  result[req.id].bullet,
                                  result[req.id].skillKeyword || req.text,
                                )
                              }
                            >
                              Add directly to CV
                            </button>
                          </>
                        )}
                        {result[req.id].coverLetterLine && (
                          <>
                            <b>Cover Letter</b>
                            <p>{result[req.id].coverLetterLine}</p>
                            <b>HR Interview Answer</b>
                            <p>{result[req.id].interviewAnswer}</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
            </article>
          ))}
        </div>
        <div className={"cv-evidence " + (pulse ? "added-pulse" : "")}>
          <div className="evidence-title">
            REDACTED CV TEXT <span>live preview</span>
          </div>
          <pre>
            {active?.evidenceQuote ? (
              <>
                {redactedCv.slice(
                  0,
                  Math.max(0, redactedCv.indexOf(active.evidenceQuote)),
                )}
                <mark>{active.evidenceQuote}</mark>
                {redactedCv.slice(
                  redactedCv.indexOf(active.evidenceQuote) +
                    active.evidenceQuote.length,
                )}
              </>
            ) : (
              redactedCv
            )}
          </pre>
          {active && (
            <div className="explanation">
              <b>{active.text}</b>
              <p>{active.reason}</p>
              <small>Vacancy reference: “{active.vacancyQuote}”</small>
            </div>
          )}
        </div>
      </div>
      {reportTier === "detailed" ? (
        <div className="diff-section">
          <div className="evidence-title">
            TOP IMPACT EDITS <span>grounded in your source text</span>
          </div>
          <div className="diff-grid">
            {(analysis.topEdits || []).slice(0, 3).map((edit: any) => (
              <article className="diff-card" key={edit.id}>
                <span className="diff-label">ORIGINAL BULLET</span>
                <p className="original">{edit.originalBullet}</p>
                <span className="diff-label">TRUTHFUL SUGGESTION</span>
                <p className="suggested">{edit.suggestedEdit}</p>
                <p className="why">
                  <b>Why this matters:</b> {edit.why}
                </p>
                <div>
                  <button
                    className="secondary"
                    onClick={() =>
                      navigator.clipboard
                        ?.writeText(edit.suggestedEdit)
                        .then(() => notify("Copied to clipboard."))
                    }
                  >
                    <Copy size={13} /> Copy edit
                  </button>
                  <button
                    className="primary"
                    onClick={() =>
                      addToCv(
                        edit.requirementId || edit.id,
                        edit.suggestedEdit,
                        edit.requirementId
                          ? reqs.find((r: any) => r.id === edit.requirementId)
                              ?.text || ""
                          : "",
                      )
                    }
                  >
                    Add directly to CV
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <section className="premium-preview">
          <div>
            <span>DETAILED REPORT · 1,000 ₸</span>
            <h3>Unlock evidence-based edits and your full requirement list.</h3>
            <p>
              Show the difference: the paid report adds every gap, source
              quotes, editable truthful suggestions, and the CV co-pilot tools.
            </p>
          </div>
          <button className="primary" onClick={() => setReportTier("detailed")}>
            View detailed demo <ChevronRight size={16} />
          </button>
        </section>
      )}
    </section>
  );
}
function ResumeBlock({ title, text }: { title: string; text: string }) {
  return (
    <section className="resume-block">
      <b>{title}</b>
      <p>{text}</p>
    </section>
  );
}
function wrapCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = String(text).split(/\s+/);
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
}
function ComparePanel({
  items,
  setAnalysis,
  setVacancy,
}: {
  items: any[];
  setAnalysis: (x: any) => void;
  setVacancy: (x: string) => void;
}) {
  const counts = new Map<string, number>();
  for (const item of items)
    for (const req of item.analysis?.requirements || [])
      if (req.status === "missing" || req.status === "weak")
        counts.set(req.text, (counts.get(req.text) || 0) + 1);
  const recurring = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return (
    <section className="compare-panel">
      <div className="compare-head">
        <div>
          <span className="eyebrow">
            <Activity size={14} /> COMPARE TARGET ROLES
          </span>
          <h2>Silence patterns across your roles.</h2>
          <p>
            {items.length} of 5 vacancy checks saved in this session. Repeated
            gaps are patterns to investigate, not proof that you lack a skill.
          </p>
        </div>
      </div>
      {items.length === 0 ? (
        <div className="empty-state">
          <FolderKanban />
          <p>Analyze a vacancy to add it here.</p>
        </div>
      ) : (
        <>
          <div className="compare-summary">
            {recurring.length ? (
              recurring.slice(0, 4).map(([text, count]) => (
                <article key={text}>
                  <strong>
                    {count} / {items.length}
                  </strong>
                  <span>
                    vacancies mention <b>{text}</b> as weak or missing
                  </span>
                </article>
              ))
            ) : (
              <p>No repeated weak or missing requirements yet.</p>
            )}
          </div>
          <div className="saved-role-list">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setAnalysis(item.analysis);
                  setVacancy(item.vacancy);
                }}
              >
                <span>
                  <b>{item.role}</b>
                  <small>{new Date(item.createdAt).toLocaleString()}</small>
                </span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function DiagnosticPanel({
  analysis,
  redactedCv,
  role,
  notify,
}: {
  analysis: any;
  redactedCv: string;
  role: string;
  notify: (s: string, k?: "ok" | "error") => void;
}) {
  const [selected, setSelected] = useState(
    analysis.requirements?.[0]?.id || "",
  );
  const [accepted, setAccepted] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, "yes" | "no">>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [generated, setGenerated] = useState<Record<string, string>>({});
  const [shared, setShared] = useState<string | null>(null);
  const active =
    analysis.requirements?.find((x: any) => x.id === selected) ||
    analysis.requirements?.[0];
  const submitHonesty = async (req: any) => {
    try {
      const response = await fetch("/api/honesty-bullet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ skill: req.text, notes: notes[req.id] }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setGenerated((x) => ({ ...x, [req.id]: data.bullet }));
      notify("Draft bullet generated. Verify every detail before keeping it.");
    } catch (e) {
      notify(
        e instanceof Error ? e.message : "Could not create the bullet.",
        "error",
      );
    }
  };
  const copy = (text: string) =>
    navigator.clipboard
      ?.writeText(text)
      .then(() => notify("Copied to clipboard."));
  const shareCard = async (edit: any) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#f7f9fd";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#14213d";
    ctx.font = "700 34px Arial";
    ctx.fillText("CV Fit KZ", 70, 90);
    ctx.font = "600 26px Arial";
    ctx.fillText(role.slice(0, 42), 70, 160);
    ctx.fillStyle = "#a53f3f";
    ctx.font = "22px Arial";
    ctx.fillText("BEFORE", 70, 270);
    ctx.fillStyle = "#7d3434";
    wrapCanvas(
      ctx,
      edit.originalBullet || "Not evidenced in CV",
      70,
      315,
      900,
      32,
    );
    ctx.fillStyle = "#26734e";
    ctx.font = "22px Arial";
    ctx.fillText("AFTER · TRUTHFUL EDIT", 70, 560);
    ctx.fillStyle = "#e4f4e9";
    ctx.fillRect(65, 595, 950, 210);
    ctx.fillStyle = "#1e6545";
    wrapCanvas(ctx, accepted[edit.id] || edit.suggestedEdit, 90, 650, 880, 32);
    ctx.fillStyle = "#8490a5";
    ctx.font = "18px Arial";
    ctx.fillText("Anonymized peer check · verify before using", 70, 1240);
    const url = canvas.toDataURL("image/png");
    setShared(url);
    const link = document.createElement("a");
    link.download = "cv-fit-peer-check.png";
    link.href = url;
    link.click();
    notify("Peer Check PNG downloaded.");
  };
  return (
    <section className="diagnostic">
      <div className="diagnostic-head">
        <div>
          <span className="eyebrow">
            <ShieldCheck size={14} /> ANTI-CHATGPT DIAGNOSTIC
          </span>
          <h2>Evidence, not a mystery score.</h2>
          <button
            className="secondary brief-button"
            onClick={() =>
              exportCareerBrief(role, analysis)
                .then(() => notify("Career Centre Brief PDF downloaded."))
                .catch(() => notify("Could not create the PDF.", "error"))
            }
          >
            <Download size={14} /> Export Career Centre Brief (PDF)
          </button>
          <p>
            Every match is checked against the redacted CV text.{" "}
            <b>
              {analysis.demoMode
                ? "Demo Mode — Add GEMINI_API_KEY in .env for live analysis"
                : "Live Analysis (Gemini)"}
            </b>
          </p>
        </div>
        {analysis.realityCheck?.flagged && (
          <div className="reality-flag">
            <span>⚠ Vacancy reality check</span>
            <p>{analysis.realityCheck.message}</p>
          </div>
        )}
      </div>
      <div className="evidence-grid">
        <div className="requirements-list">
          <div className="evidence-title">
            VACANCY REQUIREMENTS{" "}
            <span>
              {analysis.summary?.strong || 0} strong ·{" "}
              {analysis.summary?.weak || 0} weak ·{" "}
              {analysis.summary?.missing || 0} missing
            </span>
          </div>
          {(analysis.requirements || []).map((req: any) => (
            <button
              className={
                "requirement-card " + (selected === req.id ? "selected" : "")
              }
              key={req.id}
              onClick={() => setSelected(req.id)}
            >
              <span className={"req-dot " + req.status} />
              <span>
                <b>{req.text}</b>
                <small>
                  {req.status === "missing"
                    ? "Not evidenced in CV"
                    : req.reason}
                </small>
              </span>
              <ChevronRight size={15} />
            </button>
          ))}
        </div>
        <div className="cv-evidence">
          <div className="evidence-title">
            REDACTED CV TEXT <span>source text</span>
          </div>
          <pre>
            {active?.evidenceQuote ? (
              <>
                {redactedCv.slice(
                  0,
                  Math.max(0, redactedCv.indexOf(active.evidenceQuote)),
                )}
                <mark>{active.evidenceQuote}</mark>
                {redactedCv.slice(
                  redactedCv.indexOf(active.evidenceQuote) +
                    active.evidenceQuote.length,
                )}
              </>
            ) : (
              redactedCv
            )}
          </pre>
          {active && (
            <div className="explanation">
              <b>{active.text}</b>
              <p>{active.reason}</p>
              <small>Vacancy reference: “{active.vacancyQuote}”</small>
            </div>
          )}
        </div>
      </div>
      <div className="diff-section">
        <div className="evidence-title">
          TOP IMPACT EDITS <span>grounded in your source text</span>
        </div>
        <div className="diff-grid">
          {(analysis.topEdits || []).slice(0, 3).map((edit: any) => (
            <article className="diff-card" key={edit.id}>
              <span className="diff-label">ORIGINAL BULLET</span>
              <p className="original">{edit.originalBullet}</p>
              <span className="diff-label">TRUTHFUL SUGGESTION</span>
              <p className="suggested">
                {accepted[edit.id] || edit.suggestedEdit}
              </p>
              <p className="why">
                <b>Why this matters:</b> {edit.why}
              </p>
              <div>
                <button
                  className="secondary"
                  onClick={() => copy(edit.suggestedEdit)}
                >
                  <Copy size={13} /> Copy edit
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    setAccepted((x) => ({
                      ...x,
                      [edit.id]: edit.suggestedEdit,
                    }));
                    notify("Edit accepted into your working draft.");
                  }}
                >
                  {accepted[edit.id] ? "Accepted" : "Accept into draft"}
                </button>
                <button className="secondary" onClick={() => shareCard(edit)}>
                  Share for Peer Check
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="honesty-section">
        <div className="evidence-title">
          HONESTY GUARD <span>for missing requirements</span>
        </div>
        {(analysis.requirements || [])
          .filter((r: any) => r.status === "missing")
          .map((req: any) => (
            <article className="honesty-card" key={req.id}>
              <div>
                <b>
                  Did you ever use {req.text} in coursework, a lab, hackathon,
                  or personal project?
                </b>
                <p>
                  We will only turn your own notes into wording. No invented
                  numbers or tools.
                </p>
              </div>
              {!answers[req.id] && (
                <div className="honesty-actions">
                  <button
                    className="secondary"
                    onClick={() =>
                      setAnswers((x) => ({ ...x, [req.id]: "yes" }))
                    }
                  >
                    Yes, I have an example
                  </button>
                  <button
                    className="secondary"
                    onClick={() =>
                      setAnswers((x) => ({ ...x, [req.id]: "no" }))
                    }
                  >
                    No, this is a gap
                  </button>
                </div>
              )}
              {answers[req.id] === "yes" && (
                <div className="honesty-input">
                  <textarea
                    value={notes[req.id] || ""}
                    onChange={(e) =>
                      setNotes((x) => ({ ...x, [req.id]: e.target.value }))
                    }
                    placeholder="Write rough notes: where you used it and what you did…"
                  />
                  <button
                    className="primary"
                    onClick={() => submitHonesty(req)}
                    disabled={!notes[req.id]?.trim()}
                  >
                    Make truthful bullet
                  </button>
                  {generated[req.id] && (
                    <p className="generated-bullet">{generated[req.id]}</p>
                  )}
                </div>
              )}
              {answers[req.id] === "no" && (
                <div className="gap-tip">
                  <b>Honest cover letter tip</b>
                  <p>
                    You can acknowledge that {req.text} is not yet evidenced in
                    your CV. Emphasize adjacent projects you do have and your
                    plan to learn the missing area, without claiming experience
                    you do not have.
                  </p>
                </div>
              )}
            </article>
          ))}
      </div>
    </section>
  );
}
