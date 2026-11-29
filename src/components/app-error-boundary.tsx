import { Component, type ErrorInfo, type ReactNode } from "react";
import posthog from "posthog-js";
import { Button, buttonVariants } from "@/components/ui/button";

interface Props {
  children: ReactNode;
}
interface State {
  failed: boolean;
}

/**
 * Last-resort boundary: replaces a blank page after an unexpected render error.
 * The structured log includes only the error type, never the error message or user text.
 * Navigating to another hash route (e.g. settings) clears the error.
 */
export class AppErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State {
    return { failed: true };
  }
  componentDidCatch(error: unknown, info: ErrorInfo) {
    const kind = error instanceof Error ? error.name : typeof error;
    if (
      import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN &&
      import.meta.env.VITE_PUBLIC_POSTHOG_HOST
    ) {
      posthog.captureException(error);
      posthog.logger.error("application_render_failed", { error_type: kind });
    }
    console.error(`[DoRoboty.ai] Nieoczekiwany błąd aplikacji (${kind})`, info.componentStack);
  }
  componentDidMount() {
    window.addEventListener("hashchange", this.reset);
  }
  componentWillUnmount() {
    window.removeEventListener("hashchange", this.reset);
  }
  reset = () => {
    if (this.state.failed) this.setState({ failed: false });
  };
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="min-h-dvh bg-background text-foreground">
        <section
          className="prototype-section max-w-2xl"
          role="alert"
          aria-labelledby="app-error-title"
        >
          <h1 id="app-error-title">Coś poszło nie tak</h1>
          <p className="mt-4">
            Ten ekran nie mógł się wyświetlić. Twoje dane scenariusza zostają w tej przeglądarce.
            Odśwież stronę albo przejdź do ustawień, aby wyeksportować dane lub zresetować
            scenariusz.
          </p>
          <p className="mt-2">
            Jeśli problem się powtarza, napisz w wątku prototypu na Circle (AI Prototype Arena), na
            jakim ekranie i po jakiej czynności wystąpił.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => window.location.reload()}>Odśwież stronę</Button>
            <a className={buttonVariants({ variant: "outline" })} href="#/app/settings">
              Ustawienia danych
            </a>
          </div>
        </section>
      </main>
    );
  }
}
