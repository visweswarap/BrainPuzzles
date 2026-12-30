import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeveloperFooter } from '../components/DeveloperFooter';
import { PuzzleSuccess } from '../components/PuzzleSuccess';

type PegId = 0 | 1 | 2;
type Towers = [number[], number[], number[]];

const PEGS: PegId[] = [0, 1, 2];
const DISK_COUNTS = [3, 4, 5, 6, 7];
const DISK_COLORS = [
  '#7CA997',
  '#588D7A',
  '#D6AF61',
  '#D18461',
  '#AD6E75',
  '#547CA8',
  '#8068A8',
];

const createTowers = (diskCount: number): Towers => [
  Array.from({ length: diskCount }, (_, index) => diskCount - index),
  [],
  [],
];

export default function HanoiScreen() {
  const [diskCount, setDiskCount] = useState(3);
  const [towers, setTowers] = useState<Towers>(() => createTowers(3));
  const [selectedPeg, setSelectedPeg] = useState<PegId | null>(null);
  const [moveCount, setMoveCount] = useState(0);
  const [message, setMessage] = useState(
    'Tap a peg to pick up its top disk.',
  );
  const isSolved = towers[2].length === diskCount;

  const resetGame = () => {
    setTowers(createTowers(diskCount));
    setSelectedPeg(null);
    setMoveCount(0);
    setMessage('Stack reset. Move all disks to the last peg.');
  };

  const chooseDiskCount = (count: number) => {
    setDiskCount(count);
    setTowers(createTowers(count));
    setSelectedPeg(null);
    setMoveCount(0);
    setMessage(`${count} disks ready. Tap a peg to begin.`);
  };

  const pressPeg = (pegId: PegId) => {
    if (isSolved) {
      return;
    }

    if (selectedPeg === null) {
      if (towers[pegId].length === 0) {
        setMessage('That peg is empty. Choose a peg with a disk.');
        return;
      }

      setSelectedPeg(pegId);
      setMessage('Now choose a destination peg.');
      return;
    }

    if (selectedPeg === pegId) {
      setSelectedPeg(null);
      setMessage('Selection cleared. Tap a peg to pick up a disk.');
      return;
    }

    const source = towers[selectedPeg];
    const destination = towers[pegId];
    const movingDisk = source[source.length - 1];
    const destinationTop = destination[destination.length - 1];

    if (movingDisk === undefined) {
      setSelectedPeg(null);
      setMessage('Choose a peg with a disk.');
      return;
    }

    if (destinationTop !== undefined && movingDisk > destinationTop) {
      setMessage('A larger disk cannot be placed on a smaller disk.');
      return;
    }

    const nextTowers: Towers = [
      [...towers[0]],
      [...towers[1]],
      [...towers[2]],
    ];
    nextTowers[selectedPeg].pop();
    nextTowers[pegId].push(movingDisk);

    const nextMoveCount = moveCount + 1;
    setTowers(nextTowers);
    setSelectedPeg(null);
    setMoveCount(nextMoveCount);
    setMessage(
      nextTowers[2].length === diskCount
        ? `Puzzle solved in ${nextMoveCount} moves!`
        : 'Disk moved. Choose another peg.',
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Return to home"
          onPress={() => router.replace('/')}
          style={({ pressed }) => [
            styles.homeButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.homeButtonText}>‹ Home</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.title}>Tower of Hanoi</Text>
          <Text style={styles.subtitle}>
            Move the full stack to the last peg, one disk at a time. Never place
            a larger disk on a smaller one.
          </Text>
        </View>

        <View style={styles.gameCard}>
          <Text style={styles.controlLabel}>DISKS</Text>
          <View style={styles.diskOptions}>
            {DISK_COUNTS.map((count) => (
              <Pressable
                key={count}
                accessibilityRole="radio"
                accessibilityLabel={`${count} disks${
                  count === 7 ? ', extreme challenge' : ''
                }`}
                accessibilityState={{ selected: diskCount === count }}
                onPress={() => chooseDiskCount(count)}
                style={({ pressed }) => [
                  styles.diskOption,
                  diskCount === count && styles.diskOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.diskOptionText,
                    diskCount === count && styles.diskOptionTextSelected,
                  ]}
                >
                  {count}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.challengeHint}>7 DISKS = EXTREME CHALLENGE</Text>

          <View style={styles.board}>
            {PEGS.map((pegId) => {
              const pile = towers[pegId];
              const topDisk = pile[pile.length - 1];
              const isSelected = selectedPeg === pegId;
              const pegName = `Peg ${pegId + 1}`;

              return (
                <Pressable
                  key={pegId}
                  accessibilityRole="button"
                  accessibilityLabel={`${pegName}, ${
                    pile.length === 0
                      ? 'empty'
                      : `${pile.length} disks, top disk size ${topDisk}`
                  }`}
                  accessibilityHint={
                    selectedPeg === null
                      ? 'Select the top disk on this peg.'
                      : isSelected
                        ? 'Clear the current selection.'
                        : 'Move the selected disk here if the move is allowed.'
                  }
                  accessibilityState={{
                    disabled: isSolved,
                    selected: isSelected,
                  }}
                  disabled={isSolved}
                  onPress={() => pressPeg(pegId)}
                  style={({ pressed }) => [
                    styles.peg,
                    isSelected && styles.pegSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.stackArea}>
                    <View style={styles.pole} />
                    <View style={styles.diskPile}>
                      {[...pile].reverse().map((disk) => (
                        <View
                          key={disk}
                          style={[
                            styles.disk,
                            {
                              backgroundColor: DISK_COLORS[disk - 1],
                              width: `${33 + (disk - 1) * 11}%`,
                              height: Math.min(24, 160 / diskCount),
                            },
                          ]}
                        >
                          <Text style={styles.diskNumber}>{disk}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  <View style={styles.pegBase} />
                  <Text style={styles.pegLabel}>{pegName.toUpperCase()}</Text>
                </Pressable>
              );
            })}
          </View>

          {isSolved ? (
            <PuzzleSuccess detail={message} />
          ) : (
            <Text accessibilityLiveRegion="polite" style={styles.message}>
              {message}
            </Text>
          )}

          <View style={styles.scoreRow}>
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>{moveCount}</Text>
              <Text style={styles.scoreLabel}>MOVES</Text>
            </View>
            <View style={styles.scoreDivider} />
            <View style={styles.scoreItem}>
              <Text style={styles.scoreValue}>
                {2 ** diskCount - 1}
              </Text>
              <Text style={styles.scoreLabel}>MINIMUM</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Restart puzzle"
            onPress={resetGame}
            style={({ pressed }) => [
              styles.resetButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.resetButtonText}>Start over</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          {isSolved
            ? 'Nice work. Try another disk count!'
            : 'The fewest possible moves double with each new disk.'}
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
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 28,
  },
  homeButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  homeButtonText: {
    color: '#58736B',
    fontSize: 15,
    fontWeight: '700',
  },
  header: {
    width: '100%',
    maxWidth: 420,
    marginTop: 12,
    marginBottom: 20,
  },
  title: {
    color: '#203B38',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#70817C',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  gameCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    shadowColor: '#1C3B34',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.07,
    shadowRadius: 18,
    elevation: 3,
  },
  controlLabel: {
    color: '#91A19B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  diskOptions: {
    flexDirection: 'row',
    marginTop: 9,
    marginBottom: 14,
  },
  diskOption: {
    width: 40,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F0F6F2',
    marginRight: 5,
  },
  diskOptionSelected: {
    backgroundColor: '#DCEFE7',
    borderWidth: 1,
    borderColor: '#BFDCCF',
  },
  diskOptionText: {
    color: '#58736B',
    fontSize: 15,
    fontWeight: '700',
  },
  diskOptionTextSelected: {
    color: '#287967',
  },
  challengeHint: {
    color: '#91A19B',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: -7,
    marginBottom: 13,
  },
  board: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  peg: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 14,
    paddingTop: 8,
    paddingBottom: 7,
  },
  pegSelected: {
    backgroundColor: '#F0F6F2',
  },
  stackArea: {
    width: '100%',
    height: 174,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  pole: {
    position: 'absolute',
    bottom: 3,
    left: '50%',
    width: 5,
    height: 150,
    borderRadius: 3,
    backgroundColor: '#D5DED8',
    transform: [{ translateX: -2.5 }],
  },
  diskPile: {
    width: '100%',
    height: 160,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  disk: {
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  diskNumber: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  pegBase: {
    width: '92%',
    height: 6,
    borderRadius: 4,
    backgroundColor: '#A8B8AF',
  },
  pegLabel: {
    color: '#70817C',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 8,
  },
  message: {
    color: '#58736B',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 12,
    minHeight: 38,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  scoreItem: {
    alignItems: 'center',
    minWidth: 82,
  },
  scoreValue: {
    color: '#294641',
    fontSize: 21,
    fontWeight: '800',
  },
  scoreLabel: {
    color: '#91A19B',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 2,
  },
  scoreDivider: {
    width: 1,
    height: 34,
    backgroundColor: '#E4EBE6',
    marginHorizontal: 12,
  },
  resetButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F6F2',
    borderRadius: 14,
  },
  resetButtonText: {
    color: '#426A5F',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.74,
  },
  footer: {
    color: '#97A39D',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 18,
  },
});
