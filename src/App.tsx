'use client';

import { useState } from 'react';
import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material';
import { MdCalendarMonth, MdDashboard, MdSpa } from 'react-icons/md';
import BookingFlow from '@/components/BookingFlow';
import AdminPanel from '@/components/AdminPanel';

type Tab = 'book' | 'admin';

export default function App() {
  const [tab, setTab] = useState<Tab>('book');

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" color="transparent" elevation={0} sx={{ bgcolor: 'rgba(250,249,246,.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #eeece7' }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: 76, justifyContent: 'space-between' }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: 'primary.main', color: 'secondary.light', display: 'grid', placeItems: 'center' }}><MdSpa size={18} /></Box>
              <Box>
                <Typography sx={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: 24, fontWeight: 600, lineHeight: 1 }}>Estudio Citas</Typography>
                <Typography variant="caption" sx={{ letterSpacing: 2, textTransform: 'uppercase', color: 'text.secondary' }}>Reservas &amp; Consultas</Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={0.5} sx={{ p: 0.5, bgcolor: 'white', border: '1px solid #eeece7', borderRadius: 99 }}>
              {([['book', 'Reservar', MdCalendarMonth], ['admin', 'Panel', MdDashboard]] as [Tab, string, typeof MdCalendarMonth][]).map(([value, label, Icon]) => (
                <Button key={value} onClick={() => setTab(value)} variant={tab === value ? 'contained' : 'text'} startIcon={<Icon size={16} />} size="small">{label}</Button>
              ))}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flex: 1 }}>
        {tab === 'book' ? <>
          <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: '#25231f', color: '#fffdf8', '&:before': { content: '""', position: 'absolute', inset: 0, opacity: .18, background: 'radial-gradient(circle at 20% 30%, #d9bd84, transparent 45%), radial-gradient(circle at 80% 70%, #588765, transparent 50%)' } }}>
            <Container maxWidth="lg" sx={{ position: 'relative', py: { xs: 8, sm: 12 } }}>
              <Typography variant="overline" sx={{ color: '#d9bd84', letterSpacing: 2 }}>Agenda abierto</Typography>
              <Typography variant="h1" sx={{ maxWidth: 720, fontSize: { xs: 42, sm: 64 }, fontWeight: 600, lineHeight: 1.08 }}>Tu momento, reservado con la atención que merece.</Typography>
              <Typography sx={{ mt: 2.5, maxWidth: 620, color: '#e6e2d9', fontSize: { xs: 16, sm: 18 }, lineHeight: 1.7 }}>Elige tu servicio, escoge el horario ideal y confirma con un anticipo. Recibirás un recordatorio antes de tu visita.</Typography>
              <Stack direction="row" spacing={{ xs: 2, sm: 5 }} sx={{ mt: 4, pt: 3, maxWidth: 520, borderTop: '1px solid #ffffff22' }}>
                {[['30 min', 'Consulta inicial'], ['20%', 'Anticipo flexible'], ['24 h', 'Recordatorio previo']].map(([big, small]) => <Box key={small}><Typography sx={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: 28, color: '#d9bd84', fontWeight: 600 }}>{big}</Typography><Typography variant="caption" sx={{ color: '#d6d2c9' }}>{small}</Typography></Box>)}
              </Stack>
            </Container>
          </Box>
          <Container maxWidth="lg" sx={{ py: { xs: 5, sm: 7 } }}><BookingFlow /></Container>
        </> : <Container maxWidth="lg" sx={{ py: { xs: 5, sm: 7 } }}>
          <Typography variant="overline" color="secondary.main" sx={{ letterSpacing: 2 }}>Administración</Typography>
          <Typography variant="h2" sx={{ mt: 1, fontSize: { xs: 36, sm: 48 }, fontWeight: 600 }}>Panel de citas</Typography>
          <Typography sx={{ mt: 1, mb: 4, maxWidth: 520, color: 'text.secondary' }}>Confirma reservas, registra anticipos y lleva el control del mes.</Typography>
          <AdminPanel />
        </Container>}
      </Box>

      <Box component="footer" sx={{ bgcolor: 'white', borderTop: '1px solid #eeece7' }}><Container maxWidth="lg"><Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="space-between" alignItems="center" sx={{ py: 3 }}><Typography sx={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: 20, fontWeight: 600 }}>Estudio Citas</Typography><Typography variant="caption" color="text.secondary">Reservas con anticipo y recordatorios automáticos.</Typography></Stack></Container></Box>
    </Box>
  );
}
