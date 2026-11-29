import { PageTitle } from "./shell";
import { usePrototype } from "./store";
import { contributionElements, contributionLabels } from "./contribution";
export function CasePage() {
  const { state } = usePrototype();
  const withQuestions = state.applications.filter((a) => a.contribution?.asked.length);
  const answered = withQuestions.filter((a) => Object.keys(a.contribution!.answers).length);
  const improved = withQuestions.filter(
    (a) => a.contribution!.groupBefore === "rest" && a.contribution!.groupAfter === "start",
  );
  const percent = (n: number, d: number) => (d ? `${Math.round((100 * n) / d)}%` : "–");
  return (
    <>
      <PageTitle>Materiały case study</PageTitle>
      <section className="prototype-panel prototype-form">
        <h2>Etap początkowy</h2>
        <p>
          Zespół chce zwiększyć liczbę ukończonych aplikacji. Sprawdź, gdzie użytkownicy rezygnują i
          co dzieje się po wysłaniu zgłoszenia.
        </p>
        <p>
          Dane historyczne są osobnym materiałem dydaktycznym. Twoje działania w prototypie nie
          zmieniają tych wyników.
        </p>
        <a
          className="text-[var(--gui-link)] underline"
          href={`${import.meta.env.BASE_URL}case/baseline.csv`}
          download
        >
          Pobierz dane etapu początkowego
        </a>
      </section>
      <section
        className="prototype-panel prototype-form mt-6"
        aria-labelledby="contribution-metrics"
      >
        <h2 id="contribution-metrics">Pomiar: pytania o wkład kandydata</h2>
        <p>
          Aplikacje w tym scenariuszu przeglądarki, łącznie z przykładowymi (przykład Marka powstał
          przed pytaniami). Pytania są dobrowolne; rekruter nie widzi, które pominięto.
        </p>
        <dl className="contribution-list">
          <div>
            <dt>Aplikacje, w których pojawiły się pytania</dt>
            <dd>
              {withQuestions.length} z {state.applications.length}
            </dd>
          </div>
          <div>
            <dt>Odpowiedziano na co najmniej jedno pytanie</dt>
            <dd>
              {answered.length} z {withQuestions.length} (
              {percent(answered.length, withQuestions.length)})
            </dd>
          </div>
          <div>
            <dt>Przejście do grupy „Zacznij od tych osób” dzięki odpowiedziom</dt>
            <dd>
              {improved.length} z {withQuestions.length} (
              {percent(improved.length, withQuestions.length)})
            </dd>
          </div>
          {contributionElements.map((key) => {
            const asked = withQuestions.filter((a) => a.contribution!.asked.includes(key)).length;
            const done = withQuestions.filter((a) => a.contribution!.answers[key]).length;
            return (
              <div key={key}>
                <dt>Pytanie: {contributionLabels[key]}</dt>
                <dd>
                  odpowiedzi {done} z {asked} ({percent(done, asked)})
                </dd>
              </div>
            );
          })}
        </dl>
      </section>
    </>
  );
}
