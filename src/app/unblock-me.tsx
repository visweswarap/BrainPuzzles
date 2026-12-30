import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  type PanResponderInstance,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeveloperFooter } from '../components/DeveloperFooter';
import { PuzzleSuccess } from '../components/PuzzleSuccess';
import {
  BOARD_SIZE,
  isLevelSolved,
  movePiece,
  UNBLOCK_LEVELS,
} from '../games/unblock-me';
import type {
  PieceDirection,
  SlidingPiece,
} from '../games/unblock-me';

const PIECE_COLORS = [
  ['#743A08', '#D77A10', '#F6B63F', '#D97A0D', '#713407'],
  ['#82400A', '#E38A16', '#FFC14A', '#E08410', '#783907'],
  ['#6D3507', '#CC6E0A', '#F3A92E', '#D3760D', '#6D3205'],
  ['#80400B', '#DF8011', '#F7B742', '#D87A0D', '#713608'],
  ['#713709', '#D6780E', '#F4AF38', '#D8790D', '#703307'],
] as const;

const getPieceColors = (piece: SlidingPiece) =>
  piece.isTarget
    ? (['#95130E', '#E32218', '#FF4A32', '#D31C15', '#8D100B'] as const)
    : PIECE_COLORS[
        (piece.id.charCodeAt(piece.id.length - 1) - 'a'.charCodeAt(0)) %
          PIECE_COLORS.length
      ];

