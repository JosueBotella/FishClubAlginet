import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, FileInput, Group, Paper, Select, Stack, Text, Textarea, TextInput } from '@mantine/core';
import { IconDeviceFloppy } from '@tabler/icons-react';
import { apiClient } from '../../api/apiClient';

const labels = { Federation: 'Federativa', Regional: 'Autonómica' };
type Kind = keyof typeof labels;
type Row = { year: number; type: Kind; date: string; amount: number; notes?: string; mediaType?: string };
type Data = { current: { federationLicense?: string; regionalLicense?: string }; history: Row[] };
const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

export default function Renewals({ id }: { id: number }) {
  const path = '/api/fishermen/' + id + '/renewals';
  const [data, setData] = useState<Data>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [type, setType] = useState<Kind>('Federation');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [date, setDate] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const load = useCallback(async () => {
    try { setData((await apiClient.get<Data>(path)).data); }
    catch { setError('No se pudo consultar el historial.'); }
  }, [path]);
  useEffect(() => { void load(); }, [load]);
  const existing = data?.history.find(r => r.year === Number(year) && r.type === type);
  useEffect(() => {
    setDate(existing?.date ?? '');
    setAmount(existing?.amount.toString().replace('.', ',') ?? '');
    setNotes(existing?.notes ?? '');
    setFile(null);
  }, [existing, year, type]);

  async function save() {
    if (!/^\d{4}$/.test(year) || +year < 1900 || !date || !/^\d{1,6}([.,]\d{1,2})?$/.test(amount)) {
      setError('Revisa el año, la fecha y el importe en euros con hasta dos decimales.');
      return;
    }
    if (file && file.size > 5242880) { setError('El justificante supera los 5 MiB.'); return; }
    setBusy(true);
    setError('');
    const form = new FormData();
    form.set('date', date);
    form.set('amount', amount);
    form.set('notes', notes);
    if (file) form.set('receipt', file);
    try {
      await apiClient.put(path + '/' + type + '/' + year, form, { headers: { 'Content-Type': undefined } });
      await load();
    } catch { setError('No se pudo guardar. Comprueba los datos y el formato del justificante.'); }
    finally { setBusy(false); }
  }

  async function download(row: Row) {
    try {
      const result = await apiClient.get(path + '/' + row.type + '/' + row.year + '/receipt', { responseType: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(result.data);
      a.download = 'licencia-' + row.year + '-' + row.type + '.' + row.mediaType?.split('/')[1];
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch { setError('No se pudo descargar el justificante.'); }
  }

  return <Stack gap="sm">
    {error && <Alert color="red">{error}</Alert>}
    {data && <>
      <Text size="sm">Federativa · {data.current.federationLicense || '—'}<br/>Autonómica · {data.current.regionalLicense || '—'}</Text>
      <Group grow className="club-fields">
        <Select label="Licencia" allowDeselect={false} value={type} onChange={v => setType(v as Kind)}
          data={Object.entries(labels).map(([value,label]) => ({ value, label }))}/>
        <TextInput label="Año" inputMode="numeric" maxLength={4} value={year} onChange={e => setYear(e.target.value)}/>
      </Group>
      <TextInput type="date" label="Fecha de renovación" required value={date} onChange={e => setDate(e.target.value)}/>
      <TextInput label="Importe (€)" required inputMode="decimal" placeholder="25,50" value={amount} onChange={e => setAmount(e.target.value)}/>
      <Textarea label="Notas internas" maxLength={2000} value={notes} onChange={e => setNotes(e.target.value)}/>
      <FileInput label={existing?.mediaType ? 'Sustituir justificante' : 'Justificante opcional'} placeholder="PDF, JPEG o PNG · 5 MiB"
        accept="application/pdf,image/jpeg,image/png" clearable value={file} onChange={setFile}/>
      <Button loading={busy} onClick={save} leftSection={<IconDeviceFloppy size={17}/>}>
        {existing ? 'Actualizar renovación' : 'Guardar renovación'}
      </Button>
      <Text fw={600}>Historial</Text>
      {!data.history.length && <Text>Sin renovaciones registradas.</Text>}
      {data.history.map(r => <Paper key={r.type + r.year} withBorder p="sm">
        <Text fw={600}>{r.year} · {labels[r.type]} · {euro.format(r.amount)}</Text>
        <Text size="sm">{r.date.split('-').reverse().join('/')}</Text>
        <Text size="sm" style={{ overflowWrap: 'anywhere' }}>{r.notes}</Text>
        <Group gap="xs">
          <Button variant="light" onClick={() => { setYear(String(r.year)); setType(r.type); }}>Editar</Button>
          {r.mediaType && <Button variant="subtle" onClick={() => download(r)}>Descargar</Button>}
        </Group>
      </Paper>)}
    </>}
  </Stack>;
}
