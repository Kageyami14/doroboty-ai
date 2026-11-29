import { z } from "zod";

/** Five elements of a candidate's contribution that recruiters need to tell people apart. */
export const contributionElements = ["scope", "others", "effect", "outside", "material"] as const;
export type ContributionElement = (typeof contributionElements)[number];
export const contributionLabels: Record<ContributionElement, string> = {
  scope: "Moja własna praca",
  others: "Co robili inni",
  effect: "Efekt",
  outside: "Poza moim zakresem",
  material: "Przykład pracy, który mogę pokazać",
};

const answerText = z.string().trim().max(2000);
export const contributionAnswersSchema = z
  .object(Object.fromEntries(contributionElements.map((key) => [key, answerText.optional()])))
  .strict() as z.ZodType<Partial<Record<ContributionElement, string>>>;
export type ContributionAnswers = Partial<Record<ContributionElement, string>>;
export const contributionRecordSchema = z.object({
  asked: z.array(z.enum(contributionElements)).max(5),
  answers: contributionAnswersSchema,
  groupBefore: z.enum(["start", "rest"]),
  groupAfter: z.enum(["start", "rest"]),
});
export type ContributionRecord = z.infer<typeof contributionRecordSchema>;

export function sentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// Simple Polish keyword rules (prototype, not a language model). Kept close to the E01 backtest rules.
const OWN =
  /\b(sam|sama|samodzielnie|ja)\b|mój zakres|moja część|moją częścią|odpowiada(łem|łam)|\b\w+(łem|łam)\b/i;
const PARTICIPATION =
  /uczestnicz|brał(em|am) udział|pomaga(łem|łam)|wspiera(łem|łam)|pracowa(łem|łam) (nad|przy|w)|demo|prezentac|slajd|materiały do spotkań|zbiera(łem|łam) uwagi|kalendarz/i;
// A team mentioned only as context ("w zespole operacji") does not say who did the rest.
const OTHERS =
  /inna osoba|inne osoby|innej osoby|inny zespół|innego zespołu|drugi zespół|zespół (zrobił|przygotował|decydował|odpowiadał|robił)|inżynier|programist|kolega|koleżank|sponsor|manager|menedżer|kierownik|lider|dyrektor|razem z|po stronie|resztę|\b(zrobił|przygotował|napisał|prowadził|zbudował)(a|o|y)?\b/i;
const EFFECT =
  /\d+\s?(%|proc|razy|godz|min|dni|tyg)|skróci|zwiększ|zmniejsz|wzrós|wzrosł|spad|mierzy|mierzył|pomiar|sprawdzi|wynik|efekt|adopcj|użycia|decyzj|kompromis/i;
const OUTSIDE =
  /^nie\b|\bnie (robił|pisał|prowadził|budował|odpowiadał|projektował|decydował|był|miał)|poza moim|nie należał/i;
const WORK_MATERIAL =
  /repo|github|kod|komponent|notatk|dokument|opis zmiany|wyniki testów|test(y|ów)|fragment|analiz|raport|arkusz|przed i po|przed\/po|http/i;
const PRESENTATION_MATERIAL = /slajd|prezentac|demo|materiały spotkania/i;
/** In the free answer a material counts only when the candidate offers to show it. */
const MATERIAL_OFFER =
  /mogę (pokazać|udostępnić|przesłać)|pokażę|udostępni|link|http|repo|github|portfolio|załącz|mam notatk|notatkę|notatka|przed i po|przed\/po|wyniki testów/i;

export function ownScopeSentence(text: string) {
  return sentences(text).find((s) => !/^nie\b/i.test(s) && OWN.test(s) && !PARTICIPATION.test(s));
}
export function materialKind(text: string, requireOffer = false): "work" | "presentation" | "none" {
  if (requireOffer && !MATERIAL_OFFER.test(text)) return "none";
  if (WORK_MATERIAL.test(text)) return "work";
  if (PRESENTATION_MATERIAL.test(text)) return "presentation";
  return "none";
}

/** Which elements the candidate's own answer already covers. */
export function coveredElements(answer: string): Record<ContributionElement, boolean> {
  const parts = sentences(answer);
  return {
    scope: ownScopeSentence(answer) !== undefined,
    others: parts.some((s) => OTHERS.test(s)),
    effect: parts.some((s) => EFFECT.test(s)),
    outside: parts.some((s) => OUTSIDE.test(s)),
    material: sentences(answer).some((s) => materialKind(s, true) === "work"),
  };
}

