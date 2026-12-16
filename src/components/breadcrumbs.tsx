import { useRef, useState } from 'react';
import { can_drop_into, crumbs, cx, dir_url, has_move_data, home_url, is_root, parse_move_names, route_url } from '../common';
import { ChevronRightIcon, HomeIcon, XIcon } from './icons';
import type { BreadcrumbsPropsType, CrumbPropsType } from '../types';

const Crumb = ({ url, current, label, can_drop, children, on_navigate, on_drop_move }: CrumbPropsType) => {
  const [over, set_over] = useState(false);
  const depth = useRef(0);

  return (
    <a
      href={url}
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        if (!current) on_navigate(url);
      }}
      onDragEnter={event => {
        if (!can_drop || !has_move_data(event.dataTransfer)) return;
        event.preventDefault();
        depth.current += 1;
        set_over(true);
      }}
      onDragOver={event => {
        if (!can_drop || !has_move_data(event.dataTransfer)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      }}
      onDragLeave={event => {
        if (!can_drop || !has_move_data(event.dataTransfer)) return;
        depth.current -= 1;
        if (depth.current <= 0) {
          depth.current = 0;
          set_over(false);
        }
      }}
      onDrop={event => {
        if (!can_drop || !has_move_data(event.dataTransfer)) return;
        event.preventDefault();
        depth.current = 0;
        set_over(false);
        const names = parse_move_names(event.dataTransfer);
        if (names.length) on_drop_move?.(names, url);
      }}
      className={cx(
        'relative flex items-center h-8 max-sm:h-9 px-3 rounded-full text-[13px] font-mono leading-none transition-[color,background-color,box-shadow] duration-[120ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] min-w-0 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-bg),0_0_0_4px_var(--color-accent)]',
        over
          ? 'bg-accent text-on-accent font-semibold shadow-[0_0_16px_-2px_var(--color-accent)]'
          : current
            ? 'bg-surface text-text font-medium shadow-[inset_0_0_0_1px_var(--color-border)]'
            : 'text-muted hover:text-text hover:bg-text/[0.04]',
      )}
    >
      {children}
      {current && !over && (
        <span className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-accent shadow-[0_0_8px_0_color-mix(in_srgb,var(--color-accent)_70%,transparent)]" />
      )}
    </a>
  );
};

const Breadcrumbs = ({ href, query, can_move = false, dragging_entries = [], on_navigate, on_drop_move }: BreadcrumbsPropsType) => {
  const trail = crumbs(href);
  const here = dir_url(href);
  const droppable = (url: string) => can_move && (dragging_entries.length === 0 || can_drop_into(dragging_entries, href, url));

  return (
    <nav aria-label="breadcrumb" className="flex-1 min-w-0 max-sm:basis-full">
      <ol
        ref={element => {
          if (element) element.scrollLeft = element.scrollWidth;
        }}
        className="inline-flex max-w-full items-center gap-0.5 p-1 rounded-full bg-surface/80 border border-border overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <li className="shrink-0">
          <Crumb url={home_url()} current={is_root(href) && !query} can_drop={!is_root(href) && droppable(home_url())} on_navigate={on_navigate} on_drop_move={on_drop_move} label="home">
            <HomeIcon className="w-4 h-4 shrink-0" />
          </Crumb>
        </li>
        {trail.map((crumb, index) => {
          const is_current = index === trail.length - 1 && !query;
          return (
            <li key={crumb.url} className="flex items-center shrink-0 min-w-0">
              <ChevronRightIcon className="w-3.5 h-3.5 text-dim shrink-0 mx-0.5" />
              <Crumb url={crumb.url} current={is_current} can_drop={!is_current && droppable(crumb.url)} on_navigate={on_navigate} on_drop_move={on_drop_move}>
                <span className="truncate max-w-[40vw] sm:max-w-[260px]">{crumb.name}</span>
              </Crumb>
            </li>
          );
        })}
        {query && (
          <li className="flex items-center shrink-0">
            <ChevronRightIcon className="w-3.5 h-3.5 text-dim shrink-0 mx-0.5" />
            <span className="flex items-center gap-1.5 pl-3 pr-1.5 h-8 rounded-full bg-accent text-on-accent text-[13px] font-mono font-medium">
              “{query}”
              <button
                onClick={() => on_navigate(route_url(here, {}))}
                className="w-6 h-6 inline-flex items-center justify-center rounded-full hover:bg-black/15 cursor-pointer"
                aria-label="clear search"
              >
                <XIcon className="w-3.5 h-3.5" />
              </button>
            </span>
          </li>
        )}
      </ol>
    </nav>
  );
};

export { Breadcrumbs };
