import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeveloperFooter } from '../components/DeveloperFooter';
import type { DifficultyMode } from '../../puzzles';

const MODES: {
  key: DifficultyMode;
  title: string;
  subtitle: string;
  description: string;
}[] = [
  {
    key: 'relax',
    title: 'Relax mode',
    subtitle: 'Take it at your own pace',
    description: 'More numbers to start with. A gentle way to unwind.',
  },
  {
    key: 'challenge',
    title: 'Challenge mode',
    subtitle: 'Put your logic to work',
    description: 'Fewer starting numbers. A tougher puzzle to crack.',
  },
];

export default function HomeScreen() {
  const [expandedSections, setExpandedSections] = useState({
    sudoku: false,
    hanoi: false,
    unblockMe: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((sections) => ({
      ...sections,
      [section]: !sections[section],
    }));
  };

  const startGame = (mode: DifficultyMode) => {
    router.push({ pathname: '/game', params: { mode } });
  };

  const startTowerOfHanoi = () => {
    router.push('/hanoi');
  };

  const startUnblockMe = () => {
    router.push('/unblock-me');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>A LITTLE BRAIN BREAK</Text>
          <Text style={styles.title}>Brain Puzzles</Text>
          <Text style={styles.subtitle}>
            A few quiet minutes. A fresh puzzle. Pick the pace that feels right.
          </Text>
        </View>

        <View style={styles.gameCard}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              expandedSections.sudoku
                ? 'Collapse Mini Sudoku section'
                : 'Expand Mini Sudoku section'
            }
            accessibilityState={{ expanded: expandedSections.sudoku }}
            onPress={() => toggleSection('sudoku')}
            style={styles.cardHeading}
          >
            <View>
              <Text style={styles.gameTitle}>Mini Sudoku</Text>
            </View>
            <View style={styles.sectionHeadingEnd}>
              <Text style={styles.puzzleIcon}>✦</Text>
              <Text style={styles.sectionChevron}>
                {expandedSections.sudoku ? '⌃' : '⌄'}
              </Text>
            </View>
          </Pressable>

          {expandedSections.sudoku && (
            <>
              <Text style={styles.modeHint}>
                Both modes include 4×4, 6×6, and 9×9 puzzles.
              </Text>

              {MODES.map((mode) => (
                <Pressable
                  key={mode.key}
                  accessibilityRole="button"
                  accessibilityLabel={`Start ${mode.title}. ${mode.description}`}
                  onPress={() => startGame(mode.key)}
                  style={({ pressed }) => [
                    styles.modeCard,
                    mode.key === 'challenge' && styles.challengeCard,
                    pressed && styles.pressedCard,
                  ]}
                >
                  <View
                    style={[
                      styles.modeMark,
                      mode.key === 'challenge' && styles.challengeMark,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modeMarkText,
                        mode.key === 'challenge' && styles.challengeMarkText,
                      ]}
                    >
                      {mode.key === 'relax' ? 'R' : 'C'}
                    </Text>
                  </View>
                  <View style={styles.modeCopy}>
                    <Text style={styles.modeTitle}>{mode.title}</Text>
                    <Text style={styles.modeSubtitle}>{mode.subtitle}</Text>
                    <Text style={styles.modeDescription}>
                      {mode.description}
                    </Text>
                  </View>
                  <Text style={styles.modeArrow}>›</Text>
                </Pressable>
              ))}
            </>
          )}
        </View>

        <View style={styles.gameCard}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              expandedSections.hanoi
                ? 'Collapse Tower of Hanoi section'
                : 'Expand Tower of Hanoi section'
            }
            accessibilityState={{ expanded: expandedSections.hanoi }}
            onPress={() => toggleSection('hanoi')}
            style={styles.cardHeading}
          >
            <View>
              <Text style={styles.gameTitle}>Tower of Hanoi</Text>
            </View>
            <View style={styles.sectionHeadingEnd}>
              <Text style={styles.puzzleIcon}>△</Text>
              <Text style={styles.sectionChevron}>
                {expandedSections.hanoi ? '⌃' : '⌄'}
              </Text>
            </View>
          </Pressable>
          {expandedSections.hanoi && (
            <>
              <Text style={styles.towerDescription}>
                A classic puzzle of patience and planning.
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Play Tower of Hanoi"
                onPress={startTowerOfHanoi}
                style={({ pressed }) => [
                  styles.modeCard,
                  pressed && styles.pressedCard,
                ]}
              >
                <View style={styles.modeMark}>
                  <Text style={styles.modeMarkText}>H</Text>
                </View>
                <View style={styles.modeCopy}>
                  <Text style={styles.modeTitle}>Play Tower of Hanoi</Text>
                  <Text style={styles.modeSubtitle}>
                    Choose from 3, 4, or 5 disks
                  </Text>
                </View>
                <Text style={styles.modeArrow}>›</Text>
              </Pressable>
            </>
          )}
        </View>

        <View style={styles.gameCard}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              expandedSections.unblockMe
                ? 'Collapse Unblock Me section'
                : 'Expand Unblock Me section'
            }
            accessibilityState={{ expanded: expandedSections.unblockMe }}
            onPress={() => toggleSection('unblockMe')}
            style={styles.cardHeading}
          >
            <View>
              <Text style={styles.gameTitle}>Unblock Me</Text>
            </View>
            <View style={styles.sectionHeadingEnd}>
              <Text style={styles.puzzleIcon}>⇢</Text>
              <Text style={styles.sectionChevron}>
                {expandedSections.unblockMe ? '⌃' : '⌄'}
              </Text>
            </View>
          </Pressable>
          {expandedSections.unblockMe && (
            <>
              <Text style={styles.towerDescription}>
                Clear the traffic and guide the red car to the exit.
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Play Unblock Me"
                onPress={startUnblockMe}
                style={({ pressed }) => [
                  styles.modeCard,
                  pressed && styles.pressedCard,
                ]}
              >
                <View style={[styles.modeMark, styles.unblockMark]}>
                  <Text style={[styles.modeMarkText, styles.unblockMarkText]}>
                    U
                  </Text>
                </View>
                <View style={styles.modeCopy}>
                  <Text style={styles.modeTitle}>Play Unblock Me</Text>
                  <Text style={styles.modeSubtitle}>3 sliding-block levels</Text>
                </View>
                <Text style={styles.modeArrow}>›</Text>
              </Pressable>
            </>
          )}
        </View>

        <Text style={styles.footer}>
          Take a mindful break with a puzzle or a classic game.
        </Text>
        <DeveloperFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F7F2',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 32,
    paddingBottom: 24,
  },
  header: {
    width: '100%',
    maxWidth: 420,
    marginBottom: 24,
  },
  eyebrow: {
    color: '#66857D',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 10,
  },
  title: {
    color: '#203B38',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitle: {
    color: '#70817C',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8,
  },
  gameCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#1C3B34',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.07,
    shadowRadius: 18,
    elevation: 3,
    marginBottom: 16,
  },
  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 34,
  },
  sectionHeadingEnd: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gameTitle: {
    color: '#294641',
    fontSize: 22,
    fontWeight: '800',
  },
  sectionChevron: {
    color: '#789188',
    fontSize: 25,
    marginLeft: 12,
  },
  puzzleIcon: {
    color: '#E8B866',
    fontSize: 25,
  },
  towerDescription: {
    color: '#87958F',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 5,
  },
  modeHint: {
    color: '#87958F',
    fontSize: 13,
    marginTop: 8,
    marginBottom: 18,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F6F2',
    borderWidth: 1,
    borderColor: '#DFEBE4',
    borderRadius: 18,
    padding: 15,
    marginTop: 10,
  },
  challengeCard: {
    backgroundColor: '#F5F3EC',
    borderColor: '#ECE5D4',
  },
  pressedCard: {
    opacity: 0.76,
  },
  modeMark: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DCEFE7',
    borderRadius: 14,
    marginRight: 13,
  },
  challengeMark: {
    backgroundColor: '#F0E7D1',
  },
  modeMarkText: {
    color: '#287967',
    fontSize: 18,
    fontWeight: '800',
  },
  challengeMarkText: {
    color: '#9A7430',
  },
  unblockMark: {
    backgroundColor: '#F5E3DE',
  },
  unblockMarkText: {
    color: '#B65E52',
  },
  modeCopy: {
    flex: 1,
  },
  modeTitle: {
    color: '#294641',
    fontSize: 16,
    fontWeight: '700',
  },
  modeSubtitle: {
    color: '#58736B',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 3,
  },
  modeDescription: {
    color: '#7C8983',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 5,
  },
  modeArrow: {
    color: '#789188',
    fontSize: 25,
    marginLeft: 8,
  },
  footer: {
    color: '#97A39D',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 22,
  },
});
