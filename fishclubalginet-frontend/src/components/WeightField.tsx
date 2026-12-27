import { useId } from 'react';
import { Group, NativeSelect, Text, TextInput } from '@mantine/core';

export type Weight = { text: string; unit: 'g' | 'kg' };

export function weight(grams: number | null, unit: Weight['unit'] = 'g'): Weight {
  if (grams === null) return { text: '', unit };
  const text = unit === 'g' ? String(grams) : (grams / 1000).toFixed(3).replace(/\.?0+$/, '').replace('.', ',');
  return { text, unit };
}

// null indica un campo vacío. undefined impide enviar una entrada inválida.
export function parseWeight({ text, unit }: Weight): number | null | undefined {
  const raw = text.trim();
  if (!raw) return null;
  let grams: number;
  if (unit === 'g') {
    if (!/^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+)$/.test(raw)) return undefined;
    grams = Number(raw.split('.').join(''));
  } else {
    if (!/^\d+(?:[.,]\d{1,3})?$/.test(raw)) return undefined;
    const [whole, fraction = ''] = raw.split(/[.,]/);
    grams = Number(whole + fraction.padEnd(3, '0'));
  }
  return grams <= 2147483647 ? grams : undefined;
}

type Props = {
  label: string;
  value: Weight;
  onChange: (value: Weight) => void;
  optional?: boolean;
  positive?: boolean;
  error?: string;
};

export function WeightField({ label, value, onChange, optional, positive, error }: Props) {
  const id = useId();
  const grams = parseWeight(value);
  const invalid = error || (grams === undefined
    ? value.unit === 'g' ? 'Usa gramos enteros (2500 o 2.500). Para 2,5 elige kg.'
      : 'Usa kilos con hasta tres decimales, por ejemplo 2,500.'
    : grams === null && !optional ? 'Introduce el peso, incluso si es cero.'
    : positive && grams === 0 ? 'El mínimo es 1 g.' : '');
  return (
    <div className="club-weight-field" style={{ minWidth: 0, maxWidth: '100%' }}>
      <Text component="label" htmlFor={id} size="sm" fw={500}>{label} ({value.unit}):</Text>
      <Group wrap="nowrap" gap={6} mt={4}>
        <TextInput id={id} inputMode="decimal" autoComplete="off" value={value.text}
          style={{ width: 140, minWidth: 0 }} placeholder={optional ? 'Opcional' : '0'}
           onBlur={() => { if (value.unit === "kg" && grams != null) onChange(weight(grams, "kg")); }}
          aria-describedby={id + '-hint'} aria-invalid={!!invalid}
          onChange={event => onChange({ ...value, text: event.currentTarget.value })}/>
        <NativeSelect aria-label={'Unidad de ' + label} data={['g', 'kg']} value={value.unit}
          style={{ width: 82, flexShrink: 0 }}
          onChange={event => {
            const unit = event.currentTarget.value as Weight['unit'];
            onChange(grams === undefined ? { text: value.text, unit } : weight(grams, unit));
          }}/>
      </Group>
      <Text id={id + '-hint'} size="sm" mt={4} aria-live="polite" c={invalid ? "red" : "#466762"}>
        {invalid || (grams == null ? 'Opcional' :
          grams.toLocaleString('es-ES') + ' g = ' + weight(grams, 'kg').text + ' kg')}
      </Text>
    </div>
  );
}
