import { Pressable, StyleSheet, View } from 'react-native';

import { journalQuestion, type CarePage } from '@/sample-data';
import { useStore } from '@/state';
import { colors, themes } from '@/theme';
import { GrowHint } from './grow-hint';
import { Icon } from './icon';
import { SectionHeading, Txt } from './ui';

const daysAgo = (days: number) => (days === 1 ? 'Yesterday' : `${days} days ago`);

/** The notes of one page, newest first, and a way to write the next one. */
export function JournalSection({ page }: { page: CarePage }) {
  const { day, openSheet } = useStore();
  const notes = day.journal.filter((note) => note.page === page);
  const today = notes.filter((note) => note.day === day.number).length;
  const { soft, onSoft } = themes[page];
  return (
    <View>
      <SectionHeading title="Journal" value={today > 0 ? `${today} today` : ''} />
      <GrowHint plant="flower" text={today > 0 ? 'Today’s note grew a flower.' : 'Write one note and a flower grows.'} />
      <Pressable
        accessibilityRole="button"
        onPress={() => openSheet({ name: 'journal', page })}
        style={({ pressed }) => [styles.write, { backgroundColor: soft }, pressed && { opacity: 0.7 }]}>
        <Icon name="pencil" color={onSoft} />
        <Txt style={[styles.question, { color: onSoft }]}>{journalQuestion[page]}</Txt>
      </Pressable>
      {notes.map((note, i) => (
        <View key={notes.length - i} style={[styles.note, i > 0 && styles.divider]}>
          {note.day < day.number && <Txt style={styles.when}>{daysAgo(day.number - note.day)}</Txt>}
          <Txt style={styles.text}>{note.text}</Txt>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  write: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: 16, borderRadius: 18 },
  question: { flex: 1, fontSize: 19, lineHeight: 26 },
  note: { paddingVertical: 10, paddingHorizontal: 4 },
  when: { fontSize: 16, lineHeight: 20, color: colors.muted },
  text: { fontSize: 19, lineHeight: 27 },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },
});
