export function QaBanner() {
  if (__APP_ENVIRONMENT__ !== "qa") return null;
  return (
    <p className="qa-banner">
      <strong>QA environment.</strong> For testing only. Its products and orders can be reset at any time.
    </p>
  );
}
