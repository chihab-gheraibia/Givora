export function GivoraMark() {
  return (
    <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-mint text-mint-ink">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <path d="M12 21s-7-4.6-9.2-8.5C.9 8.9 3 5.5 6.4 5.5c2 0 3.4 1 4.1 2.2.7-1.2 2.1-2.2 4.1-2.2 3.4 0 5.5 3.4 3.6 7C19 16.4 12 21 12 21Z" />
      </svg>
      <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-coral" />
    </span>
  );
}
