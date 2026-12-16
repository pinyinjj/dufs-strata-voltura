import { cx } from '../../common';

const grid = (selecting: boolean) =>
  cx('grid items-center gap-x-3.5 sm:grid-cols-[24px_minmax(0,1fr)_144px_100px_124px]', selecting ? 'grid-cols-[24px_minmax(0,1fr)_auto]' : 'grid-cols-[minmax(0,1fr)_auto_40px]');

export { grid };
