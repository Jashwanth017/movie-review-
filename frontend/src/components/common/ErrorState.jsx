export function ErrorState({ message }) {
  return (
    <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200" role="alert">
      Error: {message}
    </div>
  );
}
