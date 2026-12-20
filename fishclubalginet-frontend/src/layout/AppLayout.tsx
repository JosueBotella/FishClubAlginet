import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppShell,
  Burger,
  Group,
  NavLink,
  Text,
  UnstyledButton,
  Divider,
  Box,
  Avatar,
  Badge,
  Stack,
} from '@mantine/core';
import {
  IconHome,
  IconUsers,
  IconFish,
  IconTrophy,
  IconUser,
  IconLogout,
  IconChartBar,
} from '@tabler/icons-react';
import { useAuth } from '../hooks';
import { Routes } from '../constants';
import { leaguesApi } from '../api';
import { EMBALSE_COLORS } from '../theme/theme';
import type { LeagueDto } from '../types';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  to: string;
  roles?: string[];
}

const navItems: NavItem[] = [
  {
    label: 'Inicio',
    icon: <IconHome size={20} aria-hidden="true" />,
    to: Routes.Home,
  },
  {
    label: 'Clasificación',
    icon: <IconChartBar size={20} aria-hidden="true" />,
    to: Routes.Standings,
  },
  {
    label: 'Usuarios',
    icon: <IconUsers size={20} aria-hidden="true" />,
    to: Routes.Users,
    roles: ['Admin'],
  },
  {
    label: 'Socios · Pescadores',
    icon: <IconFish size={20} aria-hidden="true" />,
    to: Routes.Fishermen,
    roles: ['Admin'],
  },
  {
    label: 'Ligas',
    icon: <IconTrophy size={20} aria-hidden="true" />,
    to: Routes.Leagues,
    roles: ['Admin'],
  },
  {
    label: 'Mi perfil',
    icon: <IconUser size={20} aria-hidden="true" />,
    to: Routes.Profile,
  },
];

function isNavItemActive(to: string, pathname: string): boolean {
  if (to === Routes.Home) return pathname === Routes.Home;
  if (to === Routes.Standings) {
    return pathname === Routes.Standings || pathname.includes('/standings');
  }
  if (to === Routes.Leagues) {
    return pathname.startsWith(Routes.Leagues);
  }
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function AppLayout() {
  const [opened, setOpened] = useState(false);
  const [activeLeague, setActiveLeague] = useState<LeagueDto | null>(null);
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    leaguesApi
      .getActiveLeague()
      .then((league) => {
        if (!cancelled) setActiveLeague(league);
      })
      .catch(() => {
        if (!cancelled) setActiveLeague(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleItems = navItems.filter(
    (item) => !item.roles || item.roles.some((r) => hasRole(r))
  );

  const handleLogout = () => {
    setOpened(false);
    logout();
    navigate(Routes.Login);
  };

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{
        width: 268,
        breakpoint: 'sm',
        collapsed: { mobile: !opened },
      }}
      padding={{ base: 'sm', sm: 'md' }}
      styles={{
        main: {
          backgroundColor: EMBALSE_COLORS.pageBg,
          minHeight: '100dvh',
        },
      }}
    >
      <AppShell.Header className="embalse-header">
        <Group h="100%" px={{ base: 'xs', sm: 'md' }} justify="space-between" wrap="nowrap">
          <Group gap="xs" wrap="nowrap" style={{ minWidth: 0 }}>
            <Burger
              opened={opened}
              onClick={() => setOpened((o) => !o)}
              hiddenFrom="sm"
              size="sm"
              color="#FFFFFF"
              w={48}
              h={48}
              aria-label={opened ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            />
            <Link
              to={Routes.Home}
              className="embalse-brand-btn"
              onClick={() => setOpened(false)}
            >
              <span className="embalse-wave" aria-hidden="true">
                ≈
              </span>
              <span>FishClub Alginet</span>
            </Link>
            {activeLeague && (
              <Badge
                visibleFrom="md"
                size="md"
                radius="xl"
                styles={{
                  root: {
                    backgroundColor: EMBALSE_COLORS.mintBg,
                    color: EMBALSE_COLORS.mintText,
                    fontWeight: 700,
                    textTransform: 'none',
                  },
                }}
              >
                {activeLeague.name}
              </Badge>
            )}
          </Group>

          <Group gap="xs" wrap="nowrap">
            <Avatar
              radius="xl"
              size="md"
              visibleFrom="sm"
              styles={{
                placeholder: {
                  backgroundColor: EMBALSE_COLORS.selectedBg,
                  color: '#FFFFFF',
                  fontWeight: 700,
                },
              }}
            >
              {user?.email?.charAt(0).toUpperCase()}
            </Avatar>
            <Box visibleFrom="md">
              <Text size="sm" fw={600} c="white" lh={1.2}>
                {user?.email}
              </Text>
              <Text size="xs" c={EMBALSE_COLORS.waveAccent} lh={1.2}>
                {user?.roles.join(', ')}
              </Text>
            </Box>
            <UnstyledButton
              type="button"
              onClick={handleLogout}
              className="embalse-header-logout"
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <IconLogout size={20} aria-hidden="true" />
              <Text component="span" visibleFrom="sm" size="sm" fw={600} c="white">
                Salir
              </Text>
            </UnstyledButton>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar style={{ overflowY: 'auto' }} p="sm" className="embalse-navbar" aria-label="Menú principal">
        <Stack gap="xs" mb="sm" hiddenFrom="md">
          {user && (
            <Box px="xs" py={4}>
              <Text size="sm" fw={700} c={EMBALSE_COLORS.textPrimary} lineClamp={1}>
                {user.email}
              </Text>
              <Text size="xs" c={EMBALSE_COLORS.textMuted}>
                {user.roles.join(', ')}
              </Text>
            </Box>
          )}
          {activeLeague && (
            <Box px="xs">
              <Badge
                size="md"
                radius="xl"
                styles={{
                  root: {
                    backgroundColor: EMBALSE_COLORS.mintBg,
                    color: EMBALSE_COLORS.mintText,
                    fontWeight: 700,
                    textTransform: 'none',
                  },
                }}
              >
                {activeLeague.name}
              </Badge>
            </Box>
          )}
          <Divider color={EMBALSE_COLORS.divider} />
        </Stack>

        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            component={Link}
            to={item.to}
            label={item.label}
            leftSection={item.icon}
            active={isNavItemActive(item.to, location.pathname)}
            onClick={() => setOpened(false)}
            className="embalse-nav-link"
          />
        ))}

        <Divider my="sm" color={EMBALSE_COLORS.divider} />

        <NavLink
          component="button"
          type="button"
          label="Cerrar sesión"
          leftSection={<IconLogout size={20} aria-hidden="true" />}
          onClick={handleLogout}
          className="embalse-nav-link"
          styles={{
            label: { color: EMBALSE_COLORS.errorText, fontWeight: 650 },
            section: { color: EMBALSE_COLORS.errorText },
          }}
        />
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
