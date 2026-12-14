import { useState } from 'react';
import { Alert, Switch, TextInput, View } from 'react-native';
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
  useBankConnections,
  useConnectBank,
  useDisconnectBank,
  useSearchBanks,
  useSyncOpenFinance,
} from '@/hooks/useOpenFinance';
import type { BankConnection } from '@/types';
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
  const [bankQuery, setBankQuery] = useState('');
  const connections = useBankConnections();
  const banks = useSearchBanks(bankQuery);
  const connectBank = useConnectBank();
  const syncBank = useSyncOpenFinance();
  const disconnectBank = useDisconnectBank();
  const bankList = connections.data ?? [];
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

  const statusLabel = (status: string) => {
    switch (status.toLowerCase()) {
      case 'connected':
        return t('openFinance.connected');
      case 'error':
        return t('openFinance.connectionError');
      case 'pending':
        return t('openFinance.pending');
      default:
        return t('openFinance.notConnected');
    }
  };

  const onConnectBank = (bankId: string) => {
    setNotice(null);
    connectBank.mutate(bankId, { onError: () => setNotice(t('openFinance.error')) });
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

  const onDisconnectBank = (connection: BankConnection) => {
    Alert.alert(
      t('openFinance.disconnectBankTitle', { name: connection.institutionName }),
      t('openFinance.disconnectMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('openFinance.disconnectConfirm'),
          style: 'destructive',
          onPress: () => {
            setNotice(null);
            disconnectBank.mutate(connection.id, { onError: () => setNotice(t('openFinance.error')) });
          },
        },
      ],
    );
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
        {connections.isError && (
          <Row icon="business-outline" title={t('openFinance.error')} last={false} />
        )}
        {bankList.map((connection) => (
          <Row
            key={connection.id}
            icon="business-outline"
            title={connection.institutionName}
            subtitle={statusLabel(connection.status)}
            onPress={bankBusy ? undefined : () => onDisconnectBank(connection)}
            last={false}
          />
        ))}
        {!connections.isLoading && !connections.isError && bankList.length === 0 && (
          <Row icon="business-outline" title={t('openFinance.notConnected')} last={false} />
        )}
        <View style={{ padding: 14, gap: 10 }}>
          {bankList.length > 0 && (
            <Button
              variant="secondary"
              icon="sync-outline"
              title={syncBank.isPending ? t('openFinance.syncing') : t('openFinance.sync')}
              loading={syncBank.isPending}
              disabled={bankBusy}
              onPress={onSyncBank}
            />
          )}
          <TextInput
            value={bankQuery}
            onChangeText={setBankQuery}
            placeholder={t('openFinance.searchPlaceholder')}
            placeholderTextColor={colors.textDisabled}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!bankBusy}
            accessibilityLabel={t('openFinance.addBank')}
            style={{
              backgroundColor: colors.fill,
              color: colors.text,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 12,
              fontSize: 16,
            }}
          />
          {bankQuery.trim().length >= 2 && banks.isFetching && (
            <Txt variant="small" muted>
              {t('openFinance.searching')}
            </Txt>
          )}
          {banks.data?.map((bank) => (
            <Button
              key={bank.id}
              variant="ghost"
              icon="link-outline"
              title={bank.name}
              loading={connectBank.isPending && connectBank.variables === bank.id}
              disabled={bankBusy}
              onPress={() => onConnectBank(bank.id)}
            />
          ))}
          {bankQuery.trim().length >= 2 && banks.isSuccess && banks.data.length === 0 && (
            <Txt variant="small" muted>
              {t('openFinance.noBanks')}
            </Txt>
          )}
        </View>
      </Section>
      {notice && (
        <Txt variant="small" muted style={{ marginTop: 12, marginHorizontal: 4 }}>
          {notice}
        </Txt>
      )}
    </Screen>
  );
}
