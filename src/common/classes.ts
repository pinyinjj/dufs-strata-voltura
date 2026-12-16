const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');

const BASE =
  'tap inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-[13px] font-medium leading-none cursor-pointer select-none transition-[color,background-color,border-color,box-shadow,transform] duration-[120ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] active:translate-y-px disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-bg),0_0_0_4px_var(--color-accent)]';

const btn = {
  base: BASE,
  outline: `v-btn-outline ${BASE} h-9`,
  ghost: `v-btn-ghost ${BASE} h-9`,
  primary: `v-btn-primary ${BASE} h-9 font-semibold`,
  focal: `v-btn-focal ${BASE} h-9 font-semibold`,
  danger: `${BASE} h-9 border border-red/45 bg-red/10 text-red hover:bg-red hover:text-white`,
  icon: 'w-9 max-sm:h-10 max-sm:w-10',
  text: 'px-4',
};

export { btn, cx };
