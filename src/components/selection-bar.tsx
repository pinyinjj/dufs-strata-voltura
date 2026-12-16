import { btn, cx, format_bytes } from '../common';
import { CheckboxIcon, DownloadIcon, MoveIcon, TrashIcon, XIcon } from './icons';
import type { SelectionBarPropsType } from '../types';

const SelectionBar = ({ count, size, all, on_clear, on_toggle_all, on_download, on_move, on_delete }: SelectionBarPropsType) => (
  <div className="fixed z-30 inset-x-0 bottom-0 pb-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.5rem))] px-3 pointer-events-none">
    <div className="v-focal-card pointer-events-auto mx-auto max-w-2xl flex items-center gap-2.5 px-3.5 py-2.5 animate-[rise_200ms_cubic-bezier(0.2,0.7,0.2,1)]">
      <button
        onClick={on_clear}
        className="tap inline-flex items-center justify-center w-9 h-9 rounded-full text-on-accent/80 hover:text-on-accent hover:bg-black/10 cursor-pointer transition-colors"
        aria-label="clear selection"
      >
        <XIcon className="w-4 h-4 shrink-0" />
      </button>
      <div className="flex-1 min-w-0 flex items-center gap-2.5">
        <span className="w-2 h-2 rounded-full bg-on-accent shadow-[0_0_0_3px_rgba(20,24,26,0.12)] shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <div className="font-display text-sm font-semibold leading-tight">{count} selected</div>
          {size > 0 && <div className="text-xs text-on-accent/75 font-mono tabular-nums">{format_bytes(size)}</div>}
        </div>
      </div>
      <button
        onClick={on_toggle_all}
        className="tap inline-flex items-center justify-center w-9 h-9 rounded-full text-on-accent hover:bg-black/10 cursor-pointer transition-colors"
        aria-label={all ? 'deselect all' : 'select all'}
        title="select all"
      >
        <CheckboxIcon className="w-[18px] h-[18px] shrink-0" checked={all} partial={!all} />
      </button>
      {on_move && (
        <button onClick={on_move} className={cx(btn.focal, btn.text, 'max-sm:px-3')} aria-label="move selected">
          <MoveIcon className="w-4 h-4 shrink-0" /> <span className="max-sm:hidden">move</span>
        </button>
      )}
      <button onClick={on_download} className={cx(btn.focal, btn.text, 'max-sm:px-3')} aria-label="download selected">
        <DownloadIcon className="w-4 h-4 shrink-0" /> <span className="max-sm:hidden">download</span>
      </button>
      {on_delete && (
        <button onClick={on_delete} className={cx(btn.base, 'v-btn-focal-danger h-9 px-4 max-sm:px-3')} aria-label="delete selected">
          <TrashIcon className="w-4 h-4 shrink-0" /> <span className="max-sm:hidden">delete</span>
        </button>
      )}
    </div>
  </div>
);

export { SelectionBar };
