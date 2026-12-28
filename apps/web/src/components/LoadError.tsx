export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert">
      <p>We could not load {what}. Check your connection and try again.</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
