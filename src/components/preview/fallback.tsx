import { absolute_url, base_name, btn, cx, file_type, format_meta } from '../../common';
import { DownloadIcon, ExternalIcon, FileTypeIcon, LinkIcon } from '../icons';
import type { FallbackPropsType } from '../../types';

const Fallback = ({ entry, url, reason, on_copy_link, vlc }: FallbackPropsType) => (
  <div className="w-full max-w-md m-auto text-center rounded-[22px] border border-border bg-surface p-8">
    <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-bg border border-border flex items-center justify-center">
      <FileTypeIcon type={file_type(entry)} className="w-7 h-7 text-accent-ink" />
    </div>
    <div className="font-display text-base font-semibold break-all">{base_name(entry.name)}</div>
    <div className="text-[13px] text-muted font-mono mt-1">{format_meta(entry)}</div>
    <p className="text-muted text-sm mt-4">{reason}</p>
    <div className="flex flex-wrap justify-center gap-2.5 mt-6">
      <a href={url} download={base_name(entry.name)} className={cx(btn.primary, btn.text, 'h-10')}>
        <DownloadIcon className="w-4 h-4 shrink-0" /> download
      </a>
      <button onClick={on_copy_link} className={cx(btn.outline, btn.text, 'h-10')}>
        <LinkIcon className="w-4 h-4 shrink-0" /> copy link
      </button>
      {vlc && (
        <a href={`vlc://${absolute_url(url)}`} className={cx(btn.outline, btn.text, 'h-10')}>
          <ExternalIcon className="w-4 h-4 shrink-0" /> open in vlc
        </a>
      )}
    </div>
  </div>
);

export { Fallback };
