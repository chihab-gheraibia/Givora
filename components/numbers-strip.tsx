const numbers = [
  { value: "40+", label: "countries reached" },
  { value: "135", label: "currencies supported" },
  { value: "0%", label: "platform fee on gifts" },
  { value: "48h", label: "average payout time" },
];

export function NumbersStrip() {
  return (
    <section className="border-y border-white/8 bg-white/[0.02]" aria-label="Platform numbers">
      <div className="container-x grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
        {numbers.map((n) => (
          <div key={n.label}>
            <p className="text-3xl font-extrabold tracking-tight text-mint md:text-4xl">{n.value}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#7f8ba0]">{n.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
