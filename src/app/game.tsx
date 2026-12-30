import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeveloperFooter } from '../components/DeveloperFooter';
import { PuzzleSuccess } from '../components/PuzzleSuccess';
import { generatePuzzle } from '../../puzzles';
import type {
  Board,
  DifficultyMode,
  Puzzle,
  PuzzleSize,
} from '../../puzzles';

type CellPosition = { row: number; column: number };
type UndoMove = {
  row: number;
  column: number;
  previousValue: number | null;
};

const findFirstEmptyCell = (board: Board): CellPosition => {
  for (let row = 0; row < board.length; row += 1) {
    const column = board[row].indexOf(null);
    if (column !== -1) {
      return { row, column };
    }
  }

  return { row: 0, column: 0 };
};

const getConflictingCells = (
  board: Board,
  boxRows: number,
  boxColumns: number,
): Set<number> => {
  const size = board.length;
  const conflicts = new Set<number>();

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const value = board[row][column];
      if (value === null) {
        continue;
      }

      for (let otherRow = row; otherRow < size; otherRow += 1) {
        const firstOtherColumn = otherRow === row ? column + 1 : 0;
        for (
          let otherColumn = firstOtherColumn;
          otherColumn < size;
          otherColumn += 1
        ) {
          if (board[otherRow][otherColumn] !== value) {
            continue;
          }

          const sameBox =
            Math.floor(row / boxRows) === Math.floor(otherRow / boxRows) &&
            Math.floor(column / boxColumns) ===
              Math.floor(otherColumn / boxColumns);
          if (row === otherRow || column === otherColumn || sameBox) {
            conflicts.add(row * size + column);
            conflicts.add(otherRow * size + otherColumn);
          }
        }
      }
    }
  }

  return conflicts;
};

