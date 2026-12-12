export const DISCLAIMER = "This tool assists attorneys and does not provide legal advice.";

export function DisclaimerFooter() {
  return (
    <footer className="border-t bg-secondary px-5 py-4 text-center text-sm text-muted-foreground">
      <p>{DISCLAIMER}</p>
    </footer>
  );
}