function AnimatedSlidingPiece({
  piece,
  pieces,
  cellSize,
  isSelected,
  isSolved,
  onSelect,
  onDrop,
}: {
  piece: SlidingPiece;
  pieces: SlidingPiece[];
  cellSize: number;
  isSelected: boolean;
  isSolved: boolean;
  onSelect: (pieceId: string) => void;
  onDrop: (pieces: SlidingPiece[], steps: number) => void;
}) {
  const [translateX] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(0));
  const isFirstLayout = useRef(true);
  const reduceMotion = useReducedMotion();
  const drag = useRef<{
    pieces: SlidingPiece[];
    nextPieces: SlidingPiece[];
    startRow: number;
    startColumn: number;
    steps: number;
    moved: boolean;
  } | null>(null);
  const [panHandlers, setPanHandlers] = useState<
    PanResponderInstance['panHandlers']
  >(() => PanResponder.create({}).panHandlers);
  const colors = getPieceColors(piece);
  const width = Math.max(
    0,
    (piece.orientation === 'horizontal' ? piece.length : 1) * cellSize - 5,
  );
  const height = Math.max(
    0,
    (piece.orientation === 'vertical' ? piece.length : 1) * cellSize - 5,
  );

  useEffect(() => {
    if (cellSize <= 0) {
      return;
    }

    const nextX = piece.column * cellSize;
    const nextY = piece.row * cellSize;
    const duration = isFirstLayout.current || reduceMotion ? 0 : 210;
    const xAnimation = Animated.timing(translateX, {
      toValue: nextX,
      duration,
      useNativeDriver: false,
    });
    const yAnimation = Animated.timing(translateY, {
      toValue: nextY,
      duration,
      useNativeDriver: false,
    });
    xAnimation.start();
    yAnimation.start();
    isFirstLayout.current = false;

    return () => {
      xAnimation.stop();
      yAnimation.stop();
    };
  }, [cellSize, piece.column, piece.row, reduceMotion, translateX, translateY]);

  useEffect(() => {
    const panResponder = PanResponder.create({
          onStartShouldSetPanResponder: () => !isSolved,
          onMoveShouldSetPanResponder: () => !isSolved,
          onPanResponderGrant: () => {
            drag.current = {
              pieces,
              nextPieces: pieces,
              startRow: piece.row,
              startColumn: piece.column,
              steps: 0,
              moved: false,
            };
            onSelect(piece.id);
          },
          onPanResponderMove: (_, gestureState) => {
            const session = drag.current;
            if (!session || cellSize <= 0) {
              return;
            }

            const offset =
              piece.orientation === 'horizontal'
                ? gestureState.dx
                : gestureState.dy;
            if (Math.abs(offset) > 7) {
              session.moved = true;
            }

            const requestedSteps = Math.round(offset / cellSize);
            const direction: PieceDirection =
              piece.orientation === 'horizontal'
                ? requestedSteps < 0
                  ? 'left'
                  : 'right'
                : requestedSteps < 0
                  ? 'up'
                  : 'down';
            let nextPieces = session.pieces;
            let movedSteps = 0;
            for (
              let step = 0;
              step < Math.min(Math.abs(requestedSteps), BOARD_SIZE);
              step += 1
            ) {
              const candidate = movePiece(
                nextPieces,
                piece.id,
                direction,
              );
              if (!candidate) {
                break;
              }
              nextPieces = candidate;
              movedSteps += 1;
            }

            session.nextPieces = nextPieces;
            session.steps = movedSteps;
            const movedPiece = nextPieces.find(
              (candidate) => candidate.id === piece.id,
            );
            if (movedPiece) {
              translateX.setValue(movedPiece.column * cellSize);
              translateY.setValue(movedPiece.row * cellSize);
            }
          },
          onPanResponderRelease: () => {
            const session = drag.current;
            drag.current = null;
            if (!session) {
              return;
            }

            if (session.moved && session.steps > 0) {
              onDrop(session.nextPieces, session.steps);
              return;
            }

            if (session.steps === 0) {
              Animated.parallel([
                Animated.timing(translateX, {
                  toValue: session.startColumn * cellSize,
                  duration: reduceMotion ? 0 : 140,
                  useNativeDriver: false,
                }),
                Animated.timing(translateY, {
                  toValue: session.startRow * cellSize,
                  duration: reduceMotion ? 0 : 140,
                  useNativeDriver: false,
                }),
              ]).start();
            }
          },
          onPanResponderTerminate: () => {
            const session = drag.current;
            drag.current = null;
            if (!session) {
              return;
            }

            Animated.parallel([
              Animated.timing(translateX, {
                toValue: session.startColumn * cellSize,
                duration: reduceMotion ? 0 : 140,
                useNativeDriver: false,
              }),
              Animated.timing(translateY, {
                toValue: session.startRow * cellSize,
                duration: reduceMotion ? 0 : 140,
                useNativeDriver: false,
              }),
            ]).start();
          },
          onPanResponderTerminationRequest: () => false,
    });
    setPanHandlers(panResponder.panHandlers);
  }, [
      cellSize,
      isSolved,
      onDrop,
      onSelect,
      piece,
      pieces,
      reduceMotion,
      translateX,
      translateY,
  ]);

  return (
    <Animated.View
      style={[
        styles.animatedPiece,
        { width, height, zIndex: isSelected ? 2 : 1 },
        { transform: [{ translateX }, { translateY }] },
      ]}
      {...panHandlers}
      accessibilityRole="button"
      accessibilityLabel={`${piece.name}, ${piece.orientation}`}
      accessibilityHint="Drag along the track to move this brick."
      accessibilityActions={
        piece.orientation === 'horizontal'
          ? [
              { name: 'moveLeft', label: `Move ${piece.name} left` },
              { name: 'moveRight', label: `Move ${piece.name} right` },
            ]
          : [
              { name: 'moveUp', label: `Move ${piece.name} up` },
              { name: 'moveDown', label: `Move ${piece.name} down` },
            ]
      }
      onAccessibilityAction={(event) => {
        const actionToDirection: Record<string, PieceDirection> = {
          moveLeft: 'left',
          moveRight: 'right',
          moveUp: 'up',
          moveDown: 'down',
        };
        const direction = actionToDirection[event.nativeEvent.actionName];
        if (!direction || isSolved) {
          return;
        }

        const nextPieces = movePiece(
          pieces,
          piece.id,
          direction,
        );
        if (nextPieces) {
          onDrop(nextPieces, 1);
        }
      }}
      accessibilityState={{ disabled: isSolved, selected: isSelected }}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[
          styles.woodPiece,
          piece.orientation === 'horizontal'
            ? styles.horizontalPiece
            : styles.verticalPiece,
          isSelected && styles.selectedPiece,
        ]}
      >
        <View style={styles.pieceHighlight} />
        {[0, 1, 2, 3].map((line) => (
          <View
            key={line}
            style={[
              styles.woodGrain,
              piece.orientation === 'horizontal'
                ? { top: `${25 + line * 15}%` }
                : { left: `${24 + line * 15}%` },
              line % 2 === 0 ? styles.lightGrain : styles.darkGrain,
              piece.orientation === 'horizontal'
                ? styles.horizontalGrain
                : styles.verticalGrain,
            ]}
          />
        ))}
        <Text
          numberOfLines={1}
          style={[
            styles.pieceLabel,
            piece.isTarget && styles.targetPieceLabel,
          ]}
        >
          {piece.isTarget ? '★' : piece.name.split(' ')[0].toUpperCase()}
        </Text>
      </LinearGradient>
    </Animated.View>
  );
}

