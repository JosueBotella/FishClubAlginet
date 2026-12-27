import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { WeightField, parseWeight, weight } from '../WeightField';

it.each([
  ['2500', 2500], ['2.500', 2500], ['1.234.567', 1234567], ['0', 0],
  ['2,5', undefined], ['2.5', undefined], ['0.005', undefined], ['1..000', undefined],
  ['-5', undefined], ['23 g', undefined], ['2147483648', undefined], ['', null],
] as const)('gramos %s', (text, expected) => {
  expect(parseWeight({text, unit:'g'})).toBe(expected);
});

it.each([
  ['2.5', 2500], ['2,5', 2500], ['0,001', 1], ['1.101', 1101], ['2.500', 2500],
  ['2,0001', undefined], ['2,5.0', undefined], ['2,', undefined], ['2147483,648', undefined],
] as const)('kilos %s', (text, expected) => {
  expect(parseWeight({text, unit:'kg'})).toBe(expected);
});

it('cambia de unidad conservando la cantidad', () => {
  const onChange = vi.fn();
  render(<MantineProvider><WeightField label="Peso" value={weight(2500)} onChange={onChange}/></MantineProvider>);
  fireEvent.change(screen.getByLabelText('Unidad de Peso'), {target:{value:'kg'}});
  expect(onChange).toHaveBeenCalledWith({text:'2,5', unit:'kg'});
});
