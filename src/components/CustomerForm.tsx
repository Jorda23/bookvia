import Box from '@mui/material/Box';
import { useState } from 'react';
import { MdAutorenew, MdCheckCircleOutline, MdErrorOutline } from 'react-icons/md';
import type { Service } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';
import { formatDateTime, formatMoney } from '@/lib/schedule';
import { DepositSummary } from './SlotList';

interface Props {
  service: Service;
  slot: Date;
  onDone: () => void;
  onBack: () => void;
}

export default function CustomerForm({ service, slot, onDone, onBack }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ deposit: number; when: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Completa tu nombre, correo y teléfono.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Escribe un correo electrónico válido.');
      return;
    }

    setSubmitting(true);
    const startsAt = slot;
    const endsAt = new Date(slot.getTime() + service.duration_minutes * 60000);
    const deposit = (service.price * service.deposit_percent) / 100;

    const { error: insertError } = await supabase.from('appointments').insert({
      service_id: service.id,
      customer_name: name.trim(),
      customer_email: email.trim().toLowerCase(),
      customer_phone: phone.trim(),
      starts_at: startsAt.toISOString(),
      ends_at: endsAt.toISOString(),
      deposit_amount: deposit,
      notes: notes.trim() || null,
      status: 'pending',
    });
    setSubmitting(false);

    if (insertError) {
      console.error('booking failed', insertError);
      setError(
        insertError.code === '23P01'
          ? 'Ese horario acaba de ocuparse. Elige otro horario, por favor.'
          : 'No pudimos registrar tu reserva. Intenta de nuevo.'
      );
      return;
    }

    setCreated({ deposit, when: formatDateTime(startsAt.toISOString()) });
  };

  if (created) {
    return (
      <Box component="div" className="card p-6 text-center">
        <MdCheckCircleOutline className="mx-auto h-14 w-14 text-accent-600" />
        <Box component="h3" className="mt-4 font-display text-3xl font-semibold text-ink-950">
          ¡Reserva registrada!
        </Box>
        <Box component="p" className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-600">
          Te esperamos el <Box component="strong" className="text-ink-900">{created.when}</Box>. Enviamos los detalles a tu
          correo y recibirás un recordatorio antes de tu cita.
        </Box>
        <Box component="p" className="mx-auto mt-4 max-w-md rounded-2xl border border-gold-200 bg-gold-100/60 px-5 py-4 text-sm leading-relaxed text-ink-800">
          Anticipo a pagar para confirmar tu lugar: <Box component="strong">{formatMoney(created.deposit)}</Box>.
          Te contactaremos para completar el pago y confirmar la cita.
        </Box>
        <Box component="button" type="button" onClick={onDone} className="btn-primary mt-5">
          Hacer otra reserva
        </Box>
      </Box>
    );
  }

  return (
    <Box component="form" onSubmit={submit} className="space-y-4">
      <Box component="div" className="card p-6">
        <Box component="div" className="grid gap-5 sm:grid-cols-2">
          <Box component="div">
            <Box component="label" className="label" htmlFor="name">Nombre completo</Box>
            <Box component="input"
              id="name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="María García"
              autoComplete="name"
              required
            />
          </Box>
          <Box component="div">
            <Box component="label" className="label" htmlFor="email">Correo electrónico</Box>
            <Box component="input"
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maria@ejemplo.com"
              autoComplete="email"
              required
            />
          </Box>
          <Box component="div">
            <Box component="label" className="label" htmlFor="phone">Teléfono</Box>
            <Box component="input"
              id="phone"
              type="tel"
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="555 123 4567"
              autoComplete="tel"
              required
            />
          </Box>
          <Box component="div">
            <Box component="label" className="label" htmlFor="notes">Notas (opcional)</Box>
            <Box component="input"
              id="notes"
              className="input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Algo que debamos saber"
            />
          </Box>
        </Box>
      </Box>

      <DepositSummary service={service} />

      {error && (
        <Box component="p" className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          <MdErrorOutline className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </Box>
      )}

      <Box component="div" className="flex flex-wrap items-center gap-3">
        <Box component="button" type="submit" disabled={submitting} className="btn-primary">
          {submitting && <MdAutorenew className="h-4 w-4 animate-spin" />}
          Confirmar reserva y pagar anticipo
        </Box>
        <Box component="button" type="button" onClick={onBack} className="btn-secondary" disabled={submitting}>
          Volver
        </Box>
      </Box>
    </Box>
  );
}
