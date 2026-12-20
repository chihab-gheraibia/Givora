const partners = [
  "WATERLINE", "OpenEd", "TERRA", "HEALTHBRIDGE", "KindLoop", "NOVA RELIEF",
];

export function LogoCloud() {
  const items = [...partners, ...partners];
  return (
    <section className="border-y border-white/8 py-8" aria-label="Trusted organisations">
      <div className="marquee overflow-hidden">
        <div className="marquee-track">
          {items.map((name, i) => (
            <span key={i} className="mx-8 text-sm font-extrabold tracking-[0.24em] text-[#6f7c91]">
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
