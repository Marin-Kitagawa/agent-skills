import { mount, signal, Text, View } from "nsh";
import { LineIcon, TrashIcon, XIcon } from "../../tsx/line.ts";
import { DuotoneIcon, Heart } from "../../tsx/duotone.ts";
import { BookmarkIcon, FolderPlus, LayeredIcon } from "../../tsx/layered.ts";

function App() {
  const hovered = signal(false);
  const saved = signal(false);
  const closed = signal(false);
  return (
    <View>
      <View onMouseEnter={() => hovered.set(true)} onMouseLeave={() => hovered.set(false)}>
        <Text>Row</Text>
        <LineIcon icon={closed() ? XIcon : TrashIcon} variant="line-duo" strokeWidth={1.5} hover={hovered()} label="Line" />
      </View>
      <Text onPress={() => closed.set(true)}>Close</Text>
      <DuotoneIcon icon={Heart} size={32} color="#e11d48" label="Two-tone" />
      <LayeredIcon icon={FolderPlus} variant="soft" semanticBadge label="Layered" />
      <Text onPress={() => saved.set(!saved())}>Save</Text>
      <LayeredIcon icon={BookmarkIcon} active={saved()} label="Saved" />
    </View>
  );
}

mount(() => <App />);
