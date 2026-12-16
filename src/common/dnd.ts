import { safe } from 'safe-wrapper';
import { base_name, is_dir } from './files';
import { dir_url, encode_path, entry_url } from './urls';
import type { PathEntryType } from '../types';

const MOVE_MIME = 'application/x-dufs-move';

const parent_of = (href: string, entry: PathEntryType) => {
  const slash = entry.name.lastIndexOf('/');
  if (slash < 0) return dir_url(href);
  const base = dir_url(href);
  return `${base}${encode_path(entry.name.slice(0, slash))}/`;
};

const can_drop_into = (moving: PathEntryType[], source_href: string, target_dir_url: string) => {
  if (!moving.length) return false;
  return moving.every(entry => {
    if (parent_of(source_href, entry) === target_dir_url) return false;
    if (is_dir(entry)) {
      const own_url = entry_url(source_href, entry);
      if (target_dir_url === own_url || target_dir_url.startsWith(own_url)) return false;
    }
    return true;
  });
};

const destination_url = (entry: PathEntryType, target_dir_url: string) => `${location.origin}${target_dir_url}${encodeURIComponent(base_name(entry.name))}${is_dir(entry) ? '/' : ''}`;

const has_move_data = (transfer: DataTransfer | null) => !!transfer?.types.includes(MOVE_MIME);

const parse_move_names = (transfer: DataTransfer | null): string[] => {
  if (!transfer) return [];
  const raw = transfer.getData(MOVE_MIME);
  if (!raw) return [];
  const [error, parsed] = safe(() => JSON.parse(raw) as unknown)();
  if (error || !Array.isArray(parsed)) return [];
  return parsed.filter((item): item is string => typeof item === 'string');
};

const create_drag_badge = (label: string) => {
  const badge = document.createElement('div');
  badge.textContent = label;
  badge.style.cssText =
    'position:fixed;top:-200px;left:-999px;padding:6px 14px;border-radius:999px;background:#d3f23f;color:#14181a;border:1px solid #b6d322;font-family:"JetBrains Mono",monospace;font-size:12px;font-weight:600;box-shadow:0 8px 24px -6px rgba(211,242,63,0.65);pointer-events:none;white-space:nowrap;z-index:9999;';
  document.body.appendChild(badge);
  return badge;
};

export { can_drop_into, create_drag_badge, destination_url, has_move_data, MOVE_MIME, parse_move_names };
