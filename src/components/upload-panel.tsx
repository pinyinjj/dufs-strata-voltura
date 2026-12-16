import { useEffect, useState } from 'react';
import { base_name, btn, cx, format_bytes, format_eta, is_running, plural } from '../common';
import { AlertIcon, CheckIcon, ChevronDownIcon, XIcon } from './icons';
import type { UploadPanelPropsType, UploadStatusType } from '../types';

const DISMISS_MS = 3500;
const BARS = [0, 120, 240, 360, 480];
const DOTS = [0, 150, 300];

const STATUS_TEXT: Record<UploadStatusType, string> = {
  queued: 'queued',
  active: '',
  retrying: 'reconnecting…',
  done: 'done',
  error: 'failed',
  cancelled: 'cancelled',
};

const UploadPanel = ({ items, rate, raised, on_cancel, on_retry, on_dismiss }: UploadPanelPropsType) => {
  const [open, set_open] = useState(false);
  const total = items.reduce((sum, item) => sum + item.size, 0);
  const loaded = items.reduce((sum, item) => sum + (item.status === 'done' ? item.size : item.loaded), 0);
  const running = items.filter(is_running).length;
  const failed = items.filter(item => item.status === 'error').length;
  const cancelled = items.filter(item => item.status === 'cancelled').length;
  const finished = items.filter(item => item.status === 'done').length;
  const reconnecting = items.some(item => item.status === 'retrying');
  const percent = total ? Math.floor((loaded / total) * 100) : 100;
  const only_cancelled = !running && !failed && !finished && cancelled > 0;

  useEffect(() => {
    if (!items.length || running || failed) return;
    const timer = setTimeout(on_dismiss, DISMISS_MS);
    return () => clearTimeout(timer);
  }, [items.length, running, failed, on_dismiss]);

  const [first] = items;
  if (!first) return null;

  const outcome = [finished && `${finished} uploaded`, failed && `${failed} failed`, cancelled && `${cancelled} cancelled`].filter(Boolean).join(' · ');
  const title = running
    ? items.length === 1
      ? `uploading ${base_name(first.path)}`
      : `uploading · ${finished} of ${items.length} done`
    : failed || cancelled
      ? outcome
      : `uploaded ${plural(finished, 'file')}`;

  const progress =
    loaded >= total
      ? '100% · finishing…'
      : rate > 0
        ? `${percent}% · ${format_bytes(rate)}/s · ${format_eta((total - loaded) / rate)}`
        : `${percent}% · ${format_bytes(loaded)} of ${format_bytes(total)}`;
  const summary = finished === items.length ? format_bytes(total) : `${format_bytes(loaded)} of ${format_bytes(total)}`;
  const detail = !running ? (
    summary
  ) : reconnecting ? (
    <>
      {percent}% · <span className="text-accent-ink">reconnecting…</span>
    </>
  ) : (
    progress
  );

  const tone = failed ? 'text-red' : only_cancelled ? 'text-dim' : 'text-green';
  const icon = running ? (
    <span className="h-7 px-2 rounded-[10px] bg-bg shadow-[inset_0_0_0_1px_var(--color-border)] inline-flex items-center gap-[3px]" aria-hidden="true">
      {BARS.map(delay => (
        <span key={delay} className="v-loader-bar" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </span>
  ) : failed ? (
    <AlertIcon className="w-4 h-4" />
  ) : only_cancelled ? (
    <XIcon className="w-4 h-4" />
  ) : (
    <CheckIcon className="w-4 h-4" />
  );
  const bar = running ? 'bg-accent shadow-[0_0_10px_var(--color-accent)]' : failed ? 'bg-red' : only_cancelled ? 'bg-dim' : 'bg-green';

  return (
    <div
      className={cx(
        'fixed z-40 right-4 max-sm:left-4 sm:w-[440px] rounded-[18px] border border-border-strong bg-surface shadow-[0_18px_50px_-14px_rgba(0,0,0,0.65)] animate-[rise_200ms_cubic-bezier(0.2,0.7,0.2,1)] overflow-hidden transition-[bottom] duration-200 ease-[cubic-bezier(0.2,0.7,0.2,1)]',
        raised ? 'bottom-[calc(max(4.5rem,env(safe-area-inset-bottom)+3.5rem)+4.75rem)]' : 'bottom-[max(1.5rem,env(safe-area-inset-bottom))]',
      )}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 px-4 py-3.5">
        <span className={cx('shrink-0', !running && tone)}>{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[13px] font-medium truncate" title={items.length === 1 ? first.path : undefined}>
            <span className="truncate">{title}</span>
            {running && (
              <span className="inline-flex items-center gap-[3px] shrink-0" aria-hidden="true">
                {DOTS.map(delay => (
                  <span key={delay} className="v-loader-dot" style={{ animationDelay: `${delay}ms` }} />
                ))}
              </span>
            )}
          </div>
          <div className="text-xs text-muted font-mono tabular-nums truncate">{detail}</div>
        </div>
        <button onClick={() => set_open(previous => !previous)} className={cx(btn.ghost, 'w-8 h-8')} aria-label={open ? 'collapse' : 'expand'} aria-expanded={open}>
          <ChevronDownIcon className={cx('w-4 h-4 shrink-0 transition-transform duration-200', open && 'rotate-180')} />
        </button>
        {running ? (
          <button onClick={on_cancel} className={cx(btn.outline, 'h-8 px-3')}>
            cancel
          </button>
        ) : (
          <>
            {failed > 0 && (
              <button onClick={on_retry} className={cx(btn.primary, 'h-8 px-3')}>
                retry
              </button>
            )}
            <button onClick={on_dismiss} className={cx(btn.ghost, 'w-8 h-8')} aria-label="dismiss">
              <XIcon className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
      <div className="h-[3px] bg-bg">
        <div className={cx('h-full transition-[width] duration-200', bar)} style={{ width: `${percent}%` }} />
      </div>
      {open && (
        <ul className="max-h-64 overflow-auto py-1.5 border-t border-border">
          {items.map(item => (
            <li key={item.id} className="flex items-center gap-2 px-4 py-1.5 text-[11px] font-mono">
              <span className="flex-1 truncate text-text" title={item.path}>
                {item.path}
              </span>
              <span
                className={cx('shrink-0 tabular-nums', item.status === 'error' ? 'text-red' : item.status === 'done' ? 'text-green' : item.status === 'retrying' ? 'text-accent-ink' : 'text-muted')}
                title={item.error}
              >
                {item.status === 'active' ? `${item.size ? Math.round((item.loaded / item.size) * 100) : 0}%` : item.status === 'error' ? (item.error ?? STATUS_TEXT.error) : STATUS_TEXT[item.status]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export { UploadPanel };
