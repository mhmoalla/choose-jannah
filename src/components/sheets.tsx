import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  activities,
  dhikrPhrases,
  flowersPerDay,
  journalQuestion,
  LAND_SIZE,
  timesForTree,
  type ActivityId,
  type CarePage,
  type FlameDay,
  type Habit,
  type Plant,
} from '@/sample-data';
import { addMinutes, finishFocus, flameCount, flameLit, grewText, nextDay, openLand, setHabit, useStore, type FocusTarget } from '@/state';
import { colors, fonts, themes } from '@/theme';
import { Icon } from './icon';
import { PlantPicture } from './plant-picture';
import { Sheet } from './sheet';
import { Chip, PrimaryButton, QuietButton, Stepper, Txt } from './ui';

/** Shows whichever sheet is open. */
export function Sheets() {
  const { sheet } = useStore();
  switch (sheet?.name) {
    case 'howto':
      return <HowToSheet />;
    case 'flame':
      return <FlameSheet />;
    case 'landFull':
      return <LandFullSheet land={sheet.land} />;
    case 'activity':
      return <ActivitySheet first={sheet.id ?? 'walking'} />;
    case 'focus':
      return <FocusSheet target={sheet.target} />;
    case 'dhikr':
      return <DhikrSheet />;
    case 'habit':
      return <HabitSheet page={sheet.page} />;
    case 'removeHabit':
      return <RemoveHabitSheet habit={sheet.habit} />;
    case 'journal':
      return <JournalSheet page={sheet.page} />;
    default:
      return null;
  }
}

const ways: { plant: Plant; title: string; how: string }[] = [
  { plant: 'flower', title: 'Flower', how: `Tick a habit (up to ${flowersPerDay} flowers a day) or write in your journal. Three good things in one day add a pink one` },
  { plant: 'bush', title: 'Bush', how: 'Reach your movement, water or sleep goal' },
  {
    plant: 'tree',
    title: 'Tree',
    how: `Every ${timesForTree}th time you do a habit, all five prayers, or your first focus session of the day`,
  },
];

function HowToSheet() {
  const { closeSheet } = useStore();
  const go = (href: '/soul' | '/health') => {
    closeSheet();
    router.navigate(href);
  };
  return (
    <Sheet title="Grow more plants" onClose={closeSheet}>
      <View style={styles.padded}>
        {ways.map(({ plant, title, how }, i) => (
          <View key={plant} style={[styles.way, i > 0 && styles.divider]}>
            <PlantPicture plant={plant} style={styles.wayPicture} />
            <View style={styles.grow}>
              <Txt style={styles.wayTitle}>{title}</Txt>
              <Txt style={styles.small}>{how}</Txt>
            </View>
          </View>
        ))}
        <Txt style={styles.meaning}>
          This garden is a picture of your effort, not a measure of your reward. The real Jannah is by Allah’s mercy.
        </Txt>
      </View>
      <View style={styles.pair}>
        <View style={styles.grow}>
          <PrimaryButton theme="health" label="Health" onPress={() => go('/health')} />
        </View>
        <View style={styles.grow}>
          <PrimaryButton theme="soul" label="Soul" onPress={() => go('/soul')} />
        </View>
      </View>
    </Sheet>
  );
}

const dayNames: Record<FlameDay, string> = { lit: 'Lit', warm: 'Warm', paused: 'Paused', out: '' };

function FlameSheet() {
  const { day, update, closeSheet } = useStore();
  const count = flameCount(day);
  const lit = flameLit(day);
  const dots = [
    ...day.flame.week.map((how) => ({ lit: how === 'lit', name: dayNames[how] })),
    { lit, name: 'Today' },
  ];
  return (
    <Sheet title={`${count} ${count === 1 ? 'day' : 'days'}`} onClose={closeSheet}>
      <View style={[styles.padded, styles.week]}>
        {dots.map((dot, i) => (
          <View key={i} accessible accessibilityLabel={`${dot.name || 'No tick'}${dot.lit && dot.name === 'Today' ? ', lit' : ''}`} style={styles.weekDay}>
            <View style={[styles.dot, dot.lit && styles.dotLit]}>
              {dot.lit && (
                <View style={styles.dotFlame}>
                  <Icon name="flame" />
                </View>
              )}
            </View>
            <Txt numberOfLines={1} style={styles.dotName}>
              {dot.name}
            </Txt>
          </View>
        ))}
      </View>
      <Txt style={[styles.padded, styles.small]}>
        {count === 0
          ? 'Light it again today.'
          : 'Tick one good thing a day to keep your flame lit. Miss a day? Hudhud keeps it warm, once a week.'}
      </Txt>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          update(nextDay);
          closeSheet();
          router.navigate('/');
        }}
        style={({ pressed }) => [styles.demo, pressed && { opacity: 0.6 }]}>
        <Txt style={styles.demoLabel}>Demo: skip to tomorrow</Txt>
        <Txt style={styles.demoNote}>Clears today’s ticks. Your garden stays.</Txt>
      </Pressable>
    </Sheet>
  );
}

