export type CellValue = number | null;
export type Board = CellValue[][];
export type PuzzleSize = 4 | 6 | 9;
export type DifficultyMode = 'relax' | 'challenge';

export type Puzzle = {
  board: Board;
  solution: number[][];
  boxRows: number;
  boxColumns: number;
};

const DIMENSIONS: Record<
  PuzzleSize,
  { boxRows: number; boxColumns: number }
> = {
  4: { boxRows: 2, boxColumns: 2 },
  6: { boxRows: 2, boxColumns: 3 },
  9: { boxRows: 3, boxColumns: 3 },
};

const TARGET_EMPTY_CELLS: Record<
  PuzzleSize,
  Record<DifficultyMode, number>
> = {
  4: { relax: 5, challenge: 10 },
  6: { relax: 14, challenge: 24 },
  9: { relax: 32, challenge: 48 },
};

const shuffle = <T,>(items: T[]): T[] => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }
  return shuffled;
};

const createSolution = (
  size: PuzzleSize,
  boxRows: number,
  boxColumns: number,
): number[][] => {
  const bands = shuffle(
    Array.from({ length: size / boxRows }, (_, index) => index),
  );
  const rowOrder = bands.flatMap((band) =>
    shuffle(Array.from({ length: boxRows }, (_, index) => index)).map(
      (row) => band * boxRows + row,
    ),
  );
  const stacks = shuffle(
    Array.from({ length: size / boxColumns }, (_, index) => index),
  );
  const columnOrder = stacks.flatMap((stack) =>
    shuffle(Array.from({ length: boxColumns }, (_, index) => index)).map(
      (column) => stack * boxColumns + column,
    ),
  );
  const numbers = shuffle(
    Array.from({ length: size }, (_, index) => index + 1),
  );

  return rowOrder.map((row) =>
    columnOrder.map(
      (column) =>
        numbers[
          (boxColumns * (row % boxRows) + Math.floor(row / boxRows) + column) %
            size
        ],
    ),
  );
};

const countSolutions = (
  board: Board,
  boxRows: number,
  boxColumns: number,
  limit = 2,
): number => {
  const size = board.length;
  let targetRow = -1;
  let targetColumn = -1;
  let targetCandidates: number[] | null = null;

  search:
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      if (board[row][column] !== null) {
        continue;
      }

      const usedNumbers = new Set<number>();
      for (let index = 0; index < size; index += 1) {
        const rowValue = board[row][index];
        const columnValue = board[index][column];
        if (rowValue !== null) {
          usedNumbers.add(rowValue);
        }
        if (columnValue !== null) {
          usedNumbers.add(columnValue);
        }
      }

      const firstBoxRow = Math.floor(row / boxRows) * boxRows;
      const firstBoxColumn = Math.floor(column / boxColumns) * boxColumns;
      for (let boxRow = firstBoxRow; boxRow < firstBoxRow + boxRows; boxRow += 1) {
        for (
          let boxColumn = firstBoxColumn;
          boxColumn < firstBoxColumn + boxColumns;
          boxColumn += 1
        ) {
          const boxValue = board[boxRow][boxColumn];
          if (boxValue !== null) {
            usedNumbers.add(boxValue);
          }
        }
      }

      const candidates = Array.from({ length: size }, (_, index) => index + 1)
        .filter((value) => !usedNumbers.has(value));
      if (candidates.length === 0) {
        return 0;
      }

      if (targetCandidates === null || candidates.length < targetCandidates.length) {
        targetRow = row;
        targetColumn = column;
        targetCandidates = candidates;
        if (candidates.length === 1) {
          break search;
        }
      }
    }
  }

  if (targetCandidates === null) {
    return 1;
  }

  let solutionCount = 0;
  for (const candidate of targetCandidates) {
    board[targetRow][targetColumn] = candidate;
    solutionCount += countSolutions(
      board,
      boxRows,
      boxColumns,
      limit - solutionCount,
    );
    board[targetRow][targetColumn] = null;
    if (solutionCount >= limit) {
      return solutionCount;
    }
  }

  return solutionCount;
};

const shuffleCells = (size: PuzzleSize): [number, number][] =>
  shuffle(
    Array.from({ length: size * size }, (_, index) => [
      Math.floor(index / size),
      index % size,
    ]),
  );

export const generatePuzzle = (
  size: PuzzleSize,
  difficulty: DifficultyMode,
): Puzzle => {
  const { boxRows, boxColumns } = DIMENSIONS[size];
  const solution = createSolution(size, boxRows, boxColumns);
  const board: Board = solution.map((row) => [...row]);
  const targetEmptyCells = TARGET_EMPTY_CELLS[size][difficulty];
  let emptyCells = 0;

  for (const [row, column] of shuffleCells(size)) {
    if (emptyCells >= targetEmptyCells) {
      break;
    }

    board[row][column] = null;
    if (countSolutions(board, boxRows, boxColumns) === 1) {
      emptyCells += 1;
    } else {
      board[row][column] = solution[row][column];
    }
  }

  return { board, solution, boxRows, boxColumns };
};
