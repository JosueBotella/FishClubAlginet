import { Title, Text, Button, Container, Group } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { Routes } from '../../constants';
import { EMBALSE_COLORS } from '../../theme/theme';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Container className="club-page" size="sm" py="xl">
      <section className="embalse-surface">
        <Text size="xs" fw={700} tt="uppercase" lts="0.06em" c={EMBALSE_COLORS.textMuted}>
          Error 404
        </Text>
        <Title order={1} mt="xs" c={EMBALSE_COLORS.textPrimary}>
          Página no encontrada
        </Title>
        <Text c={EMBALSE_COLORS.textMuted} mt="sm">
          La ruta solicitada no existe o ya no está disponible.
        </Text>
        <Group mt="lg">
          <Button
            type="button"
            className="embalse-cta"
            leftSection={<IconArrowLeft size={18} aria-hidden="true" />}
            onClick={() => navigate(Routes.Home)}
          >
            Volver al inicio
          </Button>
        </Group>
      </section>
    </Container>
  );
}