function LandFullSheet({ land }: { land: number }) {
  const { update, closeSheet } = useStore();
  return (
    <Sheet title={`Garden ${land} is full!`} onClose={closeSheet}>
      <View style={styles.party}>
        <PlantPicture plant="flower" style={styles.wayPicture} />
        <PlantPicture plant="tree" style={styles.partyTree} />
        <PlantPicture plant="bush" style={styles.wayPicture} />
      </View>
      <Txt style={[styles.small, styles.center]}>{LAND_SIZE} plants, one good day at a time.</Txt>
      <PrimaryButton
        theme="jannah"
        icon="btnsprout"
        label={`Open Garden ${land + 1}`}
        onPress={() => {
          update(openLand);
          closeSheet();
        }}
      />
    </Sheet>
  );
}

function ActivitySheet({ first }: { first: ActivityId }) {
  const { update, closeSheet } = useStore();
  const [id, setId] = useState<ActivityId>(first);
  const [minutes, setMinutes] = useState(10);
  return (
    <Sheet title="Log activity" onClose={closeSheet}>
      <View accessibilityRole="radiogroup" style={[styles.padded, styles.chips]}>
        {activities.map((activity) => (
          <View key={activity.id} style={styles.half}>
            <Chip {...activity} selected={activity.id === id} theme="health" onPress={() => setId(activity.id)} />
          </View>
        ))}
      </View>
      <View style={styles.center}>
        <Stepper
          label="minutes"
          value={`${minutes} min`}
          theme="health"
          onLess={minutes > 5 ? () => setMinutes(minutes - 5) : undefined}
          onMore={minutes < 180 ? () => setMinutes(minutes + 5) : undefined}
        />
      </View>
      <PrimaryButton
        theme="health"
        icon="plus"
        label={`Add ${minutes} min`}
        onPress={() => {
          update(addMinutes(id, minutes));
          closeSheet();
        }}
      />
    </Sheet>
  );
}

// 1 minute is only there to try the timer out. Take it away before release.
const DEMO_LENGTH = 1;
const sessionLengths = [DEMO_LENGTH, 10, 20, 30];

const clock = (ms: number) => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

