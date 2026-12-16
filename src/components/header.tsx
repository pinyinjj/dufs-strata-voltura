import { anchor_of, base_name, btn, cx, dir_url, home_url, is_root, route_url } from '../common';
import { config } from '../config';
import { LoginIcon, MoonIcon, SearchIcon, SunIcon, UserIcon } from './icons';
import { Logo } from './logo';
import type { HeaderPropsType } from '../types';

const Header = ({ data, route, theme, search_ref, on_navigate, on_toggle_theme, on_account, on_sign_in }: HeaderPropsType) => {
  const here = dir_url(data.href);
  const dark = theme === 'dark';

  return (
    <header className="sticky top-0 z-20 h-[68px] bg-bg/90 backdrop-blur-xl border-b border-border">
      <div className="wrap h-full flex items-center gap-3.5">
        <a
          href={home_url()}
          onClick={event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey) return;
            event.preventDefault();
            on_navigate(home_url());
          }}
          className="tap shrink-0 inline-flex items-center gap-2.5 rounded-full py-1 pr-3 pl-1 -ml-1 hover:bg-surface transition-colors focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_var(--color-bg),0_0_0_4px_var(--color-accent)]"
          aria-label="home"
        >
          <Logo className="w-8 h-8" />
          <span className="max-sm:hidden font-display text-base font-semibold tracking-tight text-text flex items-center gap-1.5">
            {config.title}
            <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" aria-hidden="true" />
          </span>
        </a>

        <div className="flex-1 flex justify-center min-w-0">
          {data.allow_search && (
            <form
              role="search"
              className="v-search relative flex items-center w-full max-w-[420px] h-11 pl-4 pr-2.5 gap-2.5"
              onSubmit={event => {
                event.preventDefault();
                const q = search_ref.current?.value.trim() ?? '';
                search_ref.current?.blur();
                on_navigate(route_url(here, { q }));
              }}
            >
              <SearchIcon className="v-search-icon w-4 h-4 text-muted shrink-0 pointer-events-none transition-colors duration-[180ms]" />
              <input
                ref={search_ref}
                key={route.q}
                type="search"
                enterKeyHint="search"
                defaultValue={route.q}
                placeholder={is_root(data.href) ? 'Search files & folders...' : `Search in ${base_name(data.href)}...`}
                onKeyDown={event => {
                  if (event.key !== 'Escape') return;
                  event.currentTarget.value = '';
                  event.currentTarget.blur();
                }}
                className="peer flex-1 min-w-0 h-full bg-transparent text-sm text-text outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
              />
              <kbd className="shrink-0 min-w-6 h-6 px-1.5 inline-flex items-center justify-center rounded-[6px] bg-surface border border-border-strong font-mono text-xs font-medium text-muted max-sm:hidden peer-focus:hidden pointer-events-none">
                /
              </kbd>
            </form>
          )}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <label className="tap inline-flex items-center gap-2 px-3 h-9 rounded-full border border-border bg-surface cursor-pointer select-none" title={`switch to ${dark ? 'light' : 'dark'} theme`}>
            {dark ? <MoonIcon className="w-4 h-4 text-accent-ink shrink-0" /> : <SunIcon className="w-4 h-4 text-muted shrink-0" />}
            <span className="v-toggle" data-checked={dark}>
              <input type="checkbox" role="switch" checked={dark} onChange={on_toggle_theme} aria-label={`switch to ${dark ? 'light' : 'dark'} theme`} className="sr-only" />
              <span className="v-toggle-thumb" />
            </span>
          </label>

          {data.auth ? (
            data.user ? (
              <button
                onClick={event => on_account(...anchor_of(event))}
                className={cx(btn.outline, 'max-sm:w-10 max-sm:h-10 sm:px-3.5 text-text border-border-strong')}
                aria-label={`account: ${data.user}`}
              >
                <UserIcon className="w-4 h-4 text-accent-ink shrink-0" />
                <span className="max-sm:hidden font-mono">{data.user}</span>
              </button>
            ) : (
              <button onClick={on_sign_in} className={cx(btn.outline, btn.icon, 'sm:w-auto sm:px-4')} aria-label="sign in">
                <LoginIcon className="w-4 h-4 shrink-0" />
                <span className="max-sm:hidden">sign in</span>
              </button>
            )
          ) : (
            <span
              className="max-sm:hidden inline-flex items-center gap-2 h-9 px-3.5 rounded-full border border-border bg-surface text-xs font-mono uppercase tracking-[0.08em] text-muted"
              title="lan open read-write"
            >
              <span className="w-2 h-2 rounded-full bg-green shadow-[0_0_6px_var(--color-green)] shrink-0" aria-hidden="true" />
              lan · rw
            </span>
          )}
        </div>
      </div>
    </header>
  );
};

export { Header };
