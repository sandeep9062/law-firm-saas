export const DISCLAIMER = "This tool assists attorneys and does not provide legal advice.";

export function DisclaimerFooter() {
  return (
    <footer className="border-t border-border bg-secondary px-5 py-6 text-center text-xs text-muted-foreground">
      <p>{DISCLAIMER}</p>
    </footer>
  );
}
