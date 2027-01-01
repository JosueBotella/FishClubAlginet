import { apiClient } from '../../api/apiClient';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Card,
  TextInput,
  PasswordInput,
  Button,
  Title,
  Text,
  Stack,
  Alert,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconLogin, IconAlertCircle } from '@tabler/icons-react';
import { useAuth } from '../../hooks';
import { authApi } from '../../api';
import { Routes } from '../../constants';
import { EMBALSE_COLORS } from '../../theme/theme';
import embalseHeroUrl from '../../assets/embalse-hero.svg';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm({
    initialValues: {
      userName: '',
      password: '',
    },
    validate: {
      userName: (v) => (v.trim().length === 0 ? 'Email es obligatorio' : null),
      password: (v) => (v.length === 0 ? 'Contraseña es obligatoria' : null),
    },
  });

  const location = useLocation();
  const [link, setLink] = useState(() => new URLSearchParams(location.hash.slice(1)).get('access'));
  const [enabled, setEnabled] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (location.hash.startsWith('#access=')) {
      navigate(location.pathname + location.search, { replace: true });
    }
    apiClient.get('/api/account/access').then(r => setEnabled(r.data.enabled)).catch(() => setEnabled(false));
  }, [location.hash, location.pathname, location.search, navigate]);

  const emailAccess = async () => {
    const email = form.values.userName.trim();
    if (!link && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      form.setFieldError('userName', 'Introduce un correo válido.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setNotice('');
    try {
      if (link) {
        const response = await apiClient.post('/api/account/access/confirm', { token: link });
        login(response.data.token);
        navigate(Routes.Home, { replace: true });
      } else {
        await apiClient.post('/api/account/access', { email });
        setNotice('Si tu cuenta permite este acceso, recibirás un enlace válido durante diez minutos. Espera un minuto antes de repetir.');
      }
    } catch {
      setError(link ? 'Enlace no válido o caducado. Solicita otro enlace.' : 'No se pudo solicitar el enlace. Inténtalo de nuevo.');
      setLink(null);
    } finally {
      setIsLoading(false);
    }
  };
  const handleSubmit = async (values: typeof form.values) => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await authApi.login(values);
      login(response.data.token);

      const returnUrl = searchParams.get('returnUrl') ?? Routes.Home;
      navigate(returnUrl, { replace: true });
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        setError('Credenciales inválidas.');
      } else {
        setError('Error de conexión. Inténtalo de nuevo.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      mih="100dvh"
      bg={EMBALSE_COLORS.pageBg}
      px="md"
      py="lg"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Card
        className="embalse-surface"
        shadow="sm"
        padding="xl"
        radius="xl"
        w="100%"
        maw={440}
        withBorder
      >
        <div className="embalse-login-banner">
          <img
            src={embalseHeroUrl}
            alt=""
            aria-hidden="true"
            className="embalse-hero-art"
          />
          <Text fw={700} fz={21} c="white" style={{ letterSpacing: '-0.03em' }}>
            <span className="embalse-wave" aria-hidden="true">
              ≈
            </span>{' '}
            FishClub Alginet
          </Text>
          <Text size="sm" c="rgba(255, 255, 255, 0.92)" mt={4}>
            Club de Pesca Deportiva · Portal de socios
          </Text>
        </div>

        <Stack gap={4} mb="lg">
          <Title order={2} fz={24} c={EMBALSE_COLORS.textPrimary}>
            Acceso al portal
          </Title>
          <Text c={EMBALSE_COLORS.textMuted} size="sm">
            Introduce tus credenciales para consultar jornadas y clasificaciones.
          </Text>
        </Stack>

        <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
          <Stack gap="md">
            <TextInput
              label="Email"
              placeholder="ejemplo@correo.com"
              inputMode="email"
              autoComplete="username"
              {...form.getInputProps('userName')}
            />

            <PasswordInput
              label="Contraseña"
              placeholder="Introduce tu contraseña"
              autoComplete="current-password"
              {...form.getInputProps('password')}
            />

            {error && (
              <Alert
                role="alert"
                icon={<IconAlertCircle size={18} aria-hidden="true" />}
                color="red"
                variant="light"
                styles={{
                  root: {
                    backgroundColor: EMBALSE_COLORS.errorBg,
                    border: `1px solid ${EMBALSE_COLORS.errorBorder}`,
                  },
                  message: {
                    color: EMBALSE_COLORS.errorText,
                    fontWeight: 600,
                  },
                }}
              >
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              loading={isLoading}
              leftSection={<IconLogin size={18} aria-hidden="true" />}
              className="embalse-cta"
              mt="xs"
            >
              Iniciar sesión
            </Button>
          </Stack>
        </form>
        {(enabled || link) && <Button mt="sm" fullWidth variant="light" onClick={emailAccess} loading={isLoading}>
          {link ? "Confirmar acceso" : "Recibir enlace por correo"}
        </Button>}
        {notice && <Alert mt="sm">{notice}</Alert>}
      </Card>
    </Box>
  );
}
