"use client";
import { useState, useEffect } from "react";
import {
  Plus,
  X,
  ArrowRight,
  Trash2,
  CalendarDays,
  MapPin,
  Clock,
  Star,
  Check,
  Wallet,
  Plane,
  Layers,
  Utensils,
  Orbit,
  BriefcaseBusiness,
  Play,
  Pause,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";

const money = (v: number) =>
  v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
function date(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
function nice(s: string) {
  return new Date(s + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
function useData<T>(seed: T) {
  const [data, set] = useState(seed);
  const [ready, open] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("CareerDeck-v1");
    if (saved) set(JSON.parse(saved));
    open(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem("CareerDeck-v1", JSON.stringify(data));
  }, [ready, data]);
  return [data, set, ready] as const;
}
function Shell({
  tabs,
  tab,
  go,
  children,
}: {
  tabs: string[];
  tab: string;
  go: (s: string) => void;
  children: React.ReactNode;
}) {
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between gap-4 flex-wrap">
          <strong className="flex items-center gap-2">
            <BriefcaseBusiness />
            CareerDeck
          </strong>
          <nav>
            {tabs.map((t) => (
              <button
                key={t}
                className={tab === t ? "on" : ""}
                onClick={() => go(t)}
              >
                {t}
              </button>
            ))}
          </nav>
          <b className="avatar">JD</b>
        </div>
      </header>
      <main className="wrap">{children}</main>
    </>
  );
}
function Form({
  title,
  close,
  save,
  children,
  label = "Save",
}: {
  title: string;
  close: () => void;
  save: (v: Record<string, string>) => void;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onCancel={close}
    >
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const values = Object.fromEntries(
            new FormData(e.currentTarget),
          ) as Record<string, string>;
          save(values);
          close();
        }}
      >
        <div className="row">
          <h2>{title}</h2>
          <button type="button" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
        <button className="primary">{label}</button>
      </form>
    </dialog>
  );
}
function Field({
  name,
  type = "text",
  value,
  options,
  min,
  max,
  optional = false,
}: {
  name: string;
  type?: string;
  value?: string | number;
  options?: string[];
  min?: number;
  max?: number;
  optional?: boolean;
}) {
  return (
    <label>
      {name}
      {options ? (
        <select name={name} defaultValue={value}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          required={!optional}
          name={name}
          type={type}
          defaultValue={value}
          min={min ?? (type === "number" ? 0 : undefined)}
          max={max}
          step={type === "number" ? 0.01 : undefined}
          pattern={type === "text" ? ".*\\S.*" : undefined}
        />
      )}
    </label>
  );
}

