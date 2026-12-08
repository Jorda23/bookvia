import Box from '@mui/material/Box';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { MdAccessTime, MdAutorenew, MdAutoAwesome, MdCalendarMonth } from 'react-icons/md';
import type { Appointment, BusinessHour, Service } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';
import { computeSlots, formatTimeOnly } from '@/lib/schedule';
import ServiceList from './ServiceList';
import CalendarPicker from './CalendarPicker';
import SlotList from './SlotList';
import CustomerForm from './CustomerForm';

export default function BookingFlow() {
  const [services, setServices] = useState<Service[]>([]);
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [service, setService] = useState<Service | null>(null);
  const [view, setView] = useState(new Date());
  const [day, setDay] = useState<Date | null>(null);
  const [slot, setSlot] = useState<Date | null>(null);
  const [dayAppointments, setDayAppointments] = useState<Appointment[] | null>(null);
  const [loadingBase, setLoadingBase] = useState(true);
  const [loadingDays, setLoadingDays] = useState(false);

  const loadBase = useCallback(async () => {
    setLoadingBase(true);
    const [servicesRes, hoursRes] = await Promise.all([
      supabase.from('services').select('*').eq('active', true).order('price'),
      supabase.from('business_hours').select('*').order('day_of_week'),
    ]);
    if (servicesRes.data) setServices(servicesRes.data);
    if (hoursRes.data) setHours(hoursRes.data);
    setLoadingBase(false);
  }, []);

  useEffect(() => {
    loadBase();
  }, [loadBase]);

  // Availability: load the month's busy appointments once per view/service change.
  const [monthAppointments, setMonthAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    if (!service) return;
    let cancelled = false;
    setLoadingDays(true);
    const from = new Date(view.getFullYear(), view.getMonth(), 1).toISOString();
    const to = new Date(view.getFullYear(), view.getMonth() + 1, 1).toISOString();
    (async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select('starts_at, ends_at, status')
        .gte('starts_at', from)
        .lt('starts_at', to)
        .in('status', ['pending', 'confirmed']);
      if (!cancelled) {
        if (!error && data) setMonthAppointments(data as Appointment[]);
        else if (error) console.error('availability load failed', error);
        setLoadingDays(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [service, view]);

  const hoursByDay = useMemo(() => {
    const map = new Map<number, BusinessHour>();
    hours.forEach((h) => map.set(h.day_of_week, h));
    return map;
  }, [hours]);

  // Days with availability, computed lazily per rendered month.
  const availableDays = useMemo(() => {
    const set = new Set<string>();
    if (!service) return set;
    const now = new Date();
    const [from, to] = [new Date(view.getFullYear(), view.getMonth(), 1), new Date(view.getFullYear(), view.getMonth() + 1, 1)];
    for (let d = new Date(from); d < to; d.setDate(d.getDate() + 1)) {
      const dayCopy = new Date(d);
      const slots = computeSlots(
        dayCopy,
        service.duration_minutes,
        hoursByDay.get(dayCopy.getDay()),
        monthAppointments,
        now
      );
      if (slots.length > 0) {
        set.add(
          `${dayCopy.getFullYear()}-${String(dayCopy.getMonth() + 1).padStart(2, '0')}-${String(dayCopy.getDate()).padStart(2, '0')}`
        );
      }
    }
    return set;
  }, [service, view, hoursByDay, monthAppointments]);

  const daySlots = useMemo(() => {
    if (!service || !day) return [];
    return computeSlots(
      day,
      service.duration_minutes,
      hoursByDay.get(day.getDay()),
      dayAppointments ?? monthAppointments,
      new Date()
    );
  }, [service, day, hoursByDay, dayAppointments, monthAppointments]);

  const selectDay = useCallback(
    async (d: Date) => {
      setDay(d);
      setSlot(null);
      setDayAppointments(null);
      if (!service) return;
      // Refresh busy slots for the selected day precisely.
      const from = new Date(d).setHours(0, 0, 0, 0);
      const to = from + 24 * 60 * 60 * 1000;
      setLoadingDays(true);
      const { data, error } = await supabase
        .from('appointments')
        .select('starts_at, ends_at, status')
        .gte('starts_at', new Date(from).toISOString())
        .lt('starts_at', new Date(to).toISOString())
        .in('status', ['pending', 'confirmed']);
      if (!error && data) setDayAppointments(data as Appointment[]);
      else if (error) console.error('day availability failed', error);
      setLoadingDays(false);
    },
    [service]
  );

  const reset = () => {
    setService(null);
    setDay(null);
    setSlot(null);
    setDayAppointments(null);
  };

  const step = !service ? 1 : !slot ? 2 : 3;

  return (
    <Box component="div" className="space-y-6">
      <Box component="ol" className="mb-8 flex items-center gap-2 text-xs font-semibold">
        {['Servicio', 'Fecha y hora', 'Tus datos'].map((label, i) => (
          <Box component="li" key={label} className="flex items-center gap-2">
            <Box component="span"
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 ${
                step > i + 1
                  ? 'bg-accent-600 text-white'
                  : step === i + 1
                    ? 'bg-ink-900 text-ink-50 shadow-soft ring-2 ring-gold-300'
                    : 'bg-ink-100 text-ink-400'
              }`}
            >
              {i + 1}
            </Box>
            <Box component="span" className={step === i + 1 ? 'text-ink-950' : 'text-ink-500'}>
              {label}
            </Box>
            {i < 2 && <Box component="span" className="mx-1 h-px w-4 bg-ink-200 sm:w-8" />}
          </Box>
        ))}
      </Box>

      {step === 1 && (
        <Box component="section">
          {loadingBase ? (
            <Box component="p" className="flex items-center gap-2 text-sm text-ink-500">
              <MdAutorenew className="h-4 w-4 animate-spin" /> Cargando servicios…
            </Box>
          ) : (
            <ServiceList services={services} selected={service} onSelect={setService} />
          )}
        </Box>
      )}

      {step === 2 && service && (
        <Box component="section" className="grid items-start gap-6 lg:grid-cols-[420px_1fr]">
          <Box component="div" className="card p-6">
            <CalendarPicker
              view={view}
              onNavigate={(d) => {
                setView(d);
                setDay(null);
                setSlot(null);
              }}
              selected={day}
              onSelect={selectDay}
              availableDays={availableDays}
              loading={loadingDays}
            />
          </Box>
          <Box component="div">
            {day && (
              <Box component="div" className="card p-6">
                <Box component="h3" className="mb-4 flex items-center gap-2 font-display text-xl font-semibold text-ink-950">
                  <MdAccessTime className="h-4 w-4 text-gold-600" />
                  Horarios para el {day.getDate()} de{' '}
                  {['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][day.getMonth()]}
                </Box>
                <SlotList
                  slots={daySlots}
                  selected={slot}
                  onSelect={setSlot}
                  loading={loadingDays}
                />
                {slot && (
                  <Box component="button"
                    type="button"
                    className="btn-primary mt-5"
                    onClick={() => setSlot(slot)}
                  >
                    Continuar con {formatTimeOnly(slot.toISOString())}
                  </Box>
                )}
              </Box>
            )}
            {!day && (
              <Box component="div" className="card flex h-full flex-col items-center justify-center p-10 text-center">
                <MdCalendarMonth className="h-12 w-12 text-ink-200" />
                <Box component="p" className="mt-4 max-w-xs text-sm leading-relaxed text-ink-600">
                  Elige un día del calendario para ver los horarios disponibles.
                </Box>
              </Box>
            )}
            <Box component="button" type="button" onClick={() => setService(null)} className="btn-secondary mt-4">
              Elegir otro servicio
            </Box>
          </Box>
        </Box>
      )}

      {step === 3 && service && slot && (
        <Box component="section">
          <Box component="div" className="mb-5 flex items-center gap-2 rounded-2xl border border-ink-100 bg-white px-5 py-4 text-sm font-medium text-ink-800 shadow-soft">
            <MdAutoAwesome className="h-4 w-4 text-gold-600" />
            {service.name} —{' '}
            {formatDayLabel(slot)} a las {formatTimeOnly(slot.toISOString())}
          </Box>
          <CustomerForm service={service} slot={slot} onDone={reset} onBack={() => setSlot(null)} />
        </Box>
      )}
    </Box>
  );
}

function formatDayLabel(d: Date): string {
  const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  return `${days[d.getDay()]} ${d.getDate()} de ${months[d.getMonth()]}`;
}
