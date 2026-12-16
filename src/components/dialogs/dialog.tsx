import { useEffect, useId, useRef } from 'react';
import type { DialogPropsType } from '../../types';

const outside = (client_x: number, client_y: number, dialog: HTMLDialogElement) => {
  const rect = dialog.getBoundingClientRect();
  return client_x < rect.left || client_x > rect.right || client_y < rect.top || client_y > rect.bottom;
};

const Dialog = ({ title, icon, children, footer, on_close }: DialogPropsType) => {
  const ref = useRef<HTMLDialogElement>(null);
  const title_id = useId();
  const pressed_outside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={title_id}
      {...({ closedby: 'any' } as Record<string, string>)}
      onCancel={event => {
        event.preventDefault();
        on_close();
      }}
      onPointerDown={event => {
        const dialog = ref.current;
        pressed_outside.current = !!dialog && outside(event.clientX, event.clientY, dialog);
      }}
      onPointerUp={event => {
        const dialog = ref.current;
        if (pressed_outside.current && dialog && outside(event.clientX, event.clientY, dialog)) on_close();
        pressed_outside.current = false;
      }}
      className="m-auto w-full max-sm:mb-0 sm:max-w-md bg-surface text-text border border-border-strong sm:rounded-[22px] rounded-t-[22px] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_24px_60px_-14px_rgba(0,0,0,0.75)] animate-[rise_200ms_cubic-bezier(0.2,0.7,0.2,1)]"
    >
      <div className="flex items-center gap-2.5 mb-4">
        {icon}
        <h2 id={title_id} className="font-display font-semibold text-lg tracking-tight">
          {title}
        </h2>
      </div>
      {children}
      <div className="flex justify-end gap-2 mt-5">{footer}</div>
    </dialog>
  );
};

export { Dialog };
