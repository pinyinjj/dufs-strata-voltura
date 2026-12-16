import { type DragEvent, type MouseEvent, type PointerEvent, useRef, useState } from 'react';
import {
  MOVE_MIME,
  anchor_of,
  base_name,
  can_drop_into,
  create_drag_badge,
  cx,
  dir_name,
  entry_url,
  file_type,
  format_date,
  format_date_full,
  format_size,
  has_move_data,
  is_dir,
  is_plain_click,
  parse_move_names,
} from '../../common';
import { CheckboxIcon, DownloadIcon, FileTypeIcon, LinkIcon, MoreIcon } from '../icons';
import { grid } from './grid';
import type { FileKindType, FileRowPropsType, PressStateType } from '../../types';

const LONG_PRESS_MS = 450;

const AVATAR_STYLE: Record<FileKindType, string> = {
  dir: 'bg-accent text-on-accent shadow-[0_0_0_1px_var(--color-accent-deep)]',
  image: 'bg-[#e58940] text-[#1a0c05]',
  video: 'bg-[#e58940] text-[#1a0c05]',
  audio: 'bg-[#5ac36b] text-[#052f0b]',
  doc: 'bg-[#3a8fd9] text-[#03192f]',
  archive: 'bg-[#3a8fd9] text-[#03192f]',
  code: 'bg-[#c84b86] text-[#1e0815]',
  file: 'bg-elevated text-text border border-border-strong',
};

