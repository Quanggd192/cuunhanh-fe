/** Dấu tia chớp trên nền đỏ nghiêng. */
export const Logo = () => (
  <span className="inline-flex items-center gap-2.5 text-[1.4rem] font-bold tracking-tight text-foreground">
    <svg viewBox="0 0 36 36" className="size-9" aria-hidden>
      <path
        d="M19.6 1.900a5 5 0 0 1 6.300.6l7.200 7.200a5 5 0 0 1 .5 6.300L22.500 32.300a5 5 0 0 1-7.700.7L3 21.200a5 5 0 0 1 .7-7.700Z"
        fill="#d81616"
      />
      <path d="M21.300 6.500 9.700 19.300h6.700l-2.200 9.600 12-13.300h-7Z" fill="#fff" />
    </svg>
    <span>
      Cứu<span className="text-primary">Nhanh</span>
    </span>
  </span>
);