const stages = ["Saved", "Applied", "Interview", "Offer"];
const seed = [
  ["Linear", "Product Designer", "Remote", "145"],
  ["Stripe", "Design Engineer", "New York", "168"],
  ["Vercel", "Frontend Engineer", "Remote", "162"],
  ["Notion", "UX Designer", "San Francisco", "152"],
  ["Figma", "Product Designer", "London", "140"],
  ["Airbnb", "Design Lead", "Seattle", "195"],
  ["Spotify", "UI Engineer", "Boston", "155"],
  ["Webflow", "Senior Designer", "Remote", "172"],
].map(([company, role, city, s], id) => ({
  id,
  company,
  role,
  city,
  salary: +s * 1000,
  status: stages[Math.floor(id / 2)],
  interview: id === 4 ? date(2) : id === 5 ? date(5) : "",
  notes: "Full time · Product & engineering",
}));
type Job = (typeof seed)[number];
export default function Page() {
  const [jobs, set, ready] = useData(seed);
  const [tab, go] = useState("Pipeline"),
    [q, search] = useState("");
  const [edit, open] = useState<Partial<Job> | null>(null);
  if (!ready) return null;
  const move = (id: number, status: string) =>
    set(jobs.map((j) => (j.id === id ? { ...j, status } : j)));
  const list = jobs.filter((j) =>
    (j.company + " " + j.role + " " + j.city)
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  const schedule = list
    .filter((j) => j.interview)
    .sort((a, b) => a.interview.localeCompare(b.interview));
  function card(j: Job) {
    return (
      <article
        key={j.id}
        className="card"
        draggable
        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(j.id))}
      >
        <button className="text-left block w-full p-0" onClick={() => open(j)}>
          <span className="actions mb-4">
            <b
              className="brand"
              style={{
                background: [
                  "#222839",
                  "#6252db",
                  "#151515",
                  "#916137",
                  "#d04456",
                  "#ff5865",
                  "#138763",
                  "#255be3",
                ][j.id % 8],
              }}
            >
              {j.company[0]}
            </b>
            {j.company}
          </span>
          <h3>{j.role}</h3>
          <p className="actions mt-2 text-sm">
            <MapPin />
            {j.city}
          </p>
          <div className="my-3">{money(j.salary).replace(".00", "")} / yr</div>
          {j.interview && (
            <span className="tag mb-3">Interview · {nice(j.interview)}</span>
          )}
        </button>
        <select
          aria-label="Application status"
          value={j.status}
          onChange={(e) => move(j.id, e.target.value)}
        >
          {stages.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </article>
    );
  }
  return (
    <Shell tabs={["Pipeline", "Interviews"]} tab={tab} go={go}>
      <div className="row">
        <div>
          <em>Job search / {jobs.length} positions</em>
          <h1>
            {tab === "Pipeline" ? "Application pipeline" : "Interview schedule"}
          </h1>
        </div>
        <button className="primary" onClick={() => open({})}>
          <Plus />
          Add application
        </button>
      </div>
      <div className="row mt-6">
        <input
          placeholder="Search role, company or city"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <p>Open a card to edit details</p>
      </div>
      {tab === "Pipeline" ? (
        <div className="board">
          {stages.map((s, i) => {
            const group = list.filter((j) => j.status === s);
            return (
              <section
                className="lane"
                key={s}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  if (id) move(+id, s);
                }}
              >
                <div className="row">
                  <b>
                    <span
                      style={{
                        color: ["#78869e", "#397cff", "#e89d19", "#0ab486"][i],
                      }}
                    >
                      ●{" "}
                    </span>
                    {s} · {group.length}
                  </b>
                  <button
                    aria-label={"Add to " + s}
                    onClick={() => open({ status: s })}
                  >
                    <Plus />
                  </button>
                </div>
                {group.map(card)}
                {!group.length && <p>Drop an application here</p>}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="board">
          {schedule.map(card)}
          {!schedule.length && <p>No interviews found.</p>}
        </div>
      )}
      {edit && (
        <Form
          title={edit.id == null ? "Add application" : "Application details"}
          close={() => open(null)}
          save={(v) => {
            const j = {
              id: edit.id ?? Date.now(),
              company: v.Company,
              role: v.Role,
              city: v.Location,
              salary: +v["Annual salary ($)"],
              status: v.Status,
              interview: v.Interview,
              notes: v.Notes,
            };
            set([j, ...jobs.filter((a) => a.id !== j.id)]);
          }}
        >
          <Field name="Company" value={edit.company} />
          <Field name="Role" value={edit.role} />
          <Field name="Location" value={edit.city} />
          <Field name="Annual salary ($)" type="number" value={edit.salary} />
          <Field name="Status" options={stages} value={edit.status} />
          <Field name="Interview" type="date" optional value={edit.interview} />
          <Field name="Notes" optional value={edit.notes} />
          {edit.id != null && (
            <button
              type="button"
              onClick={() => {
                set(jobs.filter((j) => j.id !== edit.id));
                open(null);
              }}
            >
              <Trash2 />
              Delete application
            </button>
          )}
        </Form>
      )}
    </Shell>
  );
}
