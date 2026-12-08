import Box from '@mui/material/Box';
import { MdCalendarMonth, MdAccessTime, MdEuro } from 'react-icons/md';
import type { Service } from '@/lib/supabase';
import { formatMoney } from '@/lib/schedule';

interface Props {
  services: Service[];
  selected: Service | null;
  onSelect: (s: Service) => void;
}

export default function ServiceList({ services, selected, onSelect }: Props) {
  if (services.length === 0) {
    return (
      <Box component="p" className="text-sm text-ink-600">
        No hay servicios disponibles en este momento.
      </Box>
    );
  }

  return (
    <Box component="div" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s) => {
        const isSelected = selected?.id === s.id;
        const deposit = (s.price * s.deposit_percent) / 100;
        return (
          <Box component="button"
            key={s.id}
            type="button"
            onClick={() => onSelect(s)}
            className={`card group flex flex-col p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lift ${
              isSelected ? 'border-accent-500 ring-2 ring-accent-500/25' : ''
            }`}
          >
            <Box component="span" className="eyebrow">Servicio</Box>
            <Box component="h3" className="mt-2 font-display text-2xl font-semibold leading-tight text-ink-950">
              {s.name}
            </Box>
            {s.description && (
              <Box component="p" className="mt-2 flex-1 text-sm leading-relaxed text-ink-600">
                {s.description}
              </Box>
            )}
            <Box component="div" className="mt-5 flex items-end justify-between border-t border-ink-100 pt-4">
              <Box component="div" className="flex items-center gap-3 text-xs font-medium text-ink-600">
                <Box component="span" className="inline-flex items-center gap-1">
                  <MdAccessTime className="h-3.5 w-3.5 text-gold-600" />
                  {s.duration_minutes} min
                </Box>
                <Box component="span" className="inline-flex items-center gap-1">
                  <MdCalendarMonth className="h-3.5 w-3.5 text-gold-600" />
                  Anticipo {formatMoney(deposit)}
                </Box>
              </Box>
              <Box component="span" className="inline-flex items-center gap-1 font-display text-xl font-semibold text-ink-950">
                <MdEuro className="h-4 w-4 text-gold-600" />
                {formatMoney(s.price)}
              </Box>
            </Box>
            <Box component="span"
              className={`mt-4 inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition ${
                isSelected
                  ? 'bg-accent-600 text-white'
                  : 'bg-ink-100 text-ink-700 group-hover:bg-ink-900 group-hover:text-ink-50'
              }`}
            >
              {isSelected ? 'Seleccionado' : 'Seleccionar'}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
