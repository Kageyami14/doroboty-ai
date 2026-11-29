import { useRef, useState } from "react";
import { usePostHog } from "@posthog/react";
import { Link, useSearchParams } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { categoryLabels } from "@/features/jobs/presentation";
import { contributionElements, contributionLabels, contributionSignal } from "./contribution";
import { currentPerson, stageLabels, type Application, type Stage } from "./model";
import { usePrototype } from "./store";
import { Empty } from "./shell";

const posthogConfigured =
  Boolean(import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN) &&
  Boolean(import.meta.env.VITE_PUBLIC_POSTHOG_HOST);

const tabs = [
  { key: "nowe", label: "Nowe", stages: ["submitted", "reviewed"] },
  { key: "zaproszeni", label: "Zaproszeni", stages: ["interview_invited"] },
  {
    key: "po-rozmowie",
    label: "Po rozmowie",
    stages: ["first_conversation_held", "continued", "hired"],
  },
  { key: "odrzuceni", label: "Odrzuceni", stages: ["rejected", "withdrawn"] },
] as const satisfies readonly { key: string; label: string; stages: readonly Stage[] }[];

const plural = new Intl.PluralRules("pl");
function applicationsWord(n: number) {
  const form = plural.select(n);
  return form === "one" ? "zgłoszenie" : form === "few" ? "zgłoszenia" : "zgłoszeń";
}
function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
const reached = (a: Application, stages: Stage[]) => a.events.some((e) => stages.includes(e.stage));

/** Next recruiting step offered as the primary action, following the existing stage rules. */
const nextStep: Partial<Record<Stage, { label: string; path: Stage[] }>> = {
  submitted: { label: "Zaproś na rozmowę", path: ["reviewed", "interview_invited"] },
  reviewed: { label: "Zaproś na rozmowę", path: ["interview_invited"] },
  interview_invited: { label: "Rozmowa odbyta", path: ["first_conversation_held"] },
  first_conversation_held: { label: "Kontynuuj proces", path: ["continued"] },
};

