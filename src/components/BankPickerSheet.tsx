import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { BankConnector } from '@/api/openFinance';
import { useSearchBanks } from '@/hooks/useOpenFinance';
import { Field, Row, Sheet, Txt } from '@/ui';

const DEBOUNCE_MS = 300;

/** Busca o banco pelo nome e devolve o escolhido. A autorização acontece depois, no próprio banco. */
export function BankPickerSheet({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (bank: BankConnector) => void;
}) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');

  // Espera o usuário parar de digitar antes de consultar o backend.
  useEffect(() => {
    const id = setTimeout(() => setTerm(text), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [text]);

  const banks = useSearchBanks(term);
  const list = banks.data ?? [];
  const tooShort = text.trim().length < 2;

  return (
    <Sheet visible={visible} onClose={onClose} title={t('openFinance.pickerTitle')}>
      <Field
        label={t('openFinance.searchLabel')}
        placeholder={t('openFinance.searchPlaceholder')}
        value={text}
        onChangeText={setText}
        autoCapitalize="words"
        autoCorrect={false}
        autoFocus
      />
      {tooShort && <Txt variant="small" muted>{t('openFinance.searchHint')}</Txt>}
      {!tooShort && banks.isFetching && <ActivityIndicator />}
      {!tooShort && banks.isError && <Txt variant="small" muted>{t('openFinance.error')}</Txt>}
      {!tooShort && !banks.isFetching && !banks.isError && list.length === 0 && (
        <Txt variant="small" muted>{t('openFinance.noResults')}</Txt>
      )}
      {!tooShort &&
        list.map((bank, index) => (
          <Row
            key={bank.id}
            icon="business-outline"
            title={bank.name}
            onPress={() => onPick(bank)}
            last={index === list.length - 1}
          />
        ))}
    </Sheet>
  );
}
