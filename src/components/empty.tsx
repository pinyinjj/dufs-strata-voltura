import { FolderIcon } from './icons';
import type { EmptyPropsType } from '../types';

const Empty = ({ title, hint, children }: EmptyPropsType) => (
  <div className="my-auto mx-auto w-full max-w-lg rounded-[22px] border border-border bg-surface flex flex-col items-center text-center py-14 px-8">
    <div className="w-16 h-16 rounded-2xl border border-border bg-bg shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-border)_80%,transparent)] flex items-center justify-center mb-5">
      <FolderIcon className="w-7 h-7 text-accent-ink" />
    </div>
    <p className="font-display text-base font-semibold tracking-tight text-text">{title}</p>
    {hint && <p className="text-[13px] text-muted mt-1.5">{hint}</p>}
    {children}
  </div>
);

export { Empty };
