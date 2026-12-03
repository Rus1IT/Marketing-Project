import { useEffect, useMemo, useRef, useState } from "react";
import {
  Download,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  FileText,
  Eye,
  Code2,
  Undo2,
} from "lucide-react";
import { exportResumePdf } from "./pdf";

export type CvDocument = {
  basics: {
    fullName: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    links: string[];
    summary: string;
  };
  education: Array<{
    id: string;
    institution: string;
    degree: string;
    dates: string;
    details: string;
  }>;
  experience: Array<{
    id: string;
    title: string;
    organization: string;
    type: "work" | "project" | "hackathon" | "coursework";
    dates: string;
    bullets: string[];
  }>;
  skills: {
    technical: string[];
    soft: string[];
    languages: Array<{ name: string; level: string }>;
  };
};
const id = () => Math.random().toString(36).slice(2, 8);
const sampleMarkdown = `# Aigerim N.

**Frontend Developer**

aigerim@example.com | +7 701 123 45 67 | Almaty | linkedin.com/in/aigerim

## Summary
Information systems student building accessible web products.

## Education
**SDU University** — Almaty
BSc Information Systems | 2023–2027

## Experience & Projects
**Campus Events Platform — Student Project**
Almaty | 2025–2026
- Built responsive React interfaces for students.
- Collaborated with a four-person team using Git.

## Skills
- **Technical:** React, TypeScript, SQL
- **Soft:** Communication, teamwork
- **Languages:** Kazakh (Native), Russian (C1), English (B2)`;
export const emptyDocument = (): CvDocument => ({
  basics: {
    fullName: "",
    headline: "",
    email: "",
    phone: "",
    location: "",
    links: [],
    summary: "",
  },
  education: [],
  experience: [],
  skills: { technical: [], soft: [], languages: [] },
});
export function parseMarkdown(text: string): CvDocument {
  const d = emptyDocument();
  const raw = text.replace(/\\r/g, "");
  const lines = raw.split("\\n");
  if (!/^#{1,3}\\s/m.test(raw)) {
    d.basics.summary = raw.trim();
    return d;
  }
  const clean = (s: string) =>
    s
      .replace(/^\\s*[-•]\\s*/, "")
      .replace(/[*_]/g, "")
      .trim();
  const heading = (s: string) =>
    clean(s)
      .replace(/^#+\\s*/, "")
      .toLowerCase();
  const section = (names: string[]) => {
    const start = lines.findIndex((x) => names.includes(heading(x)));
    if (start < 0) return [] as string[];
    const end = lines.findIndex((x, i) => i > start && /^#{1,3}\\s+/.test(x));
    return lines.slice(start + 1, end < 0 ? lines.length : end);
  };
  const first = lines.find((x) => /^#\\s+/.test(x));
  if (first) d.basics.fullName = clean(first).replace(/^#\\s*/, "");
  const subtitle = lines.find((x) => /^\\s*\\*\\*[^*]+\\*\\*\\s*$/.test(x));
  const quote = lines.find((x) => /^>\\s*/.test(x));
  d.basics.headline = subtitle ? clean(subtitle) : quote ? clean(quote) : "";
  const contact = lines.find((x) =>
    /@|\\+7|linkedin\\.com|github\\.com|@telegram/i.test(x),
  );
  if (contact) {
    const parts = contact
      .split(/[|•·]/)
      .map((x) => clean(x))
      .filter(Boolean);
    d.basics.email =
      parts
        .find((x) => /@/.test(x))
        ?.match(/[\\w.+-]+@[\\w.-]+\\.[A-Za-z]{2,}/)?.[0] || "";
    d.basics.phone =
      parts.find((x) => /(?:\\+7|\\b\\d[\\d ()-]{7,}\\d\\b)/.test(x)) || "";
    d.basics.links = parts.filter((x) =>
      /linkedin\\.com|github\\.com|@telegram/i.test(x),
    );
    d.basics.location =
      parts.find(
        (x) =>
          x !== d.basics.email &&
          x !== d.basics.phone &&
          !d.basics.links.includes(x),
      ) || "";
  }
  const summary = section(["summary", "о себе", "профиль"]);
  d.basics.summary = summary.map(clean).filter(Boolean).join(" ");
  const edu = section(["education", "образование"]);
  if (edu.length) {
    const blocks = edu
      .join("\\n")
      .split(/(?=^\\*\\*|^[-•]\\s)/m)
      .map((x) => x.trim())
      .filter(Boolean);
    d.education = blocks.map((block) => {
      const ls = block.split("\\n").map(clean).filter(Boolean);
      const head = ls.shift() || "";
      const chunks = head.split(/\\s+[—–|-]\\s+/);
      return {
        id: id(),
        institution: chunks[0] || head,
        degree:
          ls.find((x) => /\\||20\\d{2}|19\\d{2}/.test(x)) || chunks[1] || "",
        dates: (
          ls.find((x) => /20\\d{2}|19\\d{2}|present|настоя/i.test(x)) || ""
        )
          .replace(/^.*?\\|/, "")
          .trim(),
        details: ls.filter((x) => x !== chunks[1]).join(" "),
      };
    });
  }
  const exp = section([
    "experience & projects",
    "experience",
    "projects",
    "опыт работы",
    "проекты",
  ]);
  if (exp.length) {
    const blocks = exp
      .join("\\n")
      .split(/(?=^\\*\\*|^###?\\s|^[A-Z][^\\n]{2,}\\s+[—–-])/m)
      .map((x) => x.trim())
      .filter(Boolean);
    d.experience = blocks.map((block) => {
      const ls = block.split("\\n").map(clean).filter(Boolean);
      const head = ls.shift() || "";
      const chunks = head.split(/\\s+[—–|-]\\s+/);
      return {
        id: id(),
        title: chunks[0] || head,
        organization: chunks[1] || "",
        type: "project",
        dates: (
          ls.find((x) => /20\\d{2}|19\\d{2}|present|настоя/i.test(x)) || ""
        )
          .replace(/^.*?\\|/, "")
          .trim(),
        bullets: ls.filter((x) => !/^20\\d{2}|19\\d{2}/.test(x)),
      };
    });
  }
  const skills = section(["skills", "навыки"]);
  for (const row of skills) {
    const value = clean(row);
    const lower = value.toLowerCase();
    if (/language|язык|тіл/.test(lower)) {
      d.skills.languages.push(
        ...value
          .replace(/^.*?:/, "")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
          .map((x) => {
            const m = x.match(/(.+?)\\s*\\(([^)]+)\\)/);
            return { name: (m?.[1] || x).trim(), level: m?.[2] || "" };
          }),
      );
    } else if (/soft|core|коммуника|гибк|жұмсақ/.test(lower))
      d.skills.soft.push(
        ...value
          .replace(/^.*?:/, "")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      );
    else
      d.skills.technical.push(
        ...value
          .replace(/^.*?:/, "")
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      );
  }
  return d;
}
export function toMarkdown(d: CvDocument) {
  const b = d.basics;
  const lines = [
    `# ${b.fullName || "Your name"}`,
    b.headline ? `> ${b.headline}` : "",
    [b.email, b.phone, b.location, ...b.links].filter(Boolean).join(" · "),
    "",
    b.summary ? "SUMMARY\n" + b.summary : "",
    d.education.length
      ? "EDUCATION\n" +
        d.education
          .map((e) =>
            [e.institution, e.degree, e.dates, e.details]
              .filter(Boolean)
              .join(" · "),
          )
          .join("\n")
      : "",
    d.experience.length
      ? "EXPERIENCE\n" +
        d.experience
          .map(
            (e) =>
              `${e.title}${e.organization ? " · " + e.organization : ""}${e.dates ? " · " + e.dates : ""}\n${e.bullets.map((x) => "• " + x).join("\n")}`,
          )
          .join("\n")
      : "",
    d.skills.technical.length
      ? "TECHNICAL SKILLS\n" + d.skills.technical.join(", ")
      : "",
    d.skills.soft.length ? "SOFT SKILLS\n" + d.skills.soft.join(", ") : "",
    d.skills.languages.length
      ? "LANGUAGES\n" +
        d.skills.languages.map((x) => `${x.name} (${x.level})`).join(", ")
      : "",
  ];
  return lines.filter(Boolean).join("\n\n");
}

type Props = {
  cv: string;
  setCv: (s: string) => void;
  notify: (s: string, k?: "ok" | "error") => void;
  language: string;
  employer?: string;
  maskContacts?: boolean;
};
export function UnifiedCvStudio({
  cv,
  setCv,
  notify,
  language,
  employer = "KZ Tech / Startup",
}: Props) {
  const [doc, setDoc] = useState<CvDocument>(() => {
    try {
      const saved = sessionStorage.getItem("cvfit.cvDocument");
      return saved ? JSON.parse(saved) : parseMarkdown(cv);
    } catch {
      return parseMarkdown(cv);
    }
  });
  const [tab, setTab] = useState<"form" | "raw">("form");
  const [raw, setRaw] = useState(
    () =>
      sessionStorage.getItem("cvfit.rawDraft") || toMarkdown(parseMarkdown(cv)),
  );
  const [template, setTemplate] = useState<"tech" | "corporate" | "minimal">(
    "tech",
  );
  const [compact, setCompact] = useState(false);
  const [maskContacts, setMaskContacts] = useState(false);
  const [snapshots, setSnapshots] = useState<Record<string, string>>(() =>
    JSON.parse(sessionStorage.getItem("cvfit.snapshots") || "{}"),
  );
  const [polishing, setPolishing] = useState<string | null>(null);
  const [rawStatus, setRawStatus] = useState<
    "Synced with Form & Preview" | "Parsing..."
  >("Synced with Form & Preview");
  const rawTimer = useRef<number | undefined>(undefined);
  const lastEditSource = useRef<"raw" | "form" | "external">("external");
  useEffect(() => {
    setTemplate(
      employer === "Almaty Corporate / Bank"
        ? "corporate"
        : employer === "International Remote"
          ? "minimal"
          : "tech",
    );
  }, [employer]);
  useEffect(() => {
    if (lastEditSource.current === "raw") return;
    const markdown = toMarkdown(doc);
    setRaw(markdown);
    setRawStatus("Synced with Form & Preview");
    setCv(markdown);
    sessionStorage.setItem("cvfit.rawDraft", markdown);
    sessionStorage.setItem("cvfit.cvDocument", JSON.stringify(doc));
    sessionStorage.setItem(
      "cvfit.snapshots",
      JSON.stringify({ ...snapshots, Current: markdown }),
    );
    lastEditSource.current = "external";
  }, [doc]);
  useEffect(() => {
    if (lastEditSource.current === "raw") return;
    const parsed = parseMarkdown(cv);
    if (cv && cv !== toMarkdown(doc)) {
      setDoc(parsed);
      setRaw(cv);
      setRawStatus("Synced with Form & Preview");
      sessionStorage.setItem("cvfit.rawDraft", cv);
    }
  }, [cv]);
  useEffect(() => {
    if (!snapshots.Original && cv)
      setSnapshots((x) => ({ ...x, Original: cv }));
  }, []);
  const update = (fn: (d: CvDocument) => CvDocument) => {
    lastEditSource.current = "form";
    setDoc((d) =>
      fn({
        ...d,
        basics: { ...d.basics },
        skills: { ...d.skills },
        education: d.education.map((x) => ({ ...x })),
        experience: d.experience.map((x) => ({
          ...x,
          bullets: [...x.bullets],
        })),
      }),
    );
  };
  const readiness = [
    { label: "Add a role headline", ok: !!doc.basics.headline, id: "headline" },
    {
      label: "Add at least one project",
      ok: doc.experience.length > 0,
      id: "experience",
    },
    { label: "Add education", ok: doc.education.length > 0, id: "education" },
    {
      label: "List technical skills",
      ok: doc.skills.technical.length > 0,
      id: "skills",
    },
  ];
  const words = raw.trim() ? raw.trim().split(/\s+/).length : 0;
  const bullets = (raw.match(/^•/gm) || []).length;
  const passive = (raw.match(/responsible for|helped to|was involved/gi) || [])
    .length;
  const saveSnapshot = (name: string) => {
    const next = { ...snapshots, [name]: toMarkdown(doc) };
    setSnapshots(next);
    sessionStorage.setItem("cvfit.snapshots", JSON.stringify(next));
    notify(`${name} snapshot saved.`);
  };
  const restore = (name: string) => {
    if (!snapshots[name]) return;
    setDoc(parseMarkdown(snapshots[name]));
    setRaw(snapshots[name]);
    notify(`${name} snapshot restored.`);
  };
  const addExp = () =>
    update((d) => ({
      ...d,
      experience: [
        ...d.experience,
        {
          id: id(),
          title: "New project",
          organization: "",
          type: "project",
          dates: "",
          bullets: [""],
        },
      ],
    }));
  const addEdu = () =>
    update((d) => ({
      ...d,
      education: [
        ...d.education,
        { id: id(), institution: "", degree: "", dates: "", details: "" },
      ],
    }));
  const polish = async (expId: string, index: number) => {
    const exp = doc.experience.find((x) => x.id === expId);
    const note = exp?.bullets[index] || "";
    if (!note.trim()) return;
    setPolishing(`${expId}-${index}`);
    try {
      const r = await fetch("/api/polish-bullet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ bullet: note, language }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      update((d) => ({
        ...d,
        experience: d.experience.map((x) =>
          x.id === expId
            ? {
                ...x,
                bullets: x.bullets.map((b, i) =>
                  i === index ? data.bullet || b : b,
                ),
              }
            : x,
        ),
      }));
      notify("Bullet polished. Verify every fact.");
    } catch (e) {
      notify(
        e instanceof Error ? e.message : "Could not polish this bullet.",
        "error",
      );
    } finally {
      setPolishing(null);
    }
  };
  const downloadPdf = () =>
    exportResumePdf(doc, template, compact)
      .then(() => notify("Resume PDF downloaded."))
      .catch(() => notify("Could not create the PDF.", "error"));
  const templateLabel =
    template === "tech"
      ? "Product-focused layout"
      : template === "corporate"
        ? "Education-first corporate layout"
        : "Minimal international layout";
  const profileSection = doc.basics.summary && (
    <section>
      <h3>PROFILE</h3>
      <p>{doc.basics.summary}</p>
    </section>
  );
  const experienceSection = doc.experience.length > 0 && (
    <section>
      <h3>EXPERIENCE & PROJECTS</h3>
      {doc.experience.map((e) => (
        <div key={e.id}>
          <b>
            {e.title}
            {e.organization ? " · " + e.organization : ""}
          </b>
          <small>{e.dates}</small>
          {e.bullets.map((b, i) => (
            <p key={i}>• {b}</p>
          ))}
        </div>
      ))}
    </section>
  );
  const educationSection = doc.education.length > 0 && (
    <section>
      <h3>EDUCATION</h3>
      {doc.education.map((e) => (
        <p key={e.id}>
          <b>{e.institution}</b> · {e.degree} {e.dates}
        </p>
      ))}
    </section>
  );
  const skillsSection =
    doc.skills.technical.length || doc.skills.soft.length ? (
      <section>
        <h3>SKILLS</h3>
        <p>{[...doc.skills.technical, ...doc.skills.soft].join(" · ")}</p>
      </section>
    ) : null;
  const languagesSection = doc.skills.languages.length > 0 && (
    <section>
      <h3>LANGUAGES</h3>
      <p>
        {doc.skills.languages.map((x) => `${x.name} (${x.level})`).join(" · ")}
      </p>
    </section>
  );
  const sectionMap = {
    profile: profileSection,
    experience: experienceSection,
    education: educationSection,
    skills: skillsSection,
    languages: languagesSection,
  };
  const sectionOrder = (
    template === "corporate"
      ? ["profile", "education", "experience", "skills", "languages"]
      : template === "tech"
        ? ["profile", "skills", "experience", "education", "languages"]
        : ["profile", "experience", "skills", "education", "languages"]
  ) as Array<keyof typeof sectionMap>;
  return (
    <section className="unified-studio">
      <div className="studio-header">
        <div>
          <span className="eyebrow">
            <FileText size={14} /> CANONICAL CV STUDIO
          </span>
          <h2>One CV, three synchronized views.</h2>
          <p>
            Form, Markdown, and preview all update the same privacy-safe
            document.
          </p>
        </div>
        <div className="snapshot-tools">
          <select onChange={(e) => restore(e.target.value)} defaultValue="">
            <option value="">Restore snapshot…</option>
            {Object.keys(snapshots).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button
            className="secondary"
            onClick={() => saveSnapshot("Last AI Check")}
          >
            <ShieldCheck size={14} /> Save snapshot
          </button>
        </div>
      </div>
      <div className="studio-split">
        <div className="studio-editor-pane">
          <div className="readiness-tracker">
            <b>Readiness</b>
            {readiness.map((x) => (
              <button
                key={x.id}
                className={x.ok ? "done" : ""}
                onClick={() =>
                  document
                    .getElementById(`cv-${x.id}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
              >
                {x.ok ? "✓" : "+"} {x.label}
              </button>
            ))}
          </div>
          <div className="studio-tabs">
            <button
              className={tab === "form" ? "active" : ""}
              onClick={() => setTab("form")}
            >
              Structured Form
            </button>
            <button
              className={tab === "raw" ? "active" : ""}
              onClick={() => setTab("raw")}
            >
              Raw Markdown Editor
            </button>
          </div>
          {tab === "form" ? (
            <div className="structured-form">
              <div className="form-section" id="cv-headline">
                <h3>Basics</h3>
                <div className="form-grid">
                  <label>
                    Full name
                    <input
                      value={doc.basics.fullName}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          basics: { ...d.basics, fullName: e.target.value },
                        }))
                      }
                    />
                  </label>
                  <label>
                    Headline
                    <input
                      value={doc.basics.headline}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          basics: { ...d.basics, headline: e.target.value },
                        }))
                      }
                    />
                  </label>
                  <label>
                    Email
                    <input
                      value={doc.basics.email}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          basics: { ...d.basics, email: e.target.value },
                        }))
                      }
                    />
                  </label>
                  <label>
                    Phone
                    <input
                      value={doc.basics.phone}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          basics: { ...d.basics, phone: e.target.value },
                        }))
                      }
                    />
                  </label>
                  <label>
                    Location
                    <input
                      value={doc.basics.location}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          basics: { ...d.basics, location: e.target.value },
                        }))
                      }
                    />
                  </label>
                </div>
                <label>
                  Summary
                  <textarea
                    value={doc.basics.summary}
                    onChange={(e) =>
                      update((d) => ({
                        ...d,
                        basics: { ...d.basics, summary: e.target.value },
                      }))
                    }
                  />
                </label>
              </div>
              <div className="form-section" id="cv-education">
                <div className="section-heading">
                  <h3>Education</h3>
                  <button className="secondary" onClick={addEdu}>
                    <Plus size={14} /> Add education
                  </button>
                </div>
                {doc.education.map((e, i) => (
                  <div className="repeat-card" key={e.id}>
                    <button
                      className="icon-action"
                      onClick={() =>
                        update((d) => ({
                          ...d,
                          education: d.education.filter((x) => x.id !== e.id),
                        }))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                    <input
                      placeholder="Institution"
                      value={e.institution}
                      onChange={(x) =>
                        update((d) => ({
                          ...d,
                          education: d.education.map((y) =>
                            y.id === e.id
                              ? { ...y, institution: x.target.value }
                              : y,
                          ),
                        }))
                      }
                    />
                    <input
                      placeholder="Degree"
                      value={e.degree}
                      onChange={(x) =>
                        update((d) => ({
                          ...d,
                          education: d.education.map((y) =>
                            y.id === e.id
                              ? { ...y, degree: x.target.value }
                              : y,
                          ),
                        }))
                      }
                    />
                    <input
                      placeholder="Dates"
                      value={e.dates}
                      onChange={(x) =>
                        update((d) => ({
                          ...d,
                          education: d.education.map((y) =>
                            y.id === e.id ? { ...y, dates: x.target.value } : y,
                          ),
                        }))
                      }
                    />
                    <textarea
                      placeholder="Details"
                      value={e.details}
                      onChange={(x) =>
                        update((d) => ({
                          ...d,
                          education: d.education.map((y) =>
                            y.id === e.id
                              ? { ...y, details: x.target.value }
                              : y,
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
              <div className="form-section" id="cv-experience">
                <div className="section-heading">
                  <h3>Experience & Projects</h3>
                  <button className="secondary" onClick={addExp}>
                    <Plus size={14} /> Add card
                  </button>
                </div>
                {doc.experience.map((e, ei) => (
                  <div className="repeat-card experience-card" key={e.id}>
                    <div className="repeat-top">
                      <input
                        placeholder="Title / project"
                        value={e.title}
                        onChange={(x) =>
                          update((d) => ({
                            ...d,
                            experience: d.experience.map((y) =>
                              y.id === e.id
                                ? { ...y, title: x.target.value }
                                : y,
                            ),
                          }))
                        }
                      />
                      <input
                        placeholder="Organization"
                        value={e.organization}
                        onChange={(x) =>
                          update((d) => ({
                            ...d,
                            experience: d.experience.map((y) =>
                              y.id === e.id
                                ? { ...y, organization: x.target.value }
                                : y,
                            ),
                          }))
                        }
                      />
                      <select
                        value={e.type}
                        onChange={(x) =>
                          update((d) => ({
                            ...d,
                            experience: d.experience.map((y) =>
                              y.id === e.id
                                ? { ...y, type: x.target.value as any }
                                : y,
                            ),
                          }))
                        }
                      >
                        <option value="work">Work</option>
                        <option value="project">Project</option>
                        <option value="hackathon">Hackathon</option>
                        <option value="coursework">Coursework</option>
                      </select>
                      <button
                        className="icon-action"
                        onClick={() =>
                          update((d) => ({
                            ...d,
                            experience: d.experience.filter(
                              (x) => x.id !== e.id,
                            ),
                          }))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    {e.bullets.map((b, bi) => (
                      <div className="bullet-row" key={bi}>
                        <textarea
                          value={b}
                          placeholder="What did you do?"
                          onChange={(x) =>
                            update((d) => ({
                              ...d,
                              experience: d.experience.map((y) =>
                                y.id === e.id
                                  ? {
                                      ...y,
                                      bullets: y.bullets.map((z, j) =>
                                        j === bi ? x.target.value : z,
                                      ),
                                    }
                                  : y,
                              ),
                            }))
                          }
                        />
                        <button
                          className="text-link"
                          onClick={() => polish(e.id, bi)}
                          disabled={polishing === `${e.id}-${bi}`}
                        >
                          <Sparkles size={13} />{" "}
                          {polishing === `${e.id}-${bi}`
                            ? "Polishing…"
                            : "Polish wording"}
                        </button>
                        <button
                          className="icon-action"
                          onClick={() =>
                            update((d) => ({
                              ...d,
                              experience: d.experience.map((y) =>
                                y.id === e.id
                                  ? {
                                      ...y,
                                      bullets: y.bullets.filter(
                                        (_, j) => j !== bi,
                                      ),
                                    }
                                  : y,
                              ),
                            }))
                          }
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                    <button
                      className="text-link"
                      onClick={() =>
                        update((d) => ({
                          ...d,
                          experience: d.experience.map((y) =>
                            y.id === e.id
                              ? { ...y, bullets: [...y.bullets, ""] }
                              : y,
                          ),
                        }))
                      }
                    >
                      <Plus size={13} /> Add bullet
                    </button>
                  </div>
                ))}
              </div>
              <div className="form-section" id="cv-skills">
                <h3>Skills</h3>
                <SkillInput
                  label="Technical"
                  values={doc.skills.technical}
                  setValues={(values) =>
                    update((d) => ({
                      ...d,
                      skills: { ...d.skills, technical: values },
                    }))
                  }
                />
                <SkillInput
                  label="Soft skills"
                  values={doc.skills.soft}
                  setValues={(values) =>
                    update((d) => ({
                      ...d,
                      skills: { ...d.skills, soft: values },
                    }))
                  }
                />
                <div className="language-row">
                  <b>Languages</b>
                  {["Қазақша", "Русский", "English"].map((name) => {
                    const found = doc.skills.languages.find(
                      (x) => x.name === name,
                    ) || { name, level: "" };
                    return (
                      <label key={name}>
                        {name}
                        <select
                          value={found.level}
                          onChange={(e) =>
                            update((d) => ({
                              ...d,
                              skills: {
                                ...d.skills,
                                languages: [
                                  ...d.skills.languages.filter(
                                    (x) => x.name !== name,
                                  ),
                                  { name, level: e.target.value },
                                ],
                              },
                            }))
                          }
                        >
                          <option value="">Level</option>
                          {["Native", "C1", "B2", "B1", "A2"].map((level) => (
                            <option key={level}>{level}</option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="raw-editor">
              <div className="raw-status-line">
                <span
                  className={
                    rawStatus === "Parsing..." ? "parsing-pill" : "synced-pill"
                  }
                >
                  {rawStatus}
                </span>
                <button
                  className="secondary"
                  onClick={() => {
                    setRaw(sampleMarkdown);
                    setDoc(parseMarkdown(sampleMarkdown));
                    setCv(sampleMarkdown);
                    setRawStatus("Synced with Form & Preview");
                  }}
                >
                  Load Sample Student CV
                </button>
              </div>
              <div className="snippet-toolbar">
                <button
                  onClick={() =>
                    setRaw((x) => x + "\n\nUNIVERSITY PROJECT\n• ")
                  }
                >
                  + University Project
                </button>
                <button onClick={() => setRaw((x) => x + "\n\nHACKATHON\n• ")}>
                  + Hackathon
                </button>
                <button onClick={() => setRaw((x) => x + "\n\nCOURSEWORK\n• ")}>
                  + Coursework
                </button>
                <button
                  onClick={() => setRaw((x) => x + "\n\nTECHNICAL SKILLS\n")}
                >
                  + Skills Block
                </button>
              </div>
              <textarea
                value={raw}
                onChange={(e) => {
                  const value = e.target.value;
                  lastEditSource.current = "raw";
                  setRaw(value);
                  sessionStorage.setItem("cvfit.rawDraft", value);
                  setRawStatus("Parsing...");
                  if (rawTimer.current) window.clearTimeout(rawTimer.current);
                  rawTimer.current = window.setTimeout(() => {
                    setDoc(parseMarkdown(value));
                    sessionStorage.setItem(
                      "cvfit.cvDocument",
                      JSON.stringify(parseMarkdown(value)),
                    );
                    setCv(value);
                    sessionStorage.setItem("cvfit.rawDraft", value);
                    setRawStatus("Synced with Form & Preview");
                  }, 250);
                }}
                onBlur={() => {
                  if (rawTimer.current) window.clearTimeout(rawTimer.current);
                  lastEditSource.current = "raw";
                  setDoc(parseMarkdown(raw));
                  setCv(raw);
                  sessionStorage.setItem("cvfit.rawDraft", raw);
                  setRawStatus("Synced with Form & Preview");
                }}
              />
              <div className="linter-bar">
                <span>{words} words</span>
                <span>{bullets} bullets</span>
                <span className={passive ? "warn" : ""}>
                  {passive} passive warnings
                </span>
                <span>Active vacancy keywords: 0</span>
              </div>
            </div>
          )}
        </div>
        <aside className={`a4-preview ${compact ? "compact" : ""}`}>
          <div className="preview-toolbar">
            <div>
              <button
                className={template === "tech" ? "active" : ""}
                onClick={() => setTemplate("tech")}
              >
                Tech / Startup
              </button>
              <button
                className={template === "corporate" ? "active" : ""}
                onClick={() => setTemplate("corporate")}
              >
                Almaty Corporate
              </button>
              <button
                className={template === "minimal" ? "active" : ""}
                onClick={() => setTemplate("minimal")}
              >
                International Minimal
              </button>
            </div>
            <div>
              <button onClick={() => setMaskContacts(!maskContacts)}>
                {maskContacts ? "Unmask" : "Mask"} Contacts
              </button>
              <button onClick={() => setCompact(!compact)}>
                {compact ? "Standard" : "Fit to 1 Page"}
              </button>
              <button className="primary" onClick={downloadPdf}>
                <Download size={14} /> Download Resume PDF
              </button>
            </div>
          </div>
          <div className="page-boundary">Page 1 Boundary</div>
          <article className={`resume-paper recruiter ${template}`}>
            <h1>{doc.basics.fullName || "Your name"}</h1>
            <h2>{doc.basics.headline || "Professional headline"}</h2>
            <p className="resume-contact">
              {maskContacts
                ? "[contact details masked]"
                : [doc.basics.email, doc.basics.phone, doc.basics.location]
                    .filter(Boolean)
                    .join(" · ")}
            </p>
            <p className="template-label">
              {templateLabel} · {employer}
            </p>
            {sectionOrder.map((section) => (
              <div key={section}>{sectionMap[section]}</div>
            ))}
          </article>
        </aside>
      </div>
    </section>
  );
}
function SkillInput({
  label,
  values,
  setValues,
}: {
  label: string;
  values: string[];
  setValues: (v: string[]) => void;
}) {
  const [value, setValue] = useState("");
  return (
    <div className="skill-input">
      <b>{label}</b>
      <div className="skill-chips">
        {values.map((v) => (
          <span key={v}>
            {v}
            <button onClick={() => setValues(values.filter((x) => x !== v))}>
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && value.trim()) {
            e.preventDefault();
            if (!values.includes(value.trim()))
              setValues([...values, value.trim()]);
            setValue("");
          }
        }}
        placeholder="Type a skill and press Enter"
      />
    </div>
  );
}
