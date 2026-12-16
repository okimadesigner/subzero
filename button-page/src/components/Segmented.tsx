import { useRef } from 'react';
import type { KeyboardEvent } from 'react';

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  getLabel?: (value: T) => string;
  getAriaLabel?: (value: T) => string;
  grid?: boolean;
}

export default function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  getLabel,
  getAriaLabel,
  grid = options.length > 4,
}: SegmentedProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(0, options.indexOf(value));

  const onKeyDown = (event: KeyboardEvent) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const last = options.length - 1;
    const next =
      event.key === 'Home' ? 0
        : event.key === 'End' ? last
          : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? (index === 0 ? last : index - 1)
            : index === last ? 0 : index + 1;
    onChange(options[next]);
    refs.current[next]?.focus();
  };

  return (
    <div
      className={`bp-seg${grid ? ' bp-seg--grid' : ''}`}
      role="radiogroup"
      aria-label={label}
      style={{ '--n': options.length, '--i': index } as React.CSSProperties}
      onKeyDown={onKeyDown}
    >
      {!grid && <span className="bp-seg__thumb" aria-hidden="true" />}
      {options.map((option, i) => (
        <button
          key={option}
          ref={(node) => { refs.current[i] = node; }}
          type="button"
          role="radio"
          aria-checked={option === value}
          aria-label={getAriaLabel?.(option)}
          tabIndex={option === value ? 0 : -1}
          onClick={() => onChange(option)}
        >
          {getLabel ? getLabel(option) : option}
        </button>
      ))}
    </div>
  );
}
