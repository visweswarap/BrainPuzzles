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

type LogoKind = 'sudoku' | 'hanoi' | 'unblock' | 'relax' | 'challenge';

function PuzzleLogo({
  kind,
  mode = false,
}: {
  kind: LogoKind;
  mode?: boolean;
}) {
  return (
    <View
      style={[
        styles.logoBadge,
        mode && styles.modeLogoBadge,
        kind === 'sudoku' && styles.sudokuLogo,
        kind === 'hanoi' && styles.hanoiLogo,
        kind === 'unblock' && styles.unblockLogo,
        kind === 'relax' && styles.relaxLogo,
        kind === 'challenge' && styles.challengeLogo,
      ]}
      importantForAccessibility="no"
    >
      {kind === 'sudoku' && (
        <View style={styles.sudokuGlyph}>
          {Array.from({ length: 9 }, (_, index) => (
            <View
              key={index}
              style={[
                styles.sudokuGlyphCell,
                (index === 0 || index === 4 || index === 8) &&
                  styles.sudokuGlyphAccent,
              ]}
            />
          ))}
        </View>
      )}
      {kind === 'hanoi' && (
        <View style={styles.hanoiGlyph}>
          <View style={styles.hanoiPole} />
          <View style={[styles.hanoiDisk, styles.hanoiDiskWide]} />
          <View style={[styles.hanoiDisk, styles.hanoiDiskMedium]} />
          <View style={[styles.hanoiDisk, styles.hanoiDiskNarrow]} />
        </View>
      )}
      {kind === 'unblock' && <Text style={styles.carGlyph}>🚗</Text>}
      {kind === 'relax' && <Text style={styles.emojiGlyph}>☕</Text>}
      {kind === 'challenge' && <Text style={styles.emojiGlyph}>⚡</Text>}
    </View>
  );
}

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
          <View style={styles.brandRow}>
            <View style={styles.brandLogo}>
              <Text style={styles.brandLogoText}>🧩</Text>
            </View>
            <View style={styles.brandCopy}>
              <Text style={styles.eyebrow}>A LITTLE BRAIN BREAK</Text>
              <Text style={styles.title}>Brain Puzzles</Text>
            </View>
          </View>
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
            <View style={styles.sectionTitleWrap}>
              <PuzzleLogo kind="sudoku" />
              <Text style={styles.gameTitle}>Mini Sudoku</Text>
            </View>
            <View style={styles.sectionHeadingEnd}>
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
                  <PuzzleLogo kind={mode.key} mode />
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
            <View style={styles.sectionTitleWrap}>
              <PuzzleLogo kind="hanoi" />
              <Text style={styles.gameTitle}>Tower of Hanoi</Text>
            </View>
            <View style={styles.sectionHeadingEnd}>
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
                <PuzzleLogo kind="hanoi" mode />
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
            <View style={styles.sectionTitleWrap}>
              <PuzzleLogo kind="unblock" />
              <Text style={styles.gameTitle}>Unblock Me</Text>
            </View>
            <View style={styles.sectionHeadingEnd}>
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
                <PuzzleLogo kind="unblock" mode />
                <View style={styles.modeCopy}>
                  <Text style={styles.modeTitle}>Play Unblock Me</Text>
                  <Text style={styles.modeSubtitle}>
                    Fresh puzzles with 4–6 obstacles
                  </Text>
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
    backgroundColor: '#F8F3E9',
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
    marginBottom: 22,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandLogo: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5F0E7',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#D5E5D8',
    marginRight: 14,
  },
  brandLogoText: {
    fontSize: 28,
  },
  brandCopy: {
    flex: 1,
  },
  eyebrow: {
    color: '#66857D',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 5,
  },
  title: {
    color: '#203B38',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitle: {
    color: '#70817C',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 12,
  },
  gameCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFEFB',
    borderColor: '#E9DFCE',
    borderWidth: 1,
    borderRadius: 22,
    padding: 17,
    shadowColor: '#705B3A',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
    marginBottom: 16,
  },
  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
  },
  sectionTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionHeadingEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 34,
    height: 34,
    backgroundColor: '#F5F0E7',
    borderRadius: 12,
  },
  logoBadge: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 12,
  },
  modeLogoBadge: {
    width: 46,
    height: 46,
    borderRadius: 15,
    marginRight: 13,
  },
  sudokuLogo: {
    backgroundColor: '#E7F2E9',
    borderColor: '#D4E7D7',
  },
  hanoiLogo: {
    backgroundColor: '#FFF0D7',
    borderColor: '#F0DDB9',
  },
  unblockLogo: {
    backgroundColor: '#FBE6DD',
    borderColor: '#F0D4C7',
  },
  relaxLogo: {
    backgroundColor: '#DFEFE2',
    borderColor: '#CDE2D1',
  },
  challengeLogo: {
    backgroundColor: '#F8EBD6',
    borderColor: '#EEDBB9',
  },
  sudokuGlyph: {
    width: 22,
    height: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  sudokuGlyphCell: {
    width: 5,
    height: 5,
    borderRadius: 1,
    backgroundColor: '#9BBDA2',
  },
  sudokuGlyphAccent: {
    backgroundColor: '#4C8060',
  },
  hanoiGlyph: {
    width: 26,
    height: 30,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  hanoiPole: {
    position: 'absolute',
    bottom: 3,
    width: 3,
    height: 24,
    borderRadius: 2,
    backgroundColor: '#B27A34',
  },
  hanoiDisk: {
    height: 5,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FFF7E9',
  },
  hanoiDiskWide: {
    width: 24,
    backgroundColor: '#BF7C32',
  },
  hanoiDiskMedium: {
    width: 17,
    backgroundColor: '#DA9E4E',
  },
  hanoiDiskNarrow: {
    width: 10,
    backgroundColor: '#EABD70',
  },
  carGlyph: {
    fontSize: 24,
  },
  emojiGlyph: {
    fontSize: 23,
  },
  gameTitle: {
    color: '#294641',
    fontSize: 19,
    fontWeight: '800',
  },
  sectionChevron: {
    color: '#718379',
    fontSize: 22,
  },
  towerDescription: {
    color: '#87958F',
    fontSize: 13,
    lineHeight: 18,
    marginLeft: 60,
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
    backgroundColor: '#F1F7F1',
    borderWidth: 1,
    borderColor: '#E0EADF',
    borderRadius: 17,
    padding: 12,
    marginTop: 10,
  },
  challengeCard: {
    backgroundColor: '#FBF4E9',
    borderColor: '#EFE2CB',
  },
  pressedCard: {
    opacity: 0.76,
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
