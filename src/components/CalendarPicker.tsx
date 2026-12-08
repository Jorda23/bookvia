import Box from '@mui/material/Box';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import {
  DAY_NAMES,
  MONTH_NAMES,
  isSameDay,
  monthGrid,
} from '@/lib/schedule';

interface Props {
  view: Date;
  onNavigate: (d: Date) => void;
  selected: Date | null;
  onSelect: (d: Date) => void;
  availableDays: Set<string>;
  loading?: boolean;
}

const key = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function CalendarPicker({
  view,
  onNavigate,
  selected,
  onSelect,
  availableDays,
  loading,
}: Props) {
  const today = new Date();
  const days = monthGrid(view);
  const isCurrentMonth = (d: Date) => d.getMonth() === view.getMonth();

  const prev = () => onNavigate(new Date(view.getFullYear(), view.getMonth() - 1, 1));
  const next = () => onNavigate(new Date(view.getFullYear(), view.getMonth() + 1, 1));
  const atCurrentMonth =
    view.getFullYear() === today.getFullYear() && view.getMonth() === today.getMonth();

  return (
    <Box component="div">
      <Box component="div" className="mb-4 flex items-center justify-between">
        <Box component="h3" className="font-display text-xl font-semibold capitalize text-ink-950">
          {MONTH_NAMES[view.getMonth()]} <Box component="span" className="text-ink-400">{view.getFullYear()}</Box>
        </Box>
        <Box component="div" className="flex gap-1">
          <Box component="button"
            type="button"
            onClick={prev}
            disabled={atCurrentMonth}
            aria-label="Mes anterior"
            className="rounded-full p-2 text-ink-600 transition hover:bg-ink-100 hover:text-ink-900 disabled:opacity-30"
          >
            <MdChevronLeft className="h-4 w-4" />
          </Box>
          <Box component="button"
            type="button"
            onClick={next}
            aria-label="Mes siguiente"
            className="rounded-full p-2 text-ink-600 transition hover:bg-ink-100 hover:text-ink-900"
          >
            <MdChevronRight className="h-4 w-4" />
          </Box>
        </Box>
      </Box>

      <Box component="div" className="divider mb-2" />

      <Box component="div" className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-widest2 text-ink-400">
        {DAY_NAMES.map((d) => (
          <Box component="span" key={d} className="py-1.5">
            {d.slice(0, 2)}
          </Box>
        ))}
      </Box>

      <Box component="div" className="grid grid-cols-7 gap-1">
        {days.map((d) => {
          const disabled = !isCurrentMonth(d) || !availableDays.has(key(d));
          const isSelected = selected !== null && isSameDay(d, selected);
          const isToday = isSameDay(d, today);
          return (
            <Box component="button"
              key={d.toISOString()}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(d)}
              className={`relative h-10 rounded-xl text-sm transition-all duration-150 ${
                isSelected
                  ? 'bg-ink-900 font-semibold text-ink-50 shadow-soft'
                  : disabled
                    ? 'cursor-not-allowed text-ink-200'
                    : 'font-medium text-ink-800 hover:bg-accent-50 hover:shadow-sm'
              } ${isToday && !isSelected ? 'ring-1 ring-gold-400' : ''}`}
            >
              {d.getDate()}
              {!disabled && !isSelected && (
                <Box component="span" className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent-400" />
              )}
            </Box>
          );
        })}
      </Box>

      {loading ? (
        <Box component="p" className="mt-4 text-xs text-ink-500">Buscando disponibilidad…</Box>
      ) : (
        <Box component="p" className="mt-4 flex items-center gap-1.5 text-xs text-ink-500">
          <Box component="span" className="h-1.5 w-1.5 rounded-full bg-accent-400" />
          Días con horarios disponibles
        </Box>
      )}
    </Box>
  );
}
