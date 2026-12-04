import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '@/components/localization/LocalizedNative';
import { useLanguage } from '@/context/LanguageContext';
import { FARM_COUNTRIES } from '@/constants/farmCountries';

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default function FarmCountryPicker({ value, onChange }: { value?: string | null; onChange: (code: string) => void }) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const countryNames = useMemo(() => {
    const names = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames([language], { type: 'region' }) : undefined;
    return Object.entries(FARM_COUNTRIES).map(([code, fallback]) => ({ code, label: names?.of(code) ?? fallback }))
      .sort((a, b) => a.label.localeCompare(b.label, language));
  }, [language]);
  const shown = countryNames.filter(({ label, code }) => normalize(label).includes(normalize(search.trim())) || code.toLowerCase() === search.trim().toLowerCase());
  const heading = language === 'en' ? 'Choose your country' : language === 'es' ? 'Elige tu país' : 'Selecione seu país';
  return <>
    <Pressable accessibilityRole="button" style={styles.field} onPress={() => { setSearch(''); setOpen(true); }}>
      <Text localize={false} style={styles.label}>{countryNames.find((item) => item.code === value)?.label ?? heading}</Text>
      <Text style={styles.label}>▾</Text>
    </Pressable>
    <Modal visible={open} animationType="fade" transparent onRequestClose={() => setOpen(false)}>
      <View style={styles.backdrop}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text localize={false} style={styles.label}>{heading}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => setOpen(false)}>
              <Text style={styles.label}>✕</Text>
            </Pressable>
          </View>
          <TextInput value={search} onChangeText={setSearch} placeholder={language === 'en' ? 'Search' : 'Buscar'} placeholderTextColor="#8fa6ba" style={styles.input} />
          <FlatList data={shown} keyExtractor={(item) => item.code} keyboardShouldPersistTaps="handled" renderItem={({ item }) => (
            <Pressable style={styles.row} onPress={() => { setOpen(false); onChange(item.code); }}>
              <Text localize={false} style={styles.label}>{item.label}</Text>
            </Pressable>
          )} />
        </View>
      </View>
    </Modal>
  </>;
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 12, paddingVertical: 10, borderColor: '#416885', borderWidth: 1, backgroundColor: '#10243b' },
  label: { color: '#edf6ff', fontSize: 14 },
  backdrop: { flex: 1, backgroundColor: '#0009', alignItems: 'center', justifyContent: 'center', padding: 18 },
  panel: { width: '100%', maxWidth: 360, height: '68%', padding: 14, backgroundColor: '#10243b', borderColor: '#416885', borderWidth: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  input: { padding: 8, marginBottom: 7, color: '#edf6ff', backgroundColor: '#071727' },
  row: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#294358' },
});