export default function GameScreen() {
  const searchParams = useLocalSearchParams<{ mode?: string }>();
  const difficultyMode: DifficultyMode =
    searchParams.mode === 'challenge' ? 'challenge' : 'relax';
  const [puzzleSize, setPuzzleSize] = useState<PuzzleSize>(4);
  const [puzzles, setPuzzles] = useState<Record<PuzzleSize, Puzzle>>(() => ({
    4: generatePuzzle(4, difficultyMode),
    6: generatePuzzle(6, difficultyMode),
    9: generatePuzzle(9, difficultyMode),
  }));
  const [boards, setBoards] = useState<Record<PuzzleSize, Board>>(() => ({
    4: puzzles[4].board.map((row) => [...row]),
    6: puzzles[6].board.map((row) => [...row]),
    9: puzzles[9].board.map((row) => [...row]),
  }));
  const [selectedCells, setSelectedCells] = useState<
    Record<PuzzleSize, CellPosition>
  >({
    4: findFirstEmptyCell(puzzles[4].board),
    6: findFirstEmptyCell(puzzles[6].board),
    9: findFirstEmptyCell(puzzles[9].board),
  });
  const [moveHistory, setMoveHistory] = useState<
    Record<PuzzleSize, UndoMove[]>
  >({
    4: [],
    6: [],
    9: [],
  });
  const [message, setMessage] = useState('Tap an empty square, then choose a number.');
  const [isHelpVisible, setIsHelpVisible] = useState(false);

  const puzzle = puzzles[puzzleSize];
  const board = boards[puzzleSize];
  const selectedCell = selectedCells[puzzleSize];
  const conflictingCells = getConflictingCells(
    board,
    puzzle.boxRows,
    puzzle.boxColumns,
  );
  const hasConflicts = conflictingCells.size > 0;
  const isComplete = board.every((row) => row.every((value) => value !== null));
  const isSolved =
    isComplete &&
    !hasConflicts &&
    board.every((row, rowIndex) =>
      row.every(
        (value, columnIndex) =>
          value === puzzle.solution[rowIndex][columnIndex],
      ),
    );
  const canUndo = moveHistory[puzzleSize].length > 0;

  const updateBoard = (nextBoard: Board) => {
    setBoards((currentBoards) => ({
      ...currentBoards,
      [puzzleSize]: nextBoard,
    }));
  };

  const enterNumber = (value: number) => {
    if (puzzle.board[selectedCell.row][selectedCell.column] !== null) {
      return;
    }
    if (board[selectedCell.row][selectedCell.column] === value) {
      return;
    }

    setMoveHistory((currentHistory) => ({
      ...currentHistory,
      [puzzleSize]: [
        ...currentHistory[puzzleSize],
        {
          row: selectedCell.row,
          column: selectedCell.column,
          previousValue: board[selectedCell.row][selectedCell.column],
        },
      ],
    }));

    const nextBoard = board.map((row) => [...row]);
    nextBoard[selectedCell.row][selectedCell.column] = value;
    updateBoard(nextBoard);
    setMessage('Number added. Keep going!');
  };

  const undoLastMove = () => {
    const history = moveHistory[puzzleSize];
    const previousMove = history[history.length - 1];
    if (!previousMove) {
      return;
    }

    const nextBoard = board.map((row) => [...row]);
    nextBoard[previousMove.row][previousMove.column] =
      previousMove.previousValue;
    updateBoard(nextBoard);
    setMoveHistory((currentHistory) => ({
      ...currentHistory,
      [puzzleSize]: history.slice(0, -1),
    }));
    setSelectedCells((currentSelectedCells) => ({
      ...currentSelectedCells,
      [puzzleSize]: {
        row: previousMove.row,
        column: previousMove.column,
      },
    }));
    setMessage('Last move undone.');
  };

  const resetPuzzle = () => {
    const startingBoard = puzzle.board.map((row) => [...row]);
    setBoards((currentBoards) => ({
      ...currentBoards,
      [puzzleSize]: startingBoard,
    }));
    setSelectedCells((currentSelectedCells) => ({
      ...currentSelectedCells,
      [puzzleSize]: findFirstEmptyCell(startingBoard),
    }));
    setMoveHistory((currentHistory) => ({
      ...currentHistory,
      [puzzleSize]: [],
    }));
    setMessage('Puzzle reset. You’ve got this!');
  };

  const startNewPuzzle = () => {
    const nextPuzzle = generatePuzzle(puzzleSize, difficultyMode);
    const nextBoard = nextPuzzle.board.map((row) => [...row]);
    setPuzzles((currentPuzzles) => ({
      ...currentPuzzles,
      [puzzleSize]: nextPuzzle,
    }));
    setBoards((currentBoards) => ({
      ...currentBoards,
      [puzzleSize]: nextBoard,
    }));
    setSelectedCells((currentSelectedCells) => ({
      ...currentSelectedCells,
      [puzzleSize]: findFirstEmptyCell(nextBoard),
    }));
    setMoveHistory((currentHistory) => ({
      ...currentHistory,
      [puzzleSize]: [],
    }));
    setMessage('A new puzzle is ready. Good luck!');
  };

  const switchPuzzleSize = (size: PuzzleSize) => {
    setPuzzleSize(size);
    setMessage('Tap an empty square, then choose a number.');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Home"
            onPress={() => router.replace('/')}
            style={styles.homeButton}
          >
            <Text style={styles.homeButtonText}>‹ Home</Text>
          </Pressable>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Mini Sudoku</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="How to play"
              onPress={() => setIsHelpVisible(true)}
              style={styles.helpButton}
            >
              <Text style={styles.helpButtonText}>?</Text>
            </Pressable>
          </View>
          <Text style={styles.eyebrow}>A LITTLE BRAIN BREAK</Text>
        </View>

        <View style={styles.gameCard}>
          <View style={styles.sizeSelector} accessibilityLabel="Choose puzzle size">
            {([4, 6, 9] as const).map((size) => (
              <Pressable
                key={size}
                accessibilityRole="button"
                accessibilityLabel={`${size} by ${size} Sudoku`}
                accessibilityState={{ selected: puzzleSize === size }}
                onPress={() => switchPuzzleSize(size)}
                style={[
                  styles.sizeOption,
                  puzzleSize === size && styles.activeSizeOption,
                ]}
              >
                <Text
                  style={[
                    styles.sizeOptionText,
                    puzzleSize === size && styles.activeSizeOptionText,
                  ]}
                >
                  {size} × {size}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.grid} accessibilityLabel={`${puzzleSize} by ${puzzleSize} Sudoku puzzle`}>
            {board.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {row.map((value, columnIndex) => {
                  const isGiven = puzzle.board[rowIndex][columnIndex] !== null;
                  const isSelected =
                    selectedCell.row === rowIndex &&
                    selectedCell.column === columnIndex;
                  const isConflicting = conflictingCells.has(
                    rowIndex * puzzleSize + columnIndex,
                  );
                  const isBoxRightEdge =
                    (columnIndex + 1) % puzzle.boxColumns === 0 &&
                    columnIndex < puzzleSize - 1;
                  const isBoxBottomEdge =
                    (rowIndex + 1) % puzzle.boxRows === 0 &&
                    rowIndex < puzzleSize - 1;

                  return (
                    <Pressable
                      key={columnIndex}
                      accessibilityRole="button"
                      accessibilityLabel={`Row ${rowIndex + 1}, column ${columnIndex + 1}${
                        value === null ? ', empty' : `, ${value}`
                      }${isGiven ? ', fixed' : ''}${
                        isConflicting ? ', conflicting' : ''
                      }`}
                      accessibilityState={{ selected: isSelected, disabled: isGiven }}
                      disabled={isGiven}
                      onPress={() =>
                        setSelectedCells((currentSelectedCells) => ({
                          ...currentSelectedCells,
                          [puzzleSize]: { row: rowIndex, column: columnIndex },
                        }))
                      }
                      style={[
                        styles.cell,
                        isBoxRightEdge && styles.boxRightEdge,
                        isBoxBottomEdge && styles.boxBottomEdge,
                        isSelected && styles.selectedCell,
                        isConflicting && styles.conflictingCell,
                      ]}
                    >
                      <Text
                        style={[
                          styles.cellText,
                          puzzleSize === 6 && styles.smallCellText,
                          puzzleSize === 9 && styles.extraSmallCellText,
                          isConflicting
                            ? styles.conflictingText
                            : isGiven
                              ? styles.givenText
                              : styles.enteredText,
                        ]}
                      >
                        {value ?? ''}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>

          {isSolved ? (
            <View style={styles.successSpacing}>
              <PuzzleSuccess detail="You solved the puzzle." />
            </View>
          ) : (
            <Text style={[styles.message, hasConflicts && styles.conflictMessage]}>
              {hasConflicts ? 'Conflicting numbers are highlighted.' : message}
            </Text>
          )}

          <View style={styles.numberPad}>
            {Array.from({ length: puzzleSize }, (_, index) => index + 1).map(
              (number) => (
                <Pressable
                  key={number}
                  accessibilityRole="button"
                  accessibilityLabel={`Enter ${number}`}
                  onPress={() => enterNumber(number)}
                  style={({ pressed }) => [
                    styles.numberButton,
                    puzzleSize === 4
                      ? styles.fourByFourNumberButton
                      : styles.threeColumnNumberButton,
                    pressed && styles.pressedButton,
                  ]}
                >
                  <Text style={styles.numberButtonText}>{number}</Text>
                </Pressable>
              ),
            )}
          </View>

          <View style={styles.keypadFooter}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Undo last move"
              accessibilityState={{ disabled: !canUndo }}
              disabled={!canUndo}
              onPress={undoLastMove}
              style={({ pressed }) => [
                styles.undoButton,
                !canUndo && styles.disabledButton,
                pressed && styles.pressedButton,
              ]}
            >
              <Text style={styles.undoButtonText}>Undo</Text>
            </Pressable>
          </View>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={resetPuzzle}
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressedButton,
              ]}
            >
              <Text style={styles.secondaryButtonText}>Start over</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={startNewPuzzle}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressedButton,
              ]}
            >
              <Text style={styles.primaryButtonText}>New puzzle</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.footer}>Take your time. Every puzzle is a fresh start.</Text>
        <DeveloperFooter />
      </ScrollView>
      <Modal
        visible={isHelpVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsHelpVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.helpDialog}>
            <View style={styles.helpHeader}>
              <Text style={styles.helpTitle}>How to play</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close instructions"
                onPress={() => setIsHelpVisible(false)}
                style={styles.closeHelpButton}
              >
                <Text style={styles.closeHelpButtonText}>×</Text>
              </Pressable>
            </View>
            <Text style={styles.helpText}>
              Fill every row, column, and {puzzle.boxRows}×{puzzle.boxColumns}{' '}
              box with numbers 1–{puzzleSize}. No number can repeat in a row,
              column, or box.
            </Text>
            <Text style={styles.helpText}>
              Tap an empty square, then choose a number. Use Undo to take back
              your last move.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsHelpVisible(false)}
              style={styles.gotItButton}
            >
              <Text style={styles.gotItButtonText}>Got it</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
    paddingTop: 24,
    paddingBottom: 20,
  },
  header: {
    width: '100%',
    maxWidth: 420,
    marginBottom: 12,
  },
  homeButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingRight: 12,
    marginBottom: 12,
  },
  homeButtonText: {
    color: '#66857D',
    fontSize: 14,
    fontWeight: '700',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  helpButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF3EF',
    borderRadius: 19,
  },
  helpButtonText: {
    color: '#287967',
    fontSize: 20,
    fontWeight: '700',
  },
  eyebrow: {
    color: '#66857D',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    color: '#203B38',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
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
  },
  sizeSelector: {
    flexDirection: 'row',
    gap: 8,
    padding: 4,
    backgroundColor: '#F3F5F2',
    borderRadius: 13,
    marginBottom: 18,
  },
  sizeOption: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  activeSizeOption: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#1C3B34',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  sizeOptionText: {
    color: '#75847E',
    fontSize: 14,
    fontWeight: '600',
  },
  activeSizeOptionText: {
    color: '#287967',
    fontWeight: '700',
  },
  grid: {
    width: '100%',
    aspectRatio: 1,
    maxWidth: 360,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#A8B9B2',
    borderRadius: 10,
  },
  gridRow: {
    flex: 1,
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#DCE4DF',
  },
  boxRightEdge: {
    borderRightWidth: 3,
    borderRightColor: '#91A9A0',
  },
  boxBottomEdge: {
    borderBottomWidth: 3,
    borderBottomColor: '#91A9A0',
  },
  selectedCell: {
    backgroundColor: '#DFF1EB',
  },
  conflictingCell: {
    backgroundColor: '#FCE4E1',
  },
  cellText: {
    fontSize: 26,
    fontWeight: '600',
  },
  smallCellText: {
    fontSize: 20,
  },
  extraSmallCellText: {
    fontSize: 15,
  },
  givenText: {
    color: '#294641',
  },
  enteredText: {
    color: '#258574',
  },
  conflictingText: {
    color: '#B5473D',
  },
  message: {
    minHeight: 38,
    color: '#75847E',
    fontSize: 13,
    textAlign: 'center',
    textAlignVertical: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  conflictMessage: {
    color: '#B5473D',
    fontWeight: '700',
  },
  successSpacing: {
    marginBottom: 8,
  },
  numberPad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  numberButton: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF3EF',
    borderRadius: 13,
  },
  fourByFourNumberButton: {
    width: '22%',
  },
  threeColumnNumberButton: {
    width: '31%',
  },
  numberButtonText: {
    color: '#287967',
    fontSize: 20,
    fontWeight: '700',
  },
  keypadFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  undoButton: {
    minHeight: 40,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F1',
    borderRadius: 12,
  },
  undoButtonText: {
    color: '#65736D',
    fontSize: 13,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.45,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  primaryButton: {
    flex: 1.2,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2D7568',
    borderRadius: 14,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F5F2',
    borderRadius: 14,
  },
  secondaryButtonText: {
    color: '#61736C',
    fontSize: 14,
    fontWeight: '600',
  },
  pressedButton: {
    opacity: 0.72,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(24, 43, 39, 0.45)',
  },
  helpDialog: {
    width: '100%',
    maxWidth: 360,
    padding: 22,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
  },
  helpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  helpTitle: {
    color: '#203B38',
    fontSize: 22,
    fontWeight: '800',
  },
  closeHelpButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F5F2',
    borderRadius: 18,
  },
  closeHelpButtonText: {
    color: '#61736C',
    fontSize: 24,
    lineHeight: 28,
  },
  helpText: {
    color: '#70817C',
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 12,
  },
  gotItButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2D7568',
    borderRadius: 14,
    marginTop: 4,
  },
  gotItButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    color: '#97A39D',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 18,
  },
});
