import { ChevronDown } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  contributionLabels,
  contributionQuestions,
  type ContributionAnswers,
  type ContributionElement,
} from "./contribution";

/**
 * Optional, written questions about elements missing from the candidate's own answer (I06).
 * Collapsed by default; every question can be skipped; answers are the candidate's words.
 */
export function ContributionQuestions({
  answer,
  category,
  values,
  fromProfile,
  disabled,
  onChange,
}: {
  answer: string;
  category: "build" | "apply" | "lead";
  values: ContributionAnswers;
  fromProfile: ReadonlySet<ContributionElement>;
  disabled?: boolean;
  onChange: (element: ContributionElement, value: string) => void;
}) {
  const questions = contributionQuestions(answer, category);
  if (!questions.length) return null;
  const filled = questions.filter((q) => values[q.element]?.trim());
  return (
    <section
      className="application-form-section application-contribution"
      aria-labelledby="contribution-title"
    >
      <details className="application-contribution-details">
        <summary>
          <span>
            <span id="contribution-title" className="application-contribution-title">
              Opisz swój wkład (opcjonalnie)
            </span>
            <span className="application-contribution-count">
              {filled.length
                ? `Uzupełniono ${filled.length} z ${questions.length}`
                : `${questions.length} ${questions.length === 1 ? "pytanie" : questions.length < 5 ? "pytania" : "pytań"} na podstawie Twojej odpowiedzi`}
            </span>
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div className="application-contribution-body">
          <p className="application-help">
            Sprawdziliśmy Twoją odpowiedź i pytamy tylko o to, czego firma może jeszcze nie
            wiedzieć. Odpowiedz na pytania, które dobrze Cię opisują. Każde możesz pominąć, a
            rekruter nie zobaczy, które pytania pominięto.
          </p>
          <p className="application-contribution-tip">
            Rekruterom łatwiej wybrać, od kogo zacząć, gdy widzą Twoją własną część pracy i
            przykład, który możesz pokazać.
          </p>
          {questions.map((q) => (
            <div className="application-contribution-question" key={q.element}>
              <label htmlFor={`contribution-${q.element}`}>{q.question}</label>
              <p id={`contribution-${q.element}-hint`} className="application-help">
                {q.hint}
                {fromProfile.has(q.element) && values[q.element]
                  ? " Uzupełnione z Twojego profilu – sprawdź, czy pasuje do tej oferty."
                  : ""}
              </p>
              <Textarea
                id={`contribution-${q.element}`}
                aria-describedby={`contribution-${q.element}-hint`}
                rows={3}
                maxLength={2000}
                disabled={disabled}
                value={values[q.element] ?? ""}
                onChange={(e) => onChange(q.element, e.target.value)}
              />
            </div>
          ))}
          {filled.length > 0 && (
            <section className="application-contribution-preview" aria-label="Podgląd dla firmy">
              <h4>Tak firma zobaczy Twój wkład</h4>
              <dl>
                {filled.map((q) => (
                  <div key={q.element}>
                    <dt>{contributionLabels[q.element]}</dt>
                    <dd>{values[q.element]?.trim()}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <p className="application-help">
            Odpowiedzi zapiszemy w Twoim profilu, żeby nie wpisywać ich przy kolejnej aplikacji.
          </p>
        </div>
      </details>
    </section>
  );
}
