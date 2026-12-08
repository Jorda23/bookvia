import Box from '@mui/material/Box';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  MdAutorenew,
  MdCancel,
  MdCheckCircleOutline,
  MdChevronLeft,
  MdChevronRight,
  MdErrorOutline,
  MdEventAvailable,
  MdNotificationsActive,
  MdPaid,
} from 'react-icons/md';
import type { Appointment, AppointmentStatus, Service } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';
import { formatDateTime, formatMoney, MONTH_NAMES } from '@/lib/schedule';

type Filter = 'upcoming' | 'pending' | 'past';

const statusStyles: Record<AppointmentStatus, string> = {
  pending: 'bg-gold-100 text-gold-600',
  confirmed: 'bg-accent-100 text-accent-800',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-ink-100 text-ink-700',
};

export default function AdminPanel() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [view, setView] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const from = new Date(view.getFullYear(), view.getMonth(), 1).toISOString();
    const to = new Date(view.getFullYear(), view.getMonth() + 1, 1).toISOString();
    const [apptRes, svcRes] = await Promise.all([
      supabase
        .from('appointments')
        .select('*, service:service_id(*)')
        .gte('starts_at', from)
        .lt('starts_at', to)
        .order('starts_at'),
      supabase.from('services').select('*').order('name'),
    ]);
    if (apptRes.data) setAppointments(apptRes.data as Appointment[]);
    if (svcRes.data) setServices(svcRes.data);
    if (apptRes.error) console.error('appointments load failed', apptRes.error);
    setLoading(false);
  }, [view]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const now = new Date();
    switch (filter) {
      case 'upcoming':
        return appointments.filter((a) => new Date(a.starts_at) >= now && a.status !== 'cancelled');
      case 'pending':
        return appointments.filter((a) => a.status === 'pending');
      case 'past':
        return appointments.filter((a) => new Date(a.starts_at) < now || a.status === 'completed' || a.status === 'cancelled');
    }
  }, [appointments, filter]);

  const act = async (id: string, fn: () => PromiseLike<{ error: { message: string } | null }>) => {
    setActionError(null);
    setBusyId(id);
    const { error } = await fn();
    setBusyId(null);
    if (error) {
      console.error('appointment action failed', error);
      setActionError('No se pudo actualizar la cita. Intenta de nuevo.');
    } else {
      load();
    }
  };

  const setStatus = (a: Appointment, status: AppointmentStatus) =>
    act(a.id, () =>
      supabase
        .from('appointments')
        .update({ status })
        .eq('id', a.id)
    );

  const markDepositPaid = (a: Appointment) =>
    act(a.id, () =>
      supabase
        .from('appointments')
        .update({ deposit_paid: true, status: 'confirmed' })
        .eq('id', a.id)
    );

  const markReminderSent = (a: Appointment) =>
    act(a.id, () =>
      supabase
        .from('appointments')
        .update({ reminder_sent_at: new Date().toISOString() })
        .eq('id', a.id)
    );

  const prev = () => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1));
  const next = () => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1));

  const monthRevenue = appointments
    .filter((a) => a.status !== 'cancelled')
    .reduce((sum, a) => sum + (a.deposit_paid ? Number(a.deposit_amount) : 0), 0);

  const serviceNames = new Map(services.map((s) => [s.id, s.name]));

  return (
    <Box component="div" className="space-y-5">
      <Box component="div" className="flex flex-wrap items-center justify-between gap-3">
        <Box component="div" className="flex items-center gap-1">
          <Box component="button" onClick={prev} aria-label="Mes anterior" className="rounded-full p-2 text-ink-600 transition hover:bg-ink-100 hover:text-ink-900">
            <MdChevronLeft className="h-4 w-4" />
          </Box>
          <Box component="h2" className="font-display text-2xl font-semibold capitalize text-ink-950">
            {MONTH_NAMES[view.getMonth()]} <Box component="span" className="text-ink-400">{view.getFullYear()}</Box>
          </Box>
          <Box component="button" onClick={next} aria-label="Mes siguiente" className="rounded-full p-2 text-ink-600 transition hover:bg-ink-100 hover:text-ink-900">
            <MdChevronRight className="h-4 w-4" />
          </Box>
        </Box>
        <Box component="div" className="flex items-center gap-2 rounded-full border border-gold-200 bg-gold-100/50 px-4 py-2 text-sm font-semibold text-ink-800">
          <MdPaid className="h-4 w-4 text-gold-600" />
          Anticipos cobrados: <Box component="span" className="font-display text-base font-semibold text-ink-950">{formatMoney(monthRevenue)}</Box>
        </Box>
      </Box>

      <Box component="div" className="flex flex-wrap gap-2">
        {(
          [
            ['upcoming', 'Próximas'],
            ['pending', 'Pendientes'],
            ['past', 'Historial'],
          ] as [Filter, string][]
        ).map(([value, label]) => (
          <Box component="button"
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              filter === value
                ? 'bg-ink-900 text-ink-50 shadow-soft'
                : 'bg-white text-ink-700 ring-1 ring-ink-200 hover:bg-ink-100'
            }`}
          >
            {label}
          </Box>
        ))}
      </Box>

      {actionError && (
        <Box component="p" className="flex items-center gap-2 rounded-2xl border border-red-100 bg-red-50 px-5 py-3.5 text-sm text-red-700">
          <MdErrorOutline className="h-4 w-4 shrink-0" />
          {actionError}
        </Box>
      )}

      {loading ? (
        <Box component="p" className="flex items-center gap-2 text-sm text-ink-500">
          <MdAutorenew className="h-4 w-4 animate-spin" /> Cargando citas…
        </Box>
      ) : filtered.length === 0 ? (
        <Box component="div" className="card flex flex-col items-center justify-center p-12 text-center">
          <MdEventAvailable className="h-12 w-12 text-ink-200" />
          <Box component="p" className="mt-4 text-sm text-ink-600">No hay citas en esta vista.</Box>
        </Box>
      ) : (
        <Box component="ul" className="space-y-3">
          {filtered.map((a) => (
            <Box component="li" key={a.id} className="card p-5 transition-all duration-200 hover:shadow-lift">
              <Box component="div" className="flex flex-wrap items-start justify-between gap-4">
                <Box component="div">
                  <Box component="div" className="flex flex-wrap items-center gap-2">
                    <Box component="h3" className="font-display text-lg font-semibold text-ink-950">
                      {a.customer_name}
                    </Box>
                    <Box component="span" className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[a.status]}`}>
                      {a.status === 'pending'
                        ? a.deposit_paid
                          ? 'Pendiente de confirmar'
                          : 'Falta anticipo'
                        : a.status === 'confirmed'
                          ? 'Confirmada'
                          : a.status === 'cancelled'
                            ? 'Cancelada'
                            : 'Completada'}
                    </Box>
                    {a.deposit_paid && (
                      <Box component="span" className="rounded-full bg-accent-50 px-2.5 py-0.5 text-xs font-semibold text-accent-800">
                        Anticipo pagado
                      </Box>
                    )}
                    {a.reminder_sent_at && (
                      <Box component="span" className="inline-flex items-center gap-1 rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-semibold text-ink-700">
                        <MdNotificationsActive className="h-3 w-3" /> Recordatorio enviado
                      </Box>
                    )}
                  </Box>
                  <Box component="p" className="mt-2 text-sm font-medium text-ink-800">
                    {serviceNames.get(a.service_id) ?? 'Servicio'} · {formatDateTime(a.starts_at)}
                  </Box>
                  <Box component="p" className="mt-1 text-sm text-ink-500">
                    {a.customer_email} · {a.customer_phone} · Anticipo {formatMoney(Number(a.deposit_amount))}
                  </Box>
                  {a.notes && <Box component="p" className="mt-1.5 text-sm italic text-ink-600">“{a.notes}”</Box>}
                </Box>

                <Box component="div" className="flex flex-wrap gap-2">
                  {a.status === 'pending' && !a.deposit_paid && (
                    <Box component="button"
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => markDepositPaid(a)}
                      className="btn-secondary text-brand-700"
                    >
                      {busyId === a.id ? <MdAutorenew className="h-4 w-4 animate-spin" /> : <MdPaid className="h-4 w-4" />}
                      Registrar anticipo
                    </Box>
                  )}
                  {a.status === 'pending' && (
                    <Box component="button"
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => setStatus(a, 'confirmed')}
                      className="btn-secondary"
                    >
                      {busyId === a.id ? <MdAutorenew className="h-4 w-4 animate-spin" /> : <MdCheckCircleOutline className="h-4 w-4" />}
                      Confirmar
                    </Box>
                  )}
                  {a.status === 'confirmed' && !a.reminder_sent_at && (
                    <Box component="button"
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => markReminderSent(a)}
                      className="btn-secondary"
                    >
                      {busyId === a.id ? <MdAutorenew className="h-4 w-4 animate-spin" /> : <MdNotificationsActive className="h-4 w-4" />}
                      Marcar recordatorio
                    </Box>
                  )}
                  {a.status === 'confirmed' && (
                    <Box component="button"
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => setStatus(a, 'completed')}
                      className="btn-secondary"
                    >
                      {busyId === a.id ? <MdAutorenew className="h-4 w-4 animate-spin" /> : <MdCheckCircleOutline className="h-4 w-4" />}
                      Completar
                    </Box>
                  )}
                  {(a.status === 'pending' || a.status === 'confirmed') && (
                    <Box component="button"
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => setStatus(a, 'cancelled')}
                      className="btn-secondary text-red-700 ring-red-200 hover:bg-red-50 hover:ring-red-300"
                    >
                      {busyId === a.id ? <MdAutorenew className="h-4 w-4 animate-spin" /> : <MdCancel className="h-4 w-4" />}
                      Cancelar
                    </Box>
                  )}
                </Box>
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
