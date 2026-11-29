import { describe, expect, it } from "vitest";
import {
  contributionQuestions,
  contributionSignal,
  coveredElements,
  ownScopeSentence,
} from "./contribution";
import { initialState, transition } from "./model";

describe("contribution detection", () => {
  it("finds concrete own scope but not participation or negations", () => {
    expect(ownScopeSentence("Sam przygotowałem moduł wyszukiwania.")).toBeDefined();
    expect(ownScopeSentence("Odpowiadałam za integrację modelu.")).toBeDefined();
    expect(ownScopeSentence("Uczestniczyłem w warsztatach i tworzyłem prompty.")).toBeUndefined();
    expect(ownScopeSentence("Pracowałam przy projekcie wyszukiwania.")).toBeUndefined();
    expect(
      ownScopeSentence("Nie miałem osobnego elementu, za który odpowiadałem sam."),
    ).toBeUndefined();
  });
  it("asks only about missing elements and quotes the candidate", () => {
    const answer =
      "Utrzymywałem komponent przetwarzania. API przygotowała inna osoba. Czas odpowiedzi spadł o 20%.";
    expect(coveredElements(answer)).toMatchObject({ scope: true, others: true, effect: true });
    const questions = contributionQuestions(answer, "build");
    expect(questions.map((q) => q.element)).toEqual(["outside", "material"]);
    const vague = contributionQuestions("Pracowałem nad automatyzacją obsługi zgłoszeń.", "apply");
    expect(vague[0].element).toBe("scope");
    expect(vague[0].question).toContain("„Pracowałem nad automatyzacją obsługi zgłoszeń.”");
  });
  it("uses a decision question for Lead roles", () => {
    const [effect] = contributionQuestions("Sam ustalałem priorytety.", "lead").filter(
      (q) => q.element === "effect",
    );
    expect(effect.question).toContain("decyzję lub kompromis");
  });
  it("groups by own scope and work material; answers can only improve the group", () => {
    const answer = "W zespole obsługi zmieniłam przygotowanie odpowiedzi.";
    expect(contributionSignal(answer).group).toBe("rest");
    expect(contributionSignal(answer, { material: "Notatka przed i po." }).group).toBe("start");
    expect(contributionSignal(answer, { material: "Mogę pokazać slajdy." }).group).toBe("rest");
    expect(contributionSignal(answer, {}).reason).toContain("nie podaje przykładu pracy");
  });
});

describe("contribution in the scenario", () => {
  it("stores asked elements, answers and grouping, and reuses answers from the profile", () => {
    const s = transition(initialState(), { type: "select_person", id: "candidate-anna" });
    const job = s.jobs.find((x) => x.slug === "ai-operations-specialist")!;
    const after = transition(
      s,
      {
        type: "submit",
        jobId: job.id,
        notes: "",
        generated: "",
        answer: "W zespole obsługi zmieniłam przygotowanie odpowiedzi dla klientów.",
        consent: true,
        contribution: { material: "Notatka przed i po.", scope: "  " },
      },
      "2026-11-16T10:00:00.000Z",
      "application-contribution",
    );
    const app = after.applications.find((x) => x.id === "application-contribution")!;
    expect(app.contribution).toMatchObject({
      answers: { material: "Notatka przed i po." },
      groupBefore: "rest",
      groupAfter: "start",
    });
    expect(app.contribution?.asked).toContain("material");
    expect(after.people.find((x) => x.id === "candidate-anna")?.contributionAnswers).toEqual({
      material: "Notatka przed i po.",
    });
  });
  it("seeds a recruiter list where Match Score alone and the signal disagree", () => {
    const apps = initialState().applications.filter((x) => x.jobId === initialState().jobs[0].id);
    const groups = Object.fromEntries(
      apps.map((a) => [
        a.candidateName,
        contributionSignal(a.answer, a.contribution?.answers).group,
      ]),
    );
    expect(groups).toEqual({
      "Marek Nowak": "rest",
      "Bartłomiej Zając": "start",
      "Aleksandra Wrona": "start",
      "Natalia Mazur": "rest",
    });
  });
});