export function EmployerCandidates() {
  const { state, run } = usePrototype();
  const posthog = usePostHog();
  const person = currentPerson(state)!;
  const [params, setParams] = useSearchParams();
  const [confirmReject, setConfirmReject] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const own = state.applications.filter((a) => a.companyId === person.companyId);
  const jobs = state.jobs
    .filter((j) => j.companyId === person.companyId)
    .map((job) => ({ job, count: own.filter((a) => a.jobId === job.id).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);
  const jobId = jobs.some((x) => x.job.id === params.get("oferta"))
    ? params.get("oferta")!
    : jobs[0]?.job.id;
  const job = state.jobs.find((j) => j.id === jobId);
  const forJob = own.filter((a) => a.jobId === jobId);
  const tab = tabs.find((t) => t.key === params.get("etap")) ?? tabs[0];
  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes))
      if (value === null) next.delete(key);
      else next.set(key, value);
    setParams(next, { replace: true });
  };
  const ranked = forJob
    .filter((a) => (tab.stages as readonly Stage[]).includes(a.stage))
    .map((a) => ({ a, signal: contributionSignal(a.answer, a.contribution?.answers) }))
    .sort((x, y) => y.a.score - x.a.score);
  const groups = [
    {
      key: "start",
      title: "Zacznij od tych osób",
      help: "Opisały, co zrobiły same, i podały przykład pracy.",
      items: ranked.filter((x) => x.signal.group === "start"),
    },
    {
      key: "rest",
      title: "Pozostałe zgłoszenia",
      help: "W odpowiedzi brakuje jednej z tych rzeczy. Zapytaj o nią na rozmowie.",
      items: ranked.filter((x) => x.signal.group === "rest"),
    },
  ];
  const visible = groups.flatMap((g) => g.items.map((x) => x.a));
  const selected =
    forJob.find((a) => a.id === params.get("kandydat")) ?? groups.flatMap((g) => g.items)[0]?.a;
  const selectedSignal = selected
    ? contributionSignal(selected.answer, selected.contribution?.answers)
    : null;
  const funnel = [
    { label: "Aplikacje", value: forJob.length },
    { label: "Przejrzane", value: forJob.filter((a) => reached(a, ["reviewed"])).length },
    { label: "Zaproszenia", value: forJob.filter((a) => reached(a, ["interview_invited"])).length },
    {
      label: "Po 1. rozmowie",
      value: forJob.filter((a) => reached(a, ["first_conversation_held"])).length,
    },
    { label: "Kontynuacje", value: forJob.filter((a) => reached(a, ["continued"])).length },
  ];

  function advance(application: Application) {
    const step = nextStep[application.stage];
    if (!step) return;
    for (const stage of step.path)
      if (!run({ type: "stage", applicationId: application.id, stage, note: "" })) return;
    if (posthogConfigured)
      posthog.capture("application_stage_updated", {
        from_stage: application.stage,
        to_stage: step.path.at(-1)!,
        action: "advance",
      });
    setAnnouncement(
      `${application.candidateName}: ${stageLabels[step.path.at(-1)!]}. Zmiana jest w historii procesu.`,
    );
    panelHeading.current?.focus();
  }

  if (!jobs.length)
    return (
      <>
        <CandidatesHeader />
        <Empty>Nikt jeszcze nie zaaplikował na oferty Twojej firmy.</Empty>
      </>
    );

  return (
    <>
      <CandidatesHeader />
      {jobs.length > 1 && (
        <div className="candidates-jobs" role="group" aria-label="Oferta">
          {jobs.map(({ job: j, count }) => (
            <button
              key={j.id}
              type="button"
              className="candidates-job"
              aria-pressed={j.id === jobId}
              onClick={() => update({ oferta: j.id, kandydat: null })}
            >
              <span>{j.title}</span>
              <span className="candidates-count">
                {count} {applicationsWord(count)}
              </span>
            </button>
          ))}
        </div>
      )}
      {job && (
        <section className="candidates-funnel" aria-labelledby="funnel-heading">
          <div className="candidates-funnel-label">
            <h2 id="funnel-heading">{job.title}</h2>
            <p>
              <span className="category-label" data-category={job.category}>
                {categoryLabels[job.category]}
              </span>
            </p>
          </div>
          <dl>
            {funnel.map((step) => (
              <div key={step.label}>
                <dt>{step.label}</dt>
                <dd>{step.value}</dd>
                <span className="candidates-bar" aria-hidden="true">
                  <span
                    style={{ width: `${forJob.length ? (100 * step.value) / forJob.length : 0}%` }}
                  />
                </span>
              </div>
            ))}
          </dl>
          <p className="candidates-note">
            Liczby z tego scenariusza. Kontynuacja po pierwszej rozmowie nie oznacza zatrudnienia.
          </p>
        </section>
      )}
      <div className="candidates-tabs" role="group" aria-label="Etap">
        {tabs.map((t) => {
          const count = forJob.filter((a) =>
            (t.stages as readonly Stage[]).includes(a.stage),
          ).length;
          return (
            <button
              key={t.key}
              type="button"
              className="candidates-tab"
              aria-pressed={t.key === tab.key}
              onClick={() => update({ etap: t.key, kandydat: null })}
            >
              {t.label} <span className="candidates-count">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="candidates-layout">
        <div className="candidates-list">
          {visible.length === 0 ? (
            <Empty>W tej zakładce nie ma zgłoszeń.</Empty>
          ) : (
            groups
              .filter((g) => g.items.length)
              .map((g) => (
                <section
                  key={g.key}
                  className="candidates-group"
                  aria-labelledby={`group-${g.key}`}
                >
                  <h3 id={`group-${g.key}`}>
                    {g.title} <span>{g.items.length}</span>
                  </h3>
                  <p className="candidates-group-help">{g.help}</p>
                  <ul>
                    {g.items.map(({ a, signal }) => (
                      <li key={a.id}>
                        <button
                          type="button"
                          className="candidates-row"
                          aria-current={a.id === selected?.id ? "true" : undefined}
                          onClick={() => {
                            update({ kandydat: a.id });
                            if (window.matchMedia("(max-width: 900px)").matches)
                              window.setTimeout(() => panelHeading.current?.focus(), 0);
                          }}
                        >
                          <span className="candidates-avatar" aria-hidden="true">
                            {initials(a.candidateName)}
                          </span>
                          <span className="candidates-row-main">
                            <span className="candidates-name">{a.candidateName}</span>
                            <span className="candidates-reason">{signal.reason}</span>
                          </span>
                          <span className="candidates-score">
                            <span className="sr-only">Match Score </span>
                            {a.score}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
          )}
          <p className="candidates-note">
            Grupa: czy odpowiedź opisuje własną część pracy i podaje przykład pracy. Kolejność w
            grupie: Match Score (ocena tekstów).
          </p>
        </div>
        {selected && selectedSignal && (
          <aside className="candidates-panel" aria-labelledby="candidate-panel-heading">
            <div className="candidates-panel-head">
              <span className="candidates-avatar candidates-avatar-lg" aria-hidden="true">
                {initials(selected.candidateName)}
              </span>
              <div>
                <h2 id="candidate-panel-heading" tabIndex={-1} ref={panelHeading}>
                  {selected.candidateName}
                </h2>
                <p>
                  {selected.jobTitle} · {stageLabels[selected.stage]}
                </p>
              </div>
            </div>
            <section className="candidates-panel-section">
              <h3>
                {selectedSignal.group === "start"
                  ? "Zacznij od tej osoby"
                  : "Co sprawdzić w rozmowie"}
              </h3>
              <p>{selectedSignal.reason}</p>
            </section>
            <section className="candidates-panel-section">
              <h3>Odpowiedź kandydata</h3>
              <p>{selected.answer}</p>
              {contributionElements.some((k) => selected.contribution?.answers[k]) && (
                <dl className="contribution-list">
                  {contributionElements
                    .filter((k) => selected.contribution?.answers[k])
                    .map((k) => (
                      <div key={k}>
                        <dt>{contributionLabels[k]}</dt>
                        <dd>{selected.contribution?.answers[k]}</dd>
                      </div>
                    ))}
                </dl>
              )}
            </section>
            <section className="candidates-panel-section candidates-match">
              <p className="candidates-match-value">{selected.score}</p>
              <p className="candidates-match-label">Match Score · ocena tekstów</p>
              <p>
                Wynik porównuje treść ogłoszenia, profilu i odpowiedzi. Nie przewiduje, czy rozmowa
                się uda.
              </p>
            </section>
            <div className="candidates-actions">
              {nextStep[selected.stage] && (
                <Button onClick={() => advance(selected)}>{nextStep[selected.stage]!.label}</Button>
              )}
              <Link
                className={buttonVariants({ variant: "outline" })}
                to={`/app/kandydaci/${selected.id}`}
              >
                Otwórz kartę
              </Link>
              {!["rejected", "withdrawn", "hired"].includes(selected.stage) && (
                <Button variant="destructive" onClick={() => setConfirmReject(true)}>
                  Odrzuć
                </Button>
              )}
            </div>
            <ConfirmDialog
              open={confirmReject}
              onOpenChange={setConfirmReject}
              title={`Zakończyć proces: ${selected.candidateName}?`}
              description="Zgłoszenie trafi do zakładki „Odrzuceni”. Zmiana zapisze się w historii procesu."
              label="Zakończ proces"
              pending={false}
              onConfirm={() => {
                if (
                  run({ type: "stage", applicationId: selected.id, stage: "rejected", note: "" })
                ) {
                  if (posthogConfigured)
                    posthog.capture("application_stage_updated", {
                      from_stage: selected.stage,
                      to_stage: "rejected",
                      action: "reject",
                    });
                  setConfirmReject(false);
                  setAnnouncement(`${selected.candidateName}: proces zakończony.`);
                }
              }}
            />
          </aside>
        )}
      </div>
      <p role="status" className="candidates-status">
        {announcement}
      </p>
    </>
  );
}

function CandidatesHeader() {
  return (
    <header className="candidates-header">
      <h1>Kandydaci</h1>
      <p>
        Zacznij od osób, które pokazały własną pracę.{" "}
        <span>W każdej grupie kolejność według Match Score.</span>
      </p>
    </header>
  );
}
