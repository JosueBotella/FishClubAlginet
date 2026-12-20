import { useEffect, useState } from 'react';
import { Avatar, Button, FileButton, Group, Text } from '@mantine/core';
import { IconCamera, IconTrash } from '@tabler/icons-react';
import { apiClient } from '../api/apiClient';

import { lookupPhotos, type Photo } from '../api/photosApi';
type Target = number | 'me' | `user:${string}`;
const changed = 'club:photo-changed';

// Una consulta por grupo de filas, sin guardar fotos en el almacenamiento del navegador.
let pending = new Map<Target, ((photo: Photo) => void)[]>();
async function lookup() {
  const batch = pending;
  pending = new Map();
  const ids = [...batch.keys()];
  while (ids.length) {
    const keys = ids.splice(0, 50);
    let photos: Record<string, Photo> = {};
    try {
      photos = await lookupPhotos(keys.map(String)) ?? {};
    } catch {
      // La tabla sigue siendo legible sin imágenes.
    }
    for (const id of keys) batch.get(id)?.forEach(done => done(photos[id] ?? {}));
  }
}

function usePhoto(id: Target) {
  const [value, setValue] = useState<{id: Target; photo: Photo}>();
  useEffect(() => {
    let version = 0;
    function refresh() {
      const current = ++version;
      if (!pending.size) queueMicrotask(lookup);
      const callbacks = pending.get(id) ?? [];
      callbacks.push(photo => { if (version === current) setValue({id, photo}); });
      pending.set(id, callbacks);
    }
    refresh();
    window.addEventListener(changed, refresh);
    return () => { version++; window.removeEventListener(changed, refresh); };
  }, [id]);
  return value?.id === id ? value.photo : undefined;
}

function Portrait({photo, name, size}: {photo?: Photo; name: string; size: number}) {
  const [failed, setFailed] = useState<string>();
  if (photo?.data && failed !== photo.data) {
    return <img width={size} height={size} alt="" style={{borderRadius:'50%',flexShrink:0}}
      src={'data:image/jpeg;base64,' + photo.data} onError={() => setFailed(photo.data)}/>;
  }
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
  return <Avatar component="span" aria-hidden="true" size={size} radius="xl" color="teal"
    alt="">
    {initials || '?'}
  </Avatar>;
}

export function MemberPhoto({id, name, onlyPhoto = false}: {id: Target; name?: string; onlyPhoto?: boolean}) {
  const photo = usePhoto(id);
  const label = name || photo?.name || '#' + id;
  return <span style={{display:'inline-flex', alignItems:'center', gap:7, maxWidth:'100%', verticalAlign:'middle'}}>
    <Portrait photo={photo} name={photo?.name || label} size={onlyPhoto ? 38 : 30}/>
    {!onlyPhoto && <span style={{minWidth:0, overflowWrap:'anywhere'}}>{label}</span>}
  </span>;
}

async function thumbnail(file: File) {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 256, 256);
    const side = Math.min(image.width, image.height);
    ctx.drawImage(image, (image.width-side)/2, (image.height-side)/2, side, side, 0, 0, 256, 256);
    return await new Promise<Blob>((resolve,reject) =>
      canvas.toBlob(blob => blob ? resolve(blob) : reject(), 'image/jpeg', 0.9));
  } finally { image.close(); }
}

export function PhotoEditor({id, name}: {id: 'me' | number; name: string}) {
  const photo = usePhoto(id);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save(file?: File) {
    if (busy) return;
    if (file && (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10*1024*1024)) {
      setMessage('Elige una imagen JPG, PNG o WebP de hasta 10 MB.');
      return;
    }
    setBusy(true);
    try {
      const url = 'api/photos/' + id;
      if (file) await apiClient.put(url, await thumbnail(file), {headers:{'Content-Type':'image/jpeg'}});
      else await apiClient.delete(url);
      window.dispatchEvent(new Event(changed));
      setMessage(file ? 'Foto guardada.' : 'Foto eliminada.');
    } catch { setMessage('No se pudo actualizar la foto. Revisa la imagen y vuelve a intentarlo.'); }
    finally { setBusy(false); }
  }
  return <div>
    <Group gap="xs">
      <Portrait photo={photo} name={name} size={64}/>
      <FileButton accept="image/jpeg,image/png,image/webp" onChange={file => { if (file) void save(file); }}>
        {props => <Button {...props} type="button" variant="light" disabled={busy} leftSection={<IconCamera size={18}/>}>
          {photo?.data ? 'Cambiar foto' : 'Añadir foto'}
        </Button>}
      </FileButton>
      {photo?.data && <Button type="button" variant="subtle" color="red" disabled={busy}
        leftSection={<IconTrash size={17}/>} onClick={() => { if (window.confirm('¿Quitar la foto de perfil?')) void save(); }}>Quitar foto</Button>}
    </Group>
    <Text size="sm" c="dimmed" mt={4}>La foto se guarda al elegirla y se muestra a los miembros del club.</Text>
    <Text role="status" size="sm">{message}</Text>
  </div>;
}
