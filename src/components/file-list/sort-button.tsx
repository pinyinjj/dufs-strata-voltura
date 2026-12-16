import { cx } from '../../common';
import type { SortButtonPropsType } from '../../types';

const SortButton = ({ sort_key, label, sort, on_sort, className }: SortButtonPropsType) => {
  const active = sort.key === sort_key;
  return (
    <button
      onClick={() => on_sort(sort_key)}
      className={cx(
        'tap relative inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-mono font-medium uppercase tracking-[0.1em] leading-none cursor-pointer transition-[color,background-color,box-shadow] duration-[120ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-bg),0_0_0_4px_var(--color-accent)]',
        active ? 'v-sort-active bg-elevated text-text shadow-[inset_0_0_0_1px_var(--color-border-strong)]' : 'text-muted hover:text-text hover:bg-text/[0.04]',
        className,
      )}
    >
      {label}
      <span aria-hidden className={cx('text-accent-ink transition-opacity', active ? 'opacity-100' : 'opacity-0 w-0 overflow-hidden')}>
        {sort.asc ? '↓' : '↑'}
      </span>
      {active && <span className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-accent shadow-[0_0_8px_0_color-mix(in_srgb,var(--color-accent)_70%,transparent)]" />}
      {active && <span className="sr-only">{sort.asc ? '(ascending)' : '(descending)'}</span>}
    </button>
  );
};

export { SortButton };
