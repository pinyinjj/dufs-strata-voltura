import { useEffect, useState } from 'react';
import { safe } from 'safe-wrapper';
import { base_name, btn, can_drop_into, cx, dir_url, entry_url, home_url, is_dir, is_root, parent_url } from '../../common';
import { fetch_index } from '../../services';
import { ChevronRightIcon, FolderIcon } from '../icons';
import { Dialog } from './dialog';
import type { MoveDialogPropsType, PathEntryType } from '../../types';

type BrowseStateType = { href: string; dirs: PathEntryType[]; error: string };

const MoveDialog = ({ entries, source_href, on_move, on_cancel }: MoveDialogPropsType) => {
  const [browse_href, set_browse_href] = useState(source_href);
  const [state, set_state] = useState<BrowseStateType>({ href: '', dirs: [], error: '' });

  const loading = state.href !== browse_href;
  const target_url = dir_url(browse_href);
  const can_move_here = can_drop_into(entries, source_href, target_url);
  const [first] = entries;
  const title = entries.length === 1 && first ? `move “${base_name(first.name)}”` : `move ${entries.length} items`;

  useEffect(() => {
    let active = true;
    void safe(fetch_index)(dir_url(browse_href), '').then(([err, index]) => {
      if (!active) return;
      if (err || !index) {
        set_state({ href: browse_href, dirs: [], error: err?.message ?? 'failed to load folder' });
        return;
      }
      set_state({
        href: browse_href,
        dirs: (index.paths ?? []).filter(is_dir).sort((a, b) => a.name.localeCompare(b.name)),
        error: '',
      });
    });
    return () => {
      active = false;
    };
  }, [browse_href]);

  const is_self = (dir: PathEntryType) => entries.some(item => is_dir(item) && entry_url(source_href, item) === entry_url(browse_href, dir));

  const go_parent = () => {
    const up = parent_url(browse_href);
    const prefix = home_url();
    const rel = up.startsWith(prefix) ? up.slice(prefix.length).replace(/\/$/, '') : '';
    set_browse_href(decodeURIComponent(rel));
  };

  const enter_dir = (dir: PathEntryType) => {
    const next = browse_href ? `${browse_href.replace(/\/$/, '')}/${dir.name}` : dir.name;
    set_browse_href(next);
  };

  return (
    <Dialog
      title={title}
      on_close={on_cancel}
      footer={
        <>
          <button type="button" className={cx(btn.outline, btn.text)} onClick={on_cancel}>
            cancel
          </button>
          <button type="button" className={cx(btn.primary, btn.text)} disabled={!can_move_here} onClick={() => on_move(entries, target_url)}>
            move here
          </button>
        </>
      }
    >
      <div className="mb-2.5 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg border border-border text-[11px] font-mono text-muted truncate">
        <span className="text-accent-ink shrink-0">to:</span>
        <span className="truncate text-text">{is_root(browse_href) ? '/ (home)' : `/${browse_href.replace(/^\/+|\/+$/g, '')}`}</span>
      </div>
      <div className="max-h-60 overflow-y-auto rounded-[16px] border border-border bg-bg divide-y divide-border">
        {!is_root(browse_href) && (
          <button
            type="button"
            onClick={go_parent}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-mono text-muted hover:text-text hover:bg-text/[0.04] cursor-pointer"
          >
            <FolderIcon className="w-4 h-4 shrink-0" />
            <span>..</span>
          </button>
        )}
        {loading ? (
          <div className="px-4 py-6 text-center text-xs font-mono text-muted">loading folders…</div>
        ) : state.error ? (
          <div className="px-4 py-6 text-center text-xs text-red">{state.error}</div>
        ) : !state.dirs.length ? (
          <div className="px-4 py-6 text-center text-xs font-mono text-muted">no subfolders here</div>
        ) : (
          state.dirs.map(dir => {
            const disabled = is_self(dir);
            return (
              <button
                key={dir.name}
                type="button"
                disabled={disabled}
                onClick={() => enter_dir(dir)}
                className={cx(
                  'w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs transition-colors',
                  disabled ? 'opacity-40 cursor-not-allowed' : 'text-text hover:bg-text/[0.04] cursor-pointer',
                )}
              >
                <span className="w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center shrink-0">
                  <FolderIcon className="w-3.5 h-3.5" />
                </span>
                <span className="flex-1 truncate font-medium">{dir.name}</span>
                {!disabled && <ChevronRightIcon className="w-3.5 h-3.5 text-muted shrink-0" />}
              </button>
            );
          })
        )}
      </div>
    </Dialog>
  );
};

export { MoveDialog };
