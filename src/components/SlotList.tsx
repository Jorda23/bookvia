import Box from '@mui/material/Box';
import type { Appointment, Service } from '@/lib/supabase';
import { formatMoney, formatTimeOnly } from '@/lib/schedule';

interface Props {
  slots: Date[];
  selected: Date | null;
  onSelect: (d: Date) => void;
  loading?: boolean;
}

export default function SlotList({ slots, selected, onSelect, loading }: Props) {
  if (loading) {
    return <Box component="p" className="text-sm text-ink-500">Cargando horarios…</Box>;
  }
  if (slots.length === 0) {
    return (
      <Box component="p" className="rounded-2xl bg-ink-100 px-5 py-4 text-sm leading-relaxed text-ink-700">
        No quedan horarios disponibles para este día. Te invitamos a elegir otra fecha.
      </Box>
    );
  }

  return (
    <Box component="div" className="flex flex-wrap gap-2">
      {slots.map((s) => {
        const isSelected = selected !== null && s.getTime() === selected.getTime();
        return (
          <Box component="button"
            key={s.toISOString()}
            type="button"
            onClick={() => onSelect(s)}
            className={`rounded-full border px-5 py-2.5 text-sm font-semibold tracking-wide transition-all duration-150 ${
              isSelected
                ? 'border-ink-900 bg-ink-900 text-ink-50 shadow-soft'
                : 'border-ink-200 bg-white text-ink-800 hover:-translate-y-0.5 hover:border-ink-400 hover:shadow-soft'
            }`}
          >
            {formatTimeOnly(s.toISOString())}
          </Box>
        );
      })}
    </Box>
  );
}

export function DepositSummary({ service }: { service: Service }) {
  const deposit = (service.price * service.deposit_percent) / 100;
  const remaining = service.price - deposit;
  return (
    <Box component="div" className="card overflow-hidden">
      <Box component="div" className="bg-ink-950 px-5 py-4">
        <Box component="h4" className="font-display text-lg font-semibold text-ink-50">
          Resumen de tu reserva
        </Box>
      </Box>
      <Box component="dl" className="space-y-2.5 px-5 py-5 text-sm">
        <Box component="div" className="flex justify-between">
          <Box component="dt" className="text-ink-500">Servicio</Box>
          <Box component="dd" className="font-semibold text-ink-900">{service.name}</Box>
        </Box>
        <Box component="div" className="flex justify-between">
          <Box component="dt" className="text-ink-500">Duración</Box>
          <Box component="dd" className="font-medium text-ink-900">{service.duration_minutes} min</Box>
        </Box>
        <Box component="div" className="flex justify-between">
          <Box component="dt" className="text-ink-500">Precio total</Box>
          <Box component="dd" className="font-medium text-ink-900">{formatMoney(service.price)}</Box>
        </Box>
        <Box component="div" className="flex justify-between border-t border-ink-100 pt-3">
          <Box component="dt" className="font-semibold text-ink-900">
            Anticipo ahora ({service.deposit_percent}%)
          </Box>
          <Box component="dd" className="font-display text-lg font-semibold text-accent-700">
            {formatMoney(deposit)}
          </Box>
        </Box>
        <Box component="div" className="flex justify-between">
          <Box component="dt" className="text-ink-500">Restante en la cita</Box>
          <Box component="dd" className="text-ink-700">{formatMoney(remaining)}</Box>
        </Box>
      </Box>
    </Box>
  );
}

export function statusLabel(a: Appointment): string {
  switch (a.status) {
    case 'pending':
      return a.deposit_paid ? 'Pendiente de confirmar' : 'Pendiente de anticipo';
    case 'confirmed':
      return 'Confirmada';
    case 'cancelled':
      return 'Cancelada';
    case 'completed':
      return 'Completada';
  }
}