function FocusSheet({ target }: { target: FocusTarget }) {
  const { day, update, closeSheet } = useStore();
  const [minutes, setMinutes] = useState(10);
  const [phase, setPhase] = useState<'choose' | 'running' | 'stopped' | 'finished'>('choose');
  const [elapsed, setElapsed] = useState(0);
  // Only the first session of the day grows a tree. Known before the session starts.
  const [growsTree, setGrowsTree] = useState(!('focus' in day.grown));
  const total = minutes * 60_000;

  useEffect(() => {
    if (phase !== 'running') return;
    // Counted from the start time, so a slow or paused timer never loses minutes.
    const startedAt = Date.now();
    const timer = setInterval(() => {
      const passed = Date.now() - startedAt;
      setElapsed(Math.min(passed, total));
      if (passed < total) return;
      clearInterval(timer);
      setPhase('finished');
      update(finishFocus(target, minutes));
    }, 250);
    return () => clearInterval(timer);
  }, [phase, total, minutes, target, update]);

  const start = () => {
    setGrowsTree(!('focus' in day.grown));
    setElapsed(0);
    setPhase('running');
  };
  const plantIt = () => {
    closeSheet();
    router.navigate('/');
  };
  const running = phase === 'running';
  const finished = phase === 'finished';
  const alreadyGrown = 'Today’s focus tree is already grown. This time still counts.';
  const note = {
    choose: growsTree ? 'Stay with it until the end and a tree grows.' : alreadyGrown,
    running: growsTree ? 'Your tree is growing.' : 'Keep going. This time still counts.',
    stopped: 'Nothing is lost. Start again when you’re ready.',
    finished: growsTree ? `${grewText(day.news?.plants ?? ['tree'])}. Well done.` : alreadyGrown,
  }[phase];

  return (
    <Sheet title={target.label} onClose={running ? undefined : closeSheet}>
      <View style={styles.treeBox}>
        <PlantPicture plant="tree" style={[styles.tree, { transform: [{ scale: 0.3 + 0.7 * (elapsed / total) }] }]} />
      </View>
      {!finished && (
        <Txt accessibilityRole="timer" style={styles.big}>
          {clock(total - (running ? elapsed : 0))}
        </Txt>
      )}
      <Txt aria-live="polite" style={[styles.padded, styles.small, styles.center]}>
        {note}
      </Txt>
      {(phase === 'choose' || phase === 'stopped') && (
        <View accessibilityRole="radiogroup" style={[styles.padded, styles.chips]}>
          {sessionLengths.map((length) => (
            <View key={length} style={styles.grow}>
              <Chip
                label={length === DEMO_LENGTH ? 'Demo' : `${length} min`}
                selected={length === minutes}
                theme="jannah"
                onPress={() => setMinutes(length)}
              />
            </View>
          ))}
        </View>
      )}
      {running && (
        <QuietButton
          label="End session"
          onPress={() => {
            setPhase('stopped');
            setElapsed(0);
          }}
        />
      )}
      {finished && growsTree && <PrimaryButton theme="jannah" icon="btnsprout" label="Plant my tree" onPress={plantIt} />}
      {finished && !growsTree && <PrimaryButton theme="jannah" label="Done" onPress={closeSheet} />}
      {!running && !finished && (
        <PrimaryButton
          theme="jannah"
          icon="btnsprout"
          label={phase === 'choose' ? 'Start focus' : 'Start again'}
          onPress={start}
        />
      )}
    </Sheet>
  );
}

