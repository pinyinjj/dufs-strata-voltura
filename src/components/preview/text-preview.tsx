import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useEffect, useState } from 'react';
import { safe } from 'safe-wrapper';
import { btn, cx, highlight, indent, is_markdown } from '../../common';
import { fetch_text, write_file } from '../../services';
import { EditIcon, SaveIcon } from '../icons';
import type { TextModeType, TextPreviewPropsType, TextStateType } from '../../types';

const BARS = [0, 120, 240, 360, 480];

const TextPreview = ({ entry, url, is_admin, on_saved, on_dirty, guard, on_error }: TextPreviewPropsType) => {
  const [state, set_state] = useState<TextStateType>({ text: null, error: null });
  const [mode, set_mode] = useState<TextModeType>('view');
  const [draft, set_draft] = useState('');
  const [saving, set_saving] = useState(false);
  const markdown = is_markdown(entry.name);
  const dirty = mode === 'edit' && draft !== state.text;

  useEffect(() => {
    const controller = new AbortController();
    void safe(fetch_text)(url, controller.signal).then(([error, text]) => {
      if (controller.signal.aborted) return;
      set_state(error ? { text: null, error: error.message } : { text, error: null });
    });
    return () => controller.abort();
  }, [url]);

  useEffect(() => {
    on_dirty(dirty);
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', warn);
    return () => {
      removeEventListener('beforeunload', warn);
      on_dirty(false);
    };
  }, [dirty, on_dirty]);

  const save = async () => {
    set_saving(true);
    const [error] = await safe(write_file)(url, draft);
    if (error) on_error(`save failed: ${error.message}`);
    else {
      set_state({ text: draft, error: null });
      set_mode('view');
      on_saved();
    }
    set_saving(false);
  };

  if (state.error) return <p className="text-red text-sm text-center mt-10">failed to load: {state.error}</p>;
  if (state.text === null) {
    return (
      <div className="h-64 rounded-[22px] border border-border bg-surface flex items-center justify-center">
        <div className="inline-flex items-center gap-3 px-4 py-3 rounded-[18px] bg-bg border border-border">
          <span className="h-7 px-2 rounded-[10px] bg-surface shadow-[inset_0_0_0_1px_var(--color-border)] inline-flex items-center gap-[3px]" aria-hidden="true">
            {BARS.map(delay => (
              <span key={delay} className="v-loader-bar" style={{ animationDelay: `${delay}ms` }} />
            ))}
          </span>
          <span className="font-mono text-xs text-muted">loading signal</span>
        </div>
      </div>
    );
  }

  const modes: TextModeType[] = markdown ? ['view', 'source'] : ['view'];
  const tabs = (
    <div className="flex items-center justify-between gap-2 mb-3">
      <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-bg border border-border">
        {modes.map(option => {
          const active = mode === option;
          return (
            <button
              key={option}
              onClick={() => set_mode(option)}
              className={cx(
                'tap relative h-7 px-3.5 rounded-full text-[11px] font-mono uppercase tracking-[0.06em] cursor-pointer transition-[color,background-color,box-shadow] duration-[120ms]',
                active ? 'bg-surface text-text shadow-[inset_0_0_0_1px_var(--color-border)]' : 'text-muted hover:text-text hover:bg-text/[0.04]',
              )}
            >
              {option === 'view' ? (markdown ? 'preview' : 'code') : option}
              {active && (
                <span className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-accent shadow-[0_0_8px_0_color-mix(in_srgb,var(--color-accent)_70%,transparent)]" />
              )}
            </button>
          );
        })}
        {mode === 'edit' && (
          <span className="relative h-7 px-3.5 rounded-full text-[11px] font-mono uppercase tracking-[0.06em] bg-surface text-text shadow-[inset_0_0_0_1px_var(--color-border)] flex items-center">
            editing
            <span className="absolute bottom-[2px] left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-accent shadow-[0_0_8px_0_color-mix(in_srgb,var(--color-accent)_70%,transparent)]" />
          </span>
        )}
      </div>
      {is_admin &&
        (mode === 'edit' ? (
          <div className="flex gap-1.5">
            <button onClick={() => guard(() => set_mode('view'))} className={cx(btn.outline, btn.text)}>
              cancel
            </button>
            <button onClick={() => void save()} disabled={saving || draft === state.text} className={cx(btn.primary, btn.text)}>
              <SaveIcon className="w-3.5 h-3.5" /> {saving ? 'saving…' : 'save'}
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              set_draft(state.text ?? '');
              set_mode('edit');
            }}
            className={cx(btn.outline, btn.text)}
          >
            <EditIcon className="w-3.5 h-3.5" /> edit
          </button>
        ))}
    </div>
  );

  if (mode === 'edit') {
    return (
      <>
        {tabs}
        <textarea
          value={draft}
          autoFocus
          onChange={event => set_draft(event.target.value)}
          onKeyDown={event => {
            if ((event.metaKey || event.ctrlKey) && event.key === 's') {
              event.preventDefault();
              void save();
            } else if (event.key === 'Tab' && !event.metaKey && !event.ctrlKey && !event.altKey) {
              event.preventDefault();
              indent(event.currentTarget, event.shiftKey);
            }
          }}
          spellCheck={false}
          className="w-full h-[calc(100dvh-16rem)] min-h-64 p-5 rounded-[22px] bg-surface border border-border font-mono text-[12.5px] leading-relaxed resize-y outline-none focus:border-accent"
        />
      </>
    );
  }

  if (markdown && mode === 'view') {
    const html = DOMPurify.sanitize(marked.parse(state.text, { async: false }));
    return (
      <>
        {tabs}
        <article className="md-body rounded-[22px] border border-border bg-surface p-8 max-sm:p-5" dangerouslySetInnerHTML={{ __html: html }} />
      </>
    );
  }

  return (
    <>
      {tabs}
      <pre className="rounded-[22px] border border-border bg-surface overflow-auto text-[12.5px] leading-relaxed p-5 max-sm:p-4">
        <code className="hljs font-mono !bg-transparent !p-0" dangerouslySetInnerHTML={{ __html: highlight(markdown ? 'x.md' : entry.name, state.text) }} />
      </pre>
    </>
  );
};

export { TextPreview };
