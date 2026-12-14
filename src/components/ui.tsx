import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Brush, FileText, Globe, LifeBuoy, MapPin, MessageSquareText, ShoppingBag, Smartphone, Sparkles, Trophy, X, BadgeCheck, CircleX, type LucideIcon } from 'lucide-react';
import { useTween } from '../hooks/motion';
import type { ServiceId, StageId } from '../data/crm';

export const STAGE_ICONS: Record<StageId, LucideIcon> = {
  lead: Sparkles,
  qualified: BadgeCheck,
  meeting: MapPin,
  proposal: FileText,
  negotiation: MessageSquareText,
  won: Trophy,
  lost: CircleX,
};

export const SERVICE_ICONS: Record<ServiceId, LucideIcon> = { site: Globe, shop: ShoppingBag, app: Smartphone, brand: Brush, care: LifeBuoy };

/** Sets the place of a block in the entrance order of its page. */
export const at = (index: number) => ({ '--i': index }) as CSSProperties;

export function Count({ value, format, delay = 0 }: { value: number; format: (value: number) => string; delay?: number }) {
  const shown = useTween(value, 900, delay);
  return (
    <>
      <span aria-hidden="true">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}

export function Avatar({ text, tone = 0, small = false }: { text: string; tone?: number; small?: boolean }) {
  return (
    <span className={small ? 'avatar small' : 'avatar'} data-tone={tone % 5} aria-hidden="true">
      {text}
    </span>
  );
}

export function Head({ title, note, children }: { title: string; note: ReactNode; children?: ReactNode }) {
  return (
    <header className="head rise" style={at(0)}>
      <div>
        <h1>{title}</h1>
        <p>{note}</p>
      </div>
      {children}
    </header>
  );
}

interface SegmentsProps<T extends string | number> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function Segments<T extends string | number>({ label, value, options, onChange }: SegmentsProps<T>) {
  return (
    <div className="segments" role="group" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** A native modal dialog: the browser keeps the focus inside and gives it back on close. */
export function Overlay({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} aria-label={title} onClose={() => open && onClose()} onClick={(event) => event.target === ref.current && onClose()}>
      {open && (
        <div className="dialog-body">
          <header>
            <h2>{title}</h2>
            <button type="button" className="icon-button" aria-label="Bağla" onClick={onClose}>
              <X aria-hidden="true" />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
