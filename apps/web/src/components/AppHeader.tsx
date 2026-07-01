import { Group, Text, Switch, Anchor, useMantineColorScheme, useComputedColorScheme, AppShell } from '@mantine/core';
import { useNavigate, useLocation } from 'react-router';

const NAV_LINKS = [
  { label: 'Cohorts', href: '/' },
  { label: 'By Department', href: '/participants/by-department' },
  { label: 'By Location', href: '/participants/by-location' },
];

export function AppHeader() {
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme('light');
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AppShell.Header p="sm">
      <Group justify="space-between" h="100%">
        <Group gap="xl">
          <Text
            fw={700}
            size="md"
            style={{ cursor: 'pointer', letterSpacing: '-0.02em' }}
            onClick={() => navigate('/')}
          >
            Cohort Health Snapshot
          </Text>

          <Group gap="lg">
            {NAV_LINKS.map(({ label, href }) => {
              const active = href === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(href);
              return (
                <Anchor
                  key={href}
                  size="sm"
                  fw={active ? 700 : 400}
                  c={active ? undefined : 'dimmed'}
                  underline="never"
                  onClick={() => navigate(href)}
                  style={{ cursor: 'pointer' }}
                >
                  {label}
                </Anchor>
              );
            })}
          </Group>
        </Group>

        <Switch
          size="md"
          label={computed === 'dark' ? 'Dark' : 'Light'}
          checked={computed === 'dark'}
          onChange={(e) => setColorScheme(e.currentTarget.checked ? 'dark' : 'light')}
          onLabel="☀️"
          offLabel="🌙"
        />
      </Group>
    </AppShell.Header>
  );
}