export default function UnblockMeScreen() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [pieces, setPieces] = useState(() =>
    UNBLOCK_LEVELS[0].pieces.map((piece) => ({ ...piece })),
  );
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [moveCount, setMoveCount] = useState(0);
  const [cellSize, setCellSize] = useState(0);
  const isSolved = isLevelSolved(pieces);
  const selectedPiece =
    pieces.find((piece) => piece.id === selectedPieceId) ?? null;

  const selectPiece = useCallback((pieceId: string) => {
    setSelectedPieceId(pieceId);
  }, []);

  const selectLevel = (nextLevelIndex: number) => {
    setLevelIndex(nextLevelIndex);
    setPieces(
      UNBLOCK_LEVELS[nextLevelIndex].pieces.map((piece) => ({ ...piece })),
    );
    setSelectedPieceId(null);
    setMoveCount(0);
  };

  const resetLevel = () => {
    setPieces(
      UNBLOCK_LEVELS[levelIndex].pieces.map((piece) => ({ ...piece })),
    );
    setSelectedPieceId(null);
    setMoveCount(0);
  };

  const finishDrag = useCallback(
    (nextPieces: SlidingPiece[], steps: number) => {
      if (steps <= 0 || isSolved) {
        return;
      }

      setPieces(nextPieces);
      setMoveCount((count) => count + steps);
    },
    [isSolved],
  );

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
          <Text style={styles.title}>Unblock Me</Text>
          <Text style={styles.subtitle}>
            Slide the red car to the exit. Move each brick only along its
            direction to clear the way.
          </Text>
        </View>

        <View style={styles.gameCard}>
          <Text style={styles.controlLabel}>CHOOSE A LEVEL</Text>
          <View style={styles.levelOptions}>
            {UNBLOCK_LEVELS.map((level, index) => (
              <Pressable
                key={level.name}
                accessibilityRole="radio"
                accessibilityLabel={`Level ${index + 1}: ${level.name}`}
                accessibilityState={{ selected: levelIndex === index }}
                onPress={() => selectLevel(index)}
                style={({ pressed }) => [
                  styles.levelOption,
                  levelIndex === index && styles.levelOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.levelOptionText,
                    levelIndex === index && styles.levelOptionTextSelected,
                  ]}
                >
                  {index + 1}
                </Text>
              </Pressable>
            ))}
            <Text style={styles.levelName}>
              {UNBLOCK_LEVELS[levelIndex].name}
            </Text>
          </View>

          <View style={styles.exitLabelContainer}>
            <Text style={styles.exitLabel}>EXIT →</Text>
          </View>
          <LinearGradient
            colors={['#D78916', '#FFD35B', '#F4AB28', '#B66B0C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.woodFrame}
          >
            <View style={styles.boardBezel}>
              <View
                accessibilityLabel="Six by six sliding-block puzzle board"
                onLayout={({ nativeEvent }) => {
                  const nextCellSize =
                    nativeEvent.layout.width / BOARD_SIZE;
                  setCellSize((current) =>
                    Math.abs(current - nextCellSize) > 0.1
                      ? nextCellSize
                      : current,
                  );
                }}
                style={styles.playfield}
              >
                {Array.from({ length: BOARD_SIZE * BOARD_SIZE }, (_, index) => {
                  const row = Math.floor(index / BOARD_SIZE);
                  return (
                    <View
                      key={index}
                      pointerEvents="none"
                      style={[
                        styles.gridCell,
                        row === 2 && styles.exitLaneCell,
                      ]}
                    />
                  );
                })}
                {pieces.map((piece) => (
                  <AnimatedSlidingPiece
                    key={`${levelIndex}-${piece.id}`}
                    piece={piece}
                    cellSize={cellSize}
                    isSelected={piece.id === selectedPieceId}
                    isSolved={isSolved}
                    pieces={pieces}
                    onSelect={selectPiece}
                    onDrop={finishDrag}
                  />
                ))}
              </View>
            </View>
          </LinearGradient>

          {isSolved ? (
            <PuzzleSuccess detail={`You cleared ${UNBLOCK_LEVELS[levelIndex].name}.`} />
          ) : (
            <Text
              accessibilityLiveRegion="polite"
              style={styles.instruction}
            >
              {selectedPiece
                ? `Drag ${selectedPiece.name} along its track.`
                : 'Drag a brick along its track to clear the way.'}
            </Text>
          )}

          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>MOVES</Text>
            <Text style={styles.scoreValue}>{moveCount}</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Restart this level"
            onPress={resetLevel}
            style={({ pressed }) => [
              styles.resetButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.resetButtonText}>Restart level</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Drag bricks along their tracks. Screen-reader users can move a brick
          with its accessibility actions.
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
  levelOptions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 9,
    marginBottom: 8,
  },
  levelOption: {
    width: 38,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F0F6F2',
    marginRight: 8,
  },
  levelOptionSelected: {
    backgroundColor: '#DCEFE7',
    borderWidth: 1,
    borderColor: '#BFDCCF',
  },
  levelOptionText: {
    color: '#58736B',
    fontSize: 14,
    fontWeight: '700',
  },
  levelOptionTextSelected: {
    color: '#287967',
  },
  levelName: {
    color: '#58736B',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 4,
  },
  exitLabelContainer: {
    alignItems: 'flex-end',
    marginTop: 4,
    marginBottom: 5,
    paddingRight: 3,
  },
  exitLabel: {
    color: '#CE7568',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  woodFrame: {
    width: '100%',
    aspectRatio: 1,
    padding: 9,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#FFE79A',
    shadowColor: '#4B2808',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 9,
    elevation: 8,
  },
  boardBezel: {
    flex: 1,
    padding: 6,
    borderRadius: 18,
    backgroundColor: '#493018',
    borderWidth: 2,
    borderColor: '#6A481F',
  },
  playfield: {
    flex: 1,
    position: 'relative',
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
    borderRadius: 9,
    backgroundColor: '#76501F',
  },
  gridCell: {
    width: `${100 / BOARD_SIZE}%`,
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: 'rgba(42, 25, 9, 0.36)',
    backgroundColor: '#795323',
  },
  exitLaneCell: {
    backgroundColor: '#93642B',
  },
  animatedPiece: {
    position: 'absolute',
    left: 2.5,
    top: 2.5,
    shadowColor: '#160C03',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.48,
    shadowRadius: 4,
    elevation: 7,
  },
  woodPiece: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 222, 151, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalPiece: {
    borderRadius: 10,
  },
  verticalPiece: {
    borderRadius: 10,
  },
  selectedPiece: {
    borderWidth: 2,
    borderColor: '#FFF2C7',
  },
  pieceHighlight: {
    position: 'absolute',
    top: 2,
    left: 5,
    right: 5,
    height: 2,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 244, 194, 0.75)',
  },
  woodGrain: {
    position: 'absolute',
  },
  horizontalGrain: {
    left: 3,
    right: 3,
    height: 1,
  },
  verticalGrain: {
    top: 3,
    bottom: 3,
    width: 1,
  },
  lightGrain: {
    backgroundColor: 'rgba(255, 231, 160, 0.2)',
  },
  darkGrain: {
    backgroundColor: 'rgba(91, 39, 3, 0.16)',
  },
  pieceLabel: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
    textAlign: 'center',
    textShadowColor: 'rgba(67, 29, 5, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  targetPieceLabel: {
    fontSize: 9,
    letterSpacing: 0.5,
  },
  instruction: {
    color: '#58736B',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 14,
    minHeight: 20,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 14,
  },
  scoreLabel: {
    color: '#91A19B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginRight: 8,
  },
  scoreValue: {
    color: '#294641',
    fontSize: 18,
    fontWeight: '800',
  },
  resetButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F6F2',
    borderRadius: 14,
    marginTop: 14,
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
