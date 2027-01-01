import { useState, type ReactNode } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { KubaiMotionArea, type KubaiIconComponent, type KubaiLineIconComponent } from 'kubai-icons-react-native';
import Folder from 'kubai-icons-react-native/duotone/icons/folder';
import Bell from 'kubai-icons-react-native/duotone/icons/bell';
import Wifi from 'kubai-icons-react-native/line/icons/wifi';
// Every icon, for the gallery only.
import * as duotone from 'kubai-icons-react-native/duotone';
import * as line from 'kubai-icons-react-native/line';

const INDIGO = '#5A76F2', INK = '#1B2233', FAINT = '#E4E8F0';

type AnyIcon = KubaiIconComponent | KubaiLineIconComponent;
// Each icon is exported twice, as Folder and FolderIcon; the gallery shows it once.
const list = (icons: object) => (Object.entries(icons) as [string, AnyIcon][]).filter(([name]) => !name.endsWith('Icon') && !name.startsWith('Kubai') && name !== 'createKubaiIcon');
const STYLES = { 'Two-tone': list(duotone), Line: list(line) };
type StyleName = keyof typeof STYLES;

export default function App() {
  const [style, setStyle] = useState<StyleName>('Two-tone');
  const [query, setQuery] = useState('');
  const wanted = query.replace(/[^a-z0-9]/gi, '').toLowerCase();
  const found = STYLES[style].filter(([name]) => name.toLowerCase().includes(wanted));
  return (
    <View style={styles.app}>
      <Examples />
      <View style={styles.bar}>
        {(Object.keys(STYLES) as StyleName[]).map((name) => (
          <Pressable key={name} onPress={() => setStyle(name)}>
            <Text style={{ color: name === style ? INDIGO : INK }}>{name}</Text>
          </Pressable>
        ))}
        <TextInput style={styles.search} value={query} onChangeText={setQuery} placeholder="Search" autoCapitalize="none" autoCorrect={false} />
        <Text style={styles.text}>{found.length} icons</Text>
      </View>
      <FlatList
        data={found}
        key={style}
        keyExtractor={([name]) => name}
        numColumns={4}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item: [name, Icon] }) => (
          <KubaiMotionArea style={styles.cell}>
            <Icon size={32} color={style === 'Line' ? INK : INDIGO} />
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
          </KubaiMotionArea>
        )}
      />
    </View>
  );
}

/** The ways to play an icon. */
function Examples() {
  const [unread, setUnread] = useState(0);
  const [searching, setSearching] = useState(false);
  return (
    <View style={styles.examples}>
      {/* Plays when any part of the button is tapped. */}
      <KubaiMotionArea>
        <Button label="Open"><Folder color={INDIGO} /></Button>
      </KubaiMotionArea>
      {/* Plays once each time the value changes. */}
      <Button label={`Unread: ${unread}`} onPress={() => setUnread((n) => n + 1)}><Bell color={INDIGO} trigger={unread} /></Button>
      {/* Plays for as long as the state is true. */}
      <Button label={searching ? 'Searching…' : 'Search for networks'} onPress={() => setSearching((v) => !v)}><Wifi color={INK} active={searching} /></Button>
    </View>
  );
}

function Button({ label, onPress, children }: { label: string; onPress?: () => void; children: ReactNode }) {
  return (
    <Pressable style={styles.button} onPress={onPress} accessibilityRole="button">
      {children}
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#FFFFFF', paddingTop: 64 },
  examples: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, padding: 20 },
  button: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: FAINT, borderRadius: 12 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingBottom: 12 },
  search: { flex: 1, backgroundColor: FAINT, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, color: INK },
  text: { color: INK },
  cell: { width: '25%', alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 4 },
  name: { color: INK, fontSize: 11 }
});