const FileRow = ({
  entry,
  href,
  is_selected,
  selected_entries,
  selecting,
  can_archive,
  can_move,
  dragging_entries,
  on_toggle,
  on_open,
  on_menu,
  on_copy_link,
  on_long_press,
  on_drag_start,
  on_drag_end,
  on_drop_move,
}: FileRowPropsType) => {
  const dir = is_dir(entry);
  const kind = file_type(entry);
  const url = entry_url(href, entry);
  const folder = dir_name(entry.name);
  const name = base_name(entry.name);
  const press = useRef<PressStateType | null>(null);
  const drop_depth = useRef(0);
  const [drop_over, set_drop_over] = useState(false);

  const is_dragging = dragging_entries.some(item => item.name === entry.name);
  const can_accept_drop = (transfer: DataTransfer | null) => dir && can_move && has_move_data(transfer) && (dragging_entries.length === 0 || can_drop_into(dragging_entries, href, url));

  const start_press = (event: PointerEvent) => {
    press.current = null;
    if (event.pointerType !== 'touch') return;
    const timer = window.setTimeout(() => {
      if (press.current) press.current.fired = true;
      navigator.vibrate?.(10);
      on_long_press(entry);
    }, LONG_PRESS_MS);
    press.current = { timer, fired: false };
  };

  const cancel_press = () => {
    if (press.current) clearTimeout(press.current.timer);
  };

  const activate = (event: MouseEvent) => {
    if (press.current?.fired) {
      event.preventDefault();
      press.current = null;
      return;
    }
    if (!is_plain_click(event) && !(selecting && event.shiftKey)) return;
    event.preventDefault();
    if (selecting) on_toggle(entry.name, event.shiftKey);
    else on_open(entry);
  };

  const start_drag = (event: DragEvent<HTMLDivElement>) => {
    if (!can_move) {
      event.preventDefault();
      return;
    }
    const moving = is_selected && selected_entries.length > 0 ? selected_entries : [entry];
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData(MOVE_MIME, JSON.stringify(moving.map(item => item.name)));
    event.dataTransfer.setData('text/plain', moving.map(item => base_name(item.name)).join(', '));
    const badge = create_drag_badge(moving.length === 1 ? name : `${moving.length} items`);
    event.dataTransfer.setDragImage?.(badge, 24, 16);
    requestAnimationFrame(() => badge.remove());
    on_drag_start(moving);
  };

  return (
    <div
      role="row"
      aria-selected={is_selected}
      draggable={can_move}
      onDragStart={start_drag}
      onDragEnd={() => {
        drop_depth.current = 0;
        set_drop_over(false);
        on_drag_end();
      }}
      onDragEnter={event => {
        if (!can_accept_drop(event.dataTransfer)) return;
        event.preventDefault();
        drop_depth.current += 1;
        set_drop_over(true);
      }}
      onDragOver={event => {
        if (!can_accept_drop(event.dataTransfer)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      }}
      onDragLeave={event => {
        if (!dir || !can_move || !has_move_data(event.dataTransfer)) return;
        drop_depth.current -= 1;
        if (drop_depth.current <= 0) {
          drop_depth.current = 0;
          set_drop_over(false);
        }
      }}
      onDrop={event => {
        if (!can_accept_drop(event.dataTransfer)) return;
        event.preventDefault();
        drop_depth.current = 0;
        set_drop_over(false);
        const names = parse_move_names(event.dataTransfer);
        if (names.length) on_drop_move(names, url);
      }}
      onContextMenu={event => {
        event.preventDefault();
        if (!press.current) on_menu(entry, event.clientX, event.clientY);
      }}
      onPointerDown={start_press}
      onPointerUp={cancel_press}
      onPointerLeave={cancel_press}
      onPointerCancel={cancel_press}
      className={cx(
        grid(selecting),
        'group relative min-h-[60px] py-2.5 px-5 border-b border-border last:border-b-0 transition-[background-color,box-shadow,opacity] duration-[120ms] [-webkit-touch-callout:none]',
        can_move && 'cursor-grab active:cursor-grabbing',
        is_dragging && 'opacity-65 border-dashed',
        drop_over ? 'bg-accent-dim ring-2 ring-inset ring-accent shadow-[0_0_20px_-6px_var(--color-accent)]' : is_selected ? 'bg-accent-dim' : 'hover:bg-text/[0.03]',
      )}
    >
      <button
        onClick={event => on_toggle(entry.name, event.shiftKey)}
        className={cx(
          'relative z-[1] flex items-center justify-center w-6 h-6 cursor-pointer transition-opacity duration-[120ms]',
          is_selected || selecting ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
          is_selected ? 'text-accent-ink' : 'text-muted hover:text-text',
          !selecting && 'max-sm:hidden',
        )}
        aria-label={is_selected ? `deselect ${entry.name}` : `select ${entry.name}`}
      >
        <CheckboxIcon className="w-[18px] h-[18px] shrink-0" checked={is_selected} />
      </button>

      <a
        href={url}
        onClick={activate}
        className="flex items-center gap-3.5 min-w-0 after:absolute after:inset-0 after:content-[''] outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent"
      >
        <span className={cx('w-9 h-9 rounded-full flex items-center justify-center shrink-0', AVATAR_STYLE[kind])}>
          <FileTypeIcon type={kind} className="w-[18px] h-[18px] shrink-0" />
        </span>
        <span className="min-w-0 flex flex-col">
          <span className={cx('text-[15px] leading-snug truncate', dir ? 'font-display font-semibold tracking-tight text-text' : 'font-medium text-text')} title={entry.name}>
            {name}
          </span>
          {folder && <span className="font-mono text-xs text-muted truncate">{folder}/</span>}
          <span className="sm:hidden font-mono text-xs text-muted truncate">{format_date(entry.mtime)}</span>
        </span>
      </a>

      <span className="max-sm:hidden text-[13px] text-muted font-mono tabular-nums truncate" title={format_date_full(entry.mtime)}>
        {format_date(entry.mtime)}
      </span>
      <span className="text-[13px] text-text font-mono tabular-nums justify-self-end sm:justify-self-start whitespace-nowrap">{format_size(entry)}</span>

      <div className={cx('relative z-[1] flex items-center justify-end gap-1', selecting && 'max-sm:hidden')}>
        {drop_over ? (
          <span className="inline-flex items-center h-7 px-3 rounded-full bg-accent text-on-accent text-xs font-mono font-semibold whitespace-nowrap shadow-[0_0_14px_-2px_var(--color-accent)]">
            drop to move
          </span>
        ) : is_dragging ? (
          <span className="inline-flex items-center h-7 px-3 rounded-full border border-accent/50 bg-accent-dim text-accent-ink text-xs font-mono font-medium whitespace-nowrap">moving…</span>
        ) : (
          <>
            <span className="hidden sm:flex [@media(hover:none)]:hidden items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-[120ms]">
              <button
                draggable={false}
                onClick={() => on_copy_link(entry)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-full border border-transparent text-muted hover:text-text hover:border-border-strong hover:bg-text/[0.05] cursor-pointer"
                aria-label="copy link"
                title="copy link"
              >
                <LinkIcon className="w-4 h-4 shrink-0" />
              </button>
              {(!dir || can_archive) && (
                <a
                  draggable={false}
                  href={dir ? `${url}?zip` : url}
                  download={dir ? `${name}.zip` : name}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-full border border-transparent text-muted hover:text-text hover:border-border-strong hover:bg-text/[0.05]"
                  aria-label={dir ? 'download as zip' : 'download'}
                  title={dir ? 'download as zip' : 'download'}
                >
                  <DownloadIcon className="w-4 h-4 shrink-0" />
                </a>
              )}
            </span>
            <button
              draggable={false}
              onClick={event => on_menu(entry, ...anchor_of(event, 4))}
              className="tap w-9 h-9 max-sm:w-10 max-sm:h-10 inline-flex items-center justify-center rounded-full text-muted hover:text-text hover:bg-text/[0.06] cursor-pointer"
              aria-label={`actions for ${entry.name}`}
            >
              <MoreIcon className="w-[18px] h-[18px] shrink-0" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export { FileRow };
