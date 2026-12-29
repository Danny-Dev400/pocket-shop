export function CartChanges({ changes = [] }: { changes?: string[] }) {
  if (changes.length === 0) return null;
  return (
    <ul className="cart-changes" role="status">
      {changes.map((change, i) => (
        <li key={i}>{change}</li>
      ))}
    </ul>
  );
}
