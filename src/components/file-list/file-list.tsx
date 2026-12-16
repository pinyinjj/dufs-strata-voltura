import { useMemo, useRef, useState } from 'react';
import { can_drop_into, cx, file_type, has_move_data, is_plain_click, parse_move_names } from '../../common';
import { CheckboxIcon, FolderIcon } from '../icons';
import { FileRow } from './file-row';
import { grid } from './grid';
import { SortButton } from './sort-button';
import type { FileKindType, FileListPropsType, PathEntryType } from '../../types';

type BucketKeyType = 'folders' | 'media' | 'docs' | 'code' | 'other';

const BUCKETS: { key: BucketKeyType; label: string; color: string }[] = [
  { key: 'folders', label: 'folders', color: 'var(--color-accent)' },
  { key: 'media', label: 'media', color: '#e58940' },
  { key: 'docs', label: 'docs', color: '#3a8fd9' },
  { key: 'code', label: 'code', color: '#c84b86' },
  { key: 'other', label: 'other', color: '#5ac36b' },
];

const bucket_of = (entry: PathEntryType): BucketKeyType => {
  const kind: FileKindType = file_type(entry);
  if (kind === 'dir') return 'folders';
  if (kind === 'image' || kind === 'video' || kind === 'audio') return 'media';
  if (kind === 'doc' || kind === 'archive') return 'docs';
  if (kind === 'code') return 'code';
  return 'other';
};

const FileList = (props: FileListPropsType) => {
  const { href, paths, parent, sort, selected, selecting, can_move, dragging_entries, on_sort, on_toggle_all, on_navigate, on_drop_move } = props;
  const all = paths.length > 0 && selected.size === paths.length;
  const some = selected.size > 0 && !all;
  const parent_depth = useRef(0);
  const [parent_over, set_parent_over] = useState(false);

  const selected_entries = useMemo(() => paths.filter(entry => selected.has(entry.name)), [paths, selected]);

  const can_drop_parent = (transfer: DataTransfer | null) => !!parent && can_move && has_move_data(transfer) && (dragging_entries.length === 0 || can_drop_into(dragging_entries, href, parent));

  const distribution = useMemo(() => {
    const counts: Record<BucketKeyType, number> = { folders: 0, media: 0, docs: 0, code: 0, other: 0 };
    for (const entry of paths) counts[bucket_of(entry)] += 1;
    return BUCKETS.filter(bucket => counts[bucket.key] > 0).map(bucket => ({
      ...bucket,
      count: counts[bucket.key],
      percent: Math.round((counts[bucket.key] / paths.length) * 100),
    }));
  }, [paths]);

  return (
    <div className="rounded-[22px] border border-border bg-surface overflow-clip">
      <div role="table" aria-label="files">
        <div role="row" className={cx(grid(selecting), 'h-12 px-5 border-b border-border bg-surface/95 backdrop-blur-md select-none sm:sticky sm:top-[128px] sm:z-[5]')}>
          <button
            onClick={on_toggle_all}
            className={cx(
              'flex items-center justify-center w-6 h-6 cursor-pointer focus-visible:outline-none focus-visible:text-accent-ink',
              !selecting && 'max-sm:hidden',
              all || some ? 'text-accent-ink' : 'text-muted hover:text-text',
            )}
            aria-label={all ? 'deselect all' : 'select all'}
          >
            <CheckboxIcon className="w-[18px] h-[18px] shrink-0" checked={all} partial={some} />
          </button>
          <div className="justify-self-start">
            <SortButton sort_key="name" label="name" sort={sort} on_sort={on_sort} />
          </div>
          <div className="justify-self-start max-sm:hidden">
            <SortButton sort_key="time" label="modified" sort={sort} on_sort={on_sort} />
          </div>
          <div className="justify-self-end sm:justify-self-start">
            <SortButton sort_key="size" label="size" sort={sort} on_sort={on_sort} />
          </div>
          <span className={cx(selecting && 'max-sm:hidden')} />
        </div>

        {parent && (
          <a
            href={parent}
            onClick={event => {
              if (!is_plain_click(event)) return;
              event.preventDefault();
              on_navigate(parent);
            }}
            onDragEnter={event => {
              if (!can_drop_parent(event.dataTransfer)) return;
              event.preventDefault();
              parent_depth.current += 1;
              set_parent_over(true);
            }}
            onDragOver={event => {
              if (!can_drop_parent(event.dataTransfer)) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
            }}
            onDragLeave={event => {
              if (!parent || !can_move || !has_move_data(event.dataTransfer)) return;
              parent_depth.current -= 1;
              if (parent_depth.current <= 0) {
                parent_depth.current = 0;
                set_parent_over(false);
              }
            }}
            onDrop={event => {
              if (!can_drop_parent(event.dataTransfer)) return;
              event.preventDefault();
              parent_depth.current = 0;
              set_parent_over(false);
              const names = parse_move_names(event.dataTransfer);
              if (names.length) on_drop_move(names, parent);
            }}
            className={cx(
              grid(selecting),
              'h-[60px] px-5 border-b border-border transition-[background-color,box-shadow,color] duration-[120ms]',
              parent_over ? 'bg-accent-dim text-text ring-2 ring-inset ring-accent shadow-[0_0_20px_-6px_var(--color-accent)]' : 'text-muted hover:bg-text/[0.03] hover:text-text',
            )}
          >
            <span className={cx(!selecting && 'max-sm:hidden')} />
            <span className="flex items-center gap-3.5 min-w-0">
              <span className={cx('w-9 h-9 rounded-full border flex items-center justify-center shrink-0', parent_over ? 'bg-accent text-on-accent border-accent-deep' : 'bg-bg border-border')}>
                <FolderIcon className={cx('w-[18px] h-[18px] shrink-0', parent_over ? 'text-on-accent' : 'text-muted')} />
              </span>
              <span className="font-mono text-sm">..</span>
            </span>
            {parent_over && (
              <span className="col-start-5 justify-self-end max-sm:hidden inline-flex items-center h-7 px-3 rounded-full bg-accent text-on-accent text-xs font-mono font-semibold whitespace-nowrap shadow-[0_0_14px_-2px_var(--color-accent)]">
                drop to move
              </span>
            )}
          </a>
        )}

        {paths.map(entry => (
          <FileRow key={entry.name} {...props} entry={entry} is_selected={selected.has(entry.name)} selected_entries={selected_entries} />
        ))}
      </div>

      {distribution.length > 0 && (
        <div className="px-5 py-3.5 border-t border-border bg-bg/45 flex flex-col gap-2.5">
          <div className="v-dist-bar flex h-2.5 rounded-full bg-bg p-[1px] gap-[3px] overflow-hidden" aria-hidden="true">
            {distribution.map(item => (
              <div
                key={item.key}
                className="v-dist-seg h-full rounded-full transition-[filter] duration-[180ms]"
                style={{ flexGrow: item.count, backgroundColor: item.color }}
                title={`${item.label}: ${item.count} (${item.percent}%)`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-muted">
            {distribution.map(item => (
              <span key={item.key} className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="uppercase tracking-[0.08em]">{item.label}</span>
                <span className="text-text tabular-nums">{item.count}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export { FileList };