function DhikrSheet() {
  const { day, update, closeSheet } = useStore();
  const [phrase, setPhrase] = useState<(typeof dhikrPhrases)[number]>(dhikrPhrases[0]);
  const { label, round } = phrase;
  const count = day.dhikr[label] ?? 0;
  const inRound = count === 0 ? 0 : ((count - 1) % round) + 1;
  return (
    <Sheet title="Dhikr" onClose={closeSheet}>
      <View accessibilityRole="radiogroup" style={[styles.padded, styles.chips]}>
        {dhikrPhrases.map((other) => (
          <Chip
            key={other.label}
            label={other.label}
            selected={other.label === label}
            theme="soul"
            onPress={() => setPhrase(other)}
          />
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Count ${label}`}
        onPress={() =>
          update((now) => {
            const next = (now.dhikr[label] ?? 0) + 1;
            return {
              dhikr: { ...now.dhikr, [label]: next },
              ...(next >= round ? setHabit('dhikr', true)(now) : null),
            };
          })
        }
        style={({ pressed }) => [styles.counter, pressed && styles.counterPressed]}>
        <Txt aria-live="polite" style={styles.counterNumber}>
          {inRound}
        </Txt>
        <Txt style={styles.counterGoal}>of {round}</Txt>
      </Pressable>
      <Txt style={[styles.small, styles.center]}>Say it, then tap.</Txt>
      <PrimaryButton
        theme="soul"
        label="Done"
        onPress={() => {
          if (Object.values(day.dhikr).some((n) => n > 0)) update(setHabit('dhikr', true));
          closeSheet();
        }}
      />
    </Sheet>
  );
}

function HabitSheet({ page }: { page: CarePage }) {
  const { update, closeSheet } = useStore();
  const [label, setLabel] = useState('');
  const name = label.trim();
  const add = () => {
    if (!name) return;
    const habit: Habit = { id: `own-${Date.now()}`, page, icon: 'sprout', label: name, done: false, times: 0, custom: true };
    update((day) => ({ habits: [...day.habits, habit] }));
    closeSheet();
  };
  return (
    <Sheet title="Add a habit" onClose={closeSheet}>
      <Txt style={[styles.padded, styles.small]}>Name something good you want to do.</Txt>
      <TextInput
        autoFocus
        accessibilityLabel="Habit name"
        placeholder={page === 'soul' ? 'Call my parents' : 'Take the stairs'}
        placeholderTextColor={colors.muted}
        maxLength={30}
        value={label}
        onChangeText={setLabel}
        onSubmitEditing={add}
        returnKeyType="done"
        style={styles.input}
      />
      <PrimaryButton theme={page} icon="plus" label="Add habit" disabled={!name} onPress={add} />
    </Sheet>
  );
}

function RemoveHabitSheet({ habit }: { habit: Habit }) {
  const { update, closeSheet } = useStore();
  return (
    <Sheet title="Remove this habit?" onClose={closeSheet}>
      <Txt style={[styles.padded, styles.question]}>{habit.label}</Txt>
      <PrimaryButton theme={habit.page} label="Keep" onPress={closeSheet} />
      <QuietButton
        label="Remove"
        color={colors.badge}
        onPress={() => {
          update((day) => ({ habits: day.habits.filter(({ id }) => id !== habit.id) }));
          closeSheet();
        }}
      />
    </Sheet>
  );
}

function JournalSheet({ page }: { page: CarePage }) {
  const { update, closeSheet } = useStore();
  const [text, setText] = useState('');
  const note = text.trim();
  return (
    <Sheet title="Journal" onClose={closeSheet}>
      <Txt style={[styles.padded, styles.question]}>{journalQuestion[page]}</Txt>
      <TextInput
        multiline
        autoFocus
        accessibilityLabel={journalQuestion[page]}
        value={text}
        onChangeText={setText}
        style={[styles.input, styles.inputTall]}
      />
      <PrimaryButton
        theme={page}
        icon="pencil"
        label="Save note"
        disabled={!note}
        onPress={() => {
          update((now) => ({ journal: [{ day: now.number, page, text: note }, ...now.journal] }));
          closeSheet();
        }}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  padded: { paddingHorizontal: 20 },
  grow: { flex: 1 },
  center: { alignItems: 'center', textAlign: 'center' },
  small: { fontSize: 18, lineHeight: 26, color: colors.muted },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },
  way: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  wayPicture: { width: 62, height: 54 },
  wayTitle: { fontSize: 23, lineHeight: 32, color: colors.ink },
  meaning: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: themes.jannah.soft,
    fontSize: 17,
    lineHeight: 24,
    color: themes.jannah.onSoft,
  },
  pair: { flexDirection: 'row' },
  week: { flexDirection: 'row' },
  weekDay: { flex: 1, alignItems: 'center', gap: 4 },
  dot: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: colors.divider, alignItems: 'center', justifyContent: 'center' },
  dotLit: { borderColor: themes.health.soft, backgroundColor: themes.health.soft },
  dotFlame: { transform: [{ scale: 0.75 }] },
  dotName: { fontSize: 14, lineHeight: 20, color: colors.muted },
  demo: { alignSelf: 'center', alignItems: 'center', minHeight: 58, justifyContent: 'center', paddingHorizontal: 20 },
  demoLabel: { fontSize: 20, lineHeight: 28, color: themes.jannah.edge },
  demoNote: { fontSize: 16, lineHeight: 22, color: colors.muted },
  party: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  partyTree: { width: 130, height: 114 },
  question: { fontSize: 21, lineHeight: 30 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  half: { flexBasis: '46%', flexGrow: 1 },
  treeBox: { alignItems: 'center' },
  tree: { width: 150, height: 130, transformOrigin: 'bottom' },
  big: { textAlign: 'center', fontSize: 54, lineHeight: 66, color: colors.ink, fontFamily: fonts.extraBold, fontVariant: ['tabular-nums'] },
  counter: {
    alignSelf: 'center',
    width: 190,
    height: 190,
    borderRadius: 95,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: themes.soul.soft,
    borderWidth: 8,
    borderColor: themes.soul.main,
  },
  counterPressed: { transform: [{ scale: 0.96 }] },
  counterNumber: { fontSize: 72, lineHeight: 82, color: themes.soul.onSoft, fontFamily: fonts.extraBold },
  counterGoal: { fontSize: 20, lineHeight: 26, color: themes.soul.onSoft },
  input: {
    marginHorizontal: 20,
    minHeight: 56,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.ring,
    outlineColor: themes.jannah.main,
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.text,
  },
  inputTall: { minHeight: 130, textAlignVertical: 'top' },
});