function shorten(text: string, max = 110) {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

export interface ContributionQuestion {
  element: ContributionElement;
  question: string;
  hint: string;
}

/** Questions only about elements missing from the answer, phrased with the candidate's own words. */
export function contributionQuestions(
  answer: string,
  category: "build" | "apply" | "lead",
): ContributionQuestion[] {
  const covered = coveredElements(answer);
  const scope = ownScopeSentence(answer);
  const first = sentences(answer)[0];
  const quote = (s: string | undefined) => (s ? `Piszesz: „${shorten(s)}”. ` : "");
  const questions: Record<ContributionElement, ContributionQuestion> = {
    scope: {
      element: "scope",
      question: `${quote(first)}Co w tym projekcie było Twoją własną pracą?`,
      hint: "Np. „Sam przygotowałem…”, „Odpowiadałam za…”. Opisz tylko to, co robiłeś lub robiłaś osobiście.",
    },
    others: {
      element: "others",
      question: scope
        ? `${quote(scope)}Kto wykonał resztę projektu?`
        : "Kto jeszcze pracował przy tym projekcie i czym się zajmował?",
      hint: "Np. „API przygotowała inna osoba”, „Decyzję budżetową podejmował sponsor”.",
    },
    effect:
      category === "lead"
        ? {
            element: "effect",
            question: "Jaką decyzję lub kompromis udało się dzięki Twojej pracy przeprowadzić?",
            hint: "W rolach Lead efektem często jest decyzja, kolejność prac albo zatrzymanie projektu.",
          }
        : {
            element: "effect",
            question: "Jaki był efekt tej pracy i skąd o nim wiesz?",
            hint: "Liczba nie jest konieczna. Wystarczy opis, np. jak sprawdzaliście użycie.",
          },
    outside: {
      element: "outside",
      question: "Co w tym projekcie było poza Twoim zakresem?",
      hint: "To pomaga firmie nie przypisać Ci pracy, której nie wykonywałeś lub nie wykonywałaś.",
    },
    material: {
      element: "material",
      question: "Jaki przykład tej pracy możesz pokazać?",
      hint: "Np. fragment kodu, notatka o decyzjach, opis zmiany przed i po. Dane klientów mogą zostać prywatne.",
    },
  };
  return contributionElements.filter((e) => !covered[e]).map((e) => questions[e]);
}

export interface ContributionSignal {
  group: "start" | "rest";
  reason: string;
}

/** Recruiter grouping from the candidate's own words only (answer + optional answers). */
export function contributionSignal(
  answer: string,
  answers: ContributionAnswers = {},
): ContributionSignal {
  const ownText = [answer, answers.scope].filter(Boolean).join(" ");
  const scope = ownScopeSentence(answers.scope ?? "") ?? ownScopeSentence(ownText);
  const offered = sentences(answer).find((s) => materialKind(s, true) === "work");
  const kind = answers.material?.trim()
    ? materialKind(answers.material)
    : offered
      ? "work"
      : "none";
  const materialSentence = answers.material?.trim() || offered || "";
  if (scope && kind === "work")
    return {
      group: "start",
      reason: `Opisuje własną część pracy („${shorten(scope, 90)}”) i podaje przykład pracy: ${shorten(materialSentence, 80)}`,
    };
  if (scope)
    return {
      group: "rest",
      reason: `Opisuje własną część pracy („${shorten(scope, 90)}”), ale nie podaje przykładu pracy, który może pokazać. Zapytaj o niego na rozmowie.`,
    };
  if (kind === "work")
    return {
      group: "rest",
      reason: `Podaje przykład pracy (${shorten(materialSentence, 80)}), ale nie opisuje, co zrobił(a) samodzielnie. Zapytaj o to na rozmowie.`,
    };
  return {
    group: "rest",
    reason: "Odpowiedź nie opisuje jeszcze własnej części pracy. Zapytaj o nią na rozmowie.",
  };
}

export function cleanAnswers(answers: ContributionAnswers): ContributionAnswers {
  return Object.fromEntries(
    Object.entries(answers)
      .map(([k, v]) => [k, (v ?? "").trim()])
      .filter(([, v]) => v),
  ) as ContributionAnswers;
}
