import { render, screen, waitFor } from '@testing-library/react';
import { vi, it, expect } from 'vitest';
import { MantineProvider } from '@mantine/core';
import { MemberPhoto } from '../MemberPhoto';
import { lookupPhotos } from '../../api/photosApi';

it('agrupa la consulta y distingue homónimos incluso sin foto', async () => {
  const post = vi.mocked(lookupPhotos).mockResolvedValueOnce({
    1: {name: 'Ana Gil', data: undefined}, 2: {name: 'Ana Gil', data: 'YWJj'},
  });
  const {container} = render(<MantineProvider>
    <MemberPhoto id={1}/><MemberPhoto id={2}/>
  </MantineProvider>);
  await waitFor(() => expect(screen.getAllByText('Ana Gil')).toHaveLength(2));
  expect(post).toHaveBeenCalledTimes(1);
  expect(screen.getByText('AG')).toBeInTheDocument();
  expect(container.querySelector('img')).toHaveAttribute('src','data:image/jpeg;base64,YWJj');

});
