import { useState } from 'react';
import { Alert, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Row, Screen, Section, Segmented, Txt } from '@/ui';
import {
  useDisableNotifications,
  useEnableNotifications,
  useNotificationPreference,
  useSendTestNotification,
  useUpdateNotificationPreference,
} from '@/hooks/useNotifications';
import {
  useConnectOpenFinance,
  useDisconnectOpenFinance,
  useOpenFinanceStatus,
  useSyncOpenFinance,
} from '@/hooks/useOpenFinance';
import { BankPickerSheet } from '@/components/BankPickerSheet';
import type { BankConnector } from '@/api/openFinance';
import type { PushSetupResult } from '@/lib/pushToken';
import { brand, useTheme } from '@/theme/ThemeContext';

const HOURS = [7, 8, 9, 12, 18, 20];
const DEFAULT_ZONE = 'America/Sao_Paulo';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { mode, colors, toggleTheme } = useTheme();
  const { data: preference } = useNotificationPreference();
  const enable = useEnableNotifications();
  const disable = useDisableNotifications();
  const updatePreference = useUpdateNotificationPreference();
  const sendTest = useSendTestNotification();
  const [notice, setNotice] = useState<string | null>(null);
  const bank = useOpenFinanceStatus();
  const connectBank = useConnectOpenFinance();
  const syncBank = useSyncOpenFinance();
  const disconnectBank = useDisconnectOpenFinance();
  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const bankConnected = bank.data?.connected ?? false;
  const bankBusy = connectBank.isPending || syncBank.isPending || disconnectBank.isPending;

  const zone = preference?.timeZoneId || DEFAULT_ZONE;
  const hour = preference?.sendHour ?? 9;
  const enabled = preference?.dailyEnabled ?? false;
  const busy = enable.isPending || disable.isPending;

  const explain = (result: Extract<PushSetupResult, { ok: false }>) => {
    if (result.reason === 'simulator') return t('push.simulator');
    if (result.reason === 'denied') return t('push.denied');
    if (result.reason === 'no-project') return t('push.noProject');
    return result.detail ? `${t('push.error')} (${result.detail})` : t('push.error');
  };

  const toggle = (value: boolean) => {
    setNotice(null);
    if (value) {
      enable.mutate(
        { dailyEnabled: true, sendHour: hour, timeZoneId: zone },
        {
          onSuccess: (result) => !result.ok && setNotice(explain(result)),
          onError: () => setNotice(t('push.error')),
        },
      );
    } else {
      disable.mutate({ dailyEnabled: false, sendHour: hour, timeZoneId: zone }, { onError: () => setNotice(t('push.error')) });
    }
  };

  // Abre a escolha do banco. Só depois de escolhido, o app pede a autorização ao backend.
  const onConnectBank = () => {
    setNotice(null);
    setBankPickerOpen(true);
  };

  const onPickBank = (bank: BankConnector) => {
    setBankPickerOpen(false);
    setNotice(null);
    connectBank.mutate(bank.id, {
      onSuccess: (result) => {
        // 'connected' aparece na lista; qualquer outro retorno precisa ser avisado, senão some sem explicação.
        if (result === 'error') setNotice(t('openFinance.error'));
        else if (result === 'canceled') setNotice(t('openFinance.notFinished'));
      },
      onError: () => setNotice(t('openFinance.error')),
    });
  };

  const onSyncBank = () => {
    setNotice(null);
    syncBank.mutate(undefined, {
      onSuccess: (r) =>
        setNotice(
          r.failedConnections > 0
            ? t('openFinance.syncPartial', { imported: r.imported, failed: r.failedConnections })
            : t('openFinance.syncDone', { imported: r.imported, skipped: r.skipped }),
        ),
      onError: () => setNotice(t('openFinance.syncError')),
    });
  };

  const onDisconnectBank = () => {
    Alert.alert(t('openFinance.disconnectTitle'), t('openFinance.disconnectMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('openFinance.disconnectConfirm'),
        style: 'destructive',
        onPress: () => {
          setNotice(null);
          disconnectBank.mutate(undefined, { onError: () => setNotice(t('openFinance.error')) });
        },
      },
    ]);
  };

  return (
    <Screen>
      <Section title={t('settings.sectionAppearance')}>
        <Row
          last
          icon={mode === 'dark' ? 'moon-outline' : 'sunny-outline'}
          title={mode === 'dark' ? t('settings.lightMode') : t('settings.darkMode')}
          right={<Switch value={mode === 'dark'} onValueChange={toggleTheme} trackColor={{ false: colors.textDisabled, true: brand.blueAction }} ios_backgroundColor={colors.textDisabled} />}
        />
      </Section>

      <Section title={t('push.title')}>
        <Row
          icon="notifications-outline"
          title={t('push.daily')}
          subtitle={enabled ? t('push.dailyOn', { hour }) : t('push.dailyOff')}
          right={<Switch value={enabled} disabled={busy} onValueChange={toggle} trackColor={{ false: colors.textDisabled, true: brand.blueAction }} ios_backgroundColor={colors.textDisabled} />}
          last={!enabled}
        />
        {enabled && (
          <View style={{ padding: 14, gap: 10 }}>
            <Txt variant="label" muted>
              {t('push.hour')}
            </Txt>
            <Segmented
              value={hour}
              onChange={(h) => updatePreference.mutate({ dailyEnabled: true, sendHour: h, timeZoneId: zone })}
              options={HOURS.map((h) => ({ value: h, label: t('push.hourLabel', { hour: h }) }))}
            />
            {preference && (
              <Txt variant="caption" muted>
                {t('push.devices', { count: preference.activeDevices })}
              </Txt>
            )}
            <Button
              variant="secondary"
              icon="paper-plane-outline"
              title={sendTest.isPending ? t('push.testing') : t('push.test')}
              loading={sendTest.isPending}
              onPress={() => {
                setNotice(null);
                sendTest.mutate(undefined, {
                  onSuccess: (r) => setNotice(r.pushConfigured ? r.message : t('push.notConfigured')),
                  onError: () => setNotice(t('push.error')),
                });
              }}
            />
          </View>
        )}
      </Section>
      <Section title={t('openFinance.section')} footer={t('openFinance.footer')}>
        <Row
          icon="business-outline"
          title={t('openFinance.title')}
          subtitle={
            bank.isError ? t('openFinance.error') : bankConnected ? t('openFinance.connected') : t('openFinance.notConnected')
          }
          last={!bankConnected}
        />
        {!bank.isLoading && !bankConnected && (
          <View style={{ padding: 14 }}>
            <Button
              icon="link-outline"
              title={connectBank.isPending ? t('openFinance.connecting') : t('openFinance.connect')}
              loading={connectBank.isPending}
              disabled={bankBusy}
              onPress={onConnectBank}
            />
          </View>
        )}
        {bankConnected && (
          <View style={{ padding: 14, gap: 10 }}>
            <Button
              variant="secondary"
              icon="sync-outline"
              title={syncBank.isPending ? t('openFinance.syncing') : t('openFinance.sync')}
              loading={syncBank.isPending}
              disabled={bankBusy}
              onPress={onSyncBank}
            />
            <Button variant="ghost" title={t('openFinance.disconnect')} disabled={bankBusy} onPress={onDisconnectBank} />
          </View>
        )}
      </Section>
      <BankPickerSheet visible={bankPickerOpen} onClose={() => setBankPickerOpen(false)} onPick={onPickBank} />
      {notice && (
        <Txt variant="small" muted style={{ marginTop: 12, marginHorizontal: 4 }}>
          {notice}
        </Txt>
      )}
    </Screen>
  );
}
