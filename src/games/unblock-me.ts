export type PieceOrientation = 'horizontal' | 'vertical';
export type PieceDirection = 'left' | 'right' | 'up' | 'down';

export type SlidingPiece = {
  id: string;
  name: string;
  row: number;
  column: number;
  length: number;
  orientation: PieceOrientation;
  isTarget?: boolean;
};

export type UnblockPuzzle = {
  name: string;
  pieces: SlidingPiece[];
};

export type ObstacleCount = 4 | 5 | 6;

export const BOARD_SIZE = 6;

const BLOCKER_COLORS = ['Green', 'Gold', 'Blue', 'Violet', 'Orange'];

export const getPieceCells = (piece: SlidingPiece) =>
  Array.from({ length: piece.length }, (_, index) => ({
    row: piece.row + (piece.orientation === 'vertical' ? index : 0),
    column: piece.column + (piece.orientation === 'horizontal' ? index : 0),
  }));

export const getPieceDirection = (
  orientation: PieceOrientation,
): [PieceDirection, PieceDirection] =>
  orientation === 'horizontal' ? ['left', 'right'] : ['up', 'down'];

export const movePiece = (
  pieces: SlidingPiece[],
  pieceId: string,
  direction: PieceDirection,
): SlidingPiece[] | null => {
  const pieceIndex = pieces.findIndex((piece) => piece.id === pieceId);
  if (pieceIndex === -1) {
    return null;
  }

  const piece = pieces[pieceIndex];
  if (
    (piece.orientation === 'horizontal' &&
      direction !== 'left' &&
      direction !== 'right') ||
    (piece.orientation === 'vertical' &&
      direction !== 'up' &&
      direction !== 'down')
  ) {
    return null;
  }

  const row =
    piece.row +
    (direction === 'up' ? -1 : direction === 'down' ? 1 : 0);
  const column =
    piece.column +
    (direction === 'left' ? -1 : direction === 'right' ? 1 : 0);
  const nextPiece = { ...piece, row, column };
  const occupiedCells = new Set(
    pieces
      .filter((otherPiece) => otherPiece.id !== pieceId)
      .flatMap(getPieceCells)
      .map(({ row: occupiedRow, column: occupiedColumn }) =>
        `${occupiedRow},${occupiedColumn}`,
      ),
  );

  const nextCells = getPieceCells(nextPiece);
  if (
    nextCells.some(
      ({ row: nextRow, column: nextColumn }) =>
        nextRow < 0 ||
        nextRow >= BOARD_SIZE ||
        nextColumn < 0 ||
        nextColumn >= BOARD_SIZE ||
        occupiedCells.has(`${nextRow},${nextColumn}`),
    )
  ) {
    return null;
  }

  return pieces.map((currentPiece, index) =>
    index === pieceIndex ? nextPiece : currentPiece,
  );
};

const shuffle = <T,>(items: T[]) => {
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

const getCellKey = (row: number, column: number) => `${row},${column}`;

const createSolvableBase = (obstacleCount: ObstacleCount) => {
  const pieces: SlidingPiece[] = [
    {
      id: 'target',
      name: 'Red car',
      row: 2,
      column: 0,
      length: 2,
      orientation: 'horizontal',
      isTarget: true,
    },
    {
      id: 'blocker-a',
      name: 'Green car',
      row: 1,
      column: 2,
      length: 2,
      orientation: 'vertical',
    },
  ];
  const occupiedCells = new Set(
    pieces.flatMap(getPieceCells).map(({ row, column }) =>
      getCellKey(row, column),
    ),
  );
  const reservedCells = new Set(
    [
      ...Array.from({ length: BOARD_SIZE - 2 }, (_, index) => [
        2,
        index + 2,
      ]),
      [0, 2],
    ].map(([row, column]) => getCellKey(row, column)),
  );

  const placeRemaining = (
    currentPieces: SlidingPiece[],
    currentOccupied: Set<string>,
    remaining: number,
  ): SlidingPiece[] | null => {
    if (remaining === 0) {
      return currentPieces;
    }

    const blockerIndex = obstacleCount - remaining;
    const blockerLetter = String.fromCharCode('a'.charCodeAt(0) + blockerIndex);
    const candidates: SlidingPiece[] = [];

    for (const orientation of ['horizontal', 'vertical'] as const) {
      for (const length of [2, 3]) {
        for (let row = 0; row < BOARD_SIZE; row += 1) {
          for (let column = 0; column < BOARD_SIZE; column += 1) {
            const candidate: SlidingPiece = {
              id: `blocker-${blockerLetter}`,
              name: '',
              row,
              column,
              length,
              orientation,
            };
            const cells = getPieceCells(candidate);
            if (
              cells.some(
                (cell) =>
                  cell.row < 0 ||
                  cell.row >= BOARD_SIZE ||
                  cell.column < 0 ||
                  cell.column >= BOARD_SIZE ||
                  cell.row === 2 ||
                  reservedCells.has(getCellKey(cell.row, cell.column)) ||
                  currentOccupied.has(getCellKey(cell.row, cell.column)),
              )
            ) {
              continue;
            }

            const color = BLOCKER_COLORS[blockerIndex % BLOCKER_COLORS.length];
            candidate.name = `${color} ${length === 3 ? 'truck' : 'car'}`;
            candidates.push(candidate);
          }
        }
      }
    }

    for (const candidate of shuffle(candidates)) {
      const nextOccupied = new Set(currentOccupied);
      for (const { row, column } of getPieceCells(candidate)) {
        nextOccupied.add(getCellKey(row, column));
      }
      const result = placeRemaining(
        [...currentPieces, candidate],
        nextOccupied,
        remaining - 1,
      );
      if (result) {
        return result;
      }
    }

    return null;
  };

  const result = placeRemaining(pieces, occupiedCells, obstacleCount - 1);
  if (!result) {
    throw new Error(`Could not create a ${obstacleCount}-obstacle puzzle.`);
  }
  return result;
};

export const getUnblockPuzzleSignature = (pieces: SlidingPiece[]) =>
  [...pieces]
    .sort((left, right) => left.id.localeCompare(right.id))
    .map(
      ({ id, row, column, orientation, length }) =>
        `${id}:${row}:${column}:${orientation}:${length}`,
    )
    .join('|');

const getScrambledPieces = (basePieces: SlidingPiece[], obstacleCount: number) => {
  const oppositeDirection: Record<PieceDirection, PieceDirection> = {
    left: 'right',
    right: 'left',
    up: 'down',
    down: 'up',
  };
  let pieces = basePieces;
  let previousMove: { pieceId: string; direction: PieceDirection } | null = null;
  const scrambleLength = 18 + obstacleCount * 5;

  for (let step = 0; step < scrambleLength; step += 1) {
    const possibleMoves = pieces
      .filter((piece) => !piece.isTarget)
      .flatMap((piece) =>
        getPieceDirection(piece.orientation).flatMap((direction) => {
          const nextPieces = movePiece(pieces, piece.id, direction);
          return nextPieces
            ? [{ pieceId: piece.id, direction, pieces: nextPieces }]
            : [];
        }),
      );
    const nonReverseMoves = possibleMoves.filter(
      (move) =>
        !previousMove ||
        move.pieceId !== previousMove.pieceId ||
        move.direction !== oppositeDirection[previousMove.direction],
    );
    const moves = nonReverseMoves.length > 0 ? nonReverseMoves : possibleMoves;
    if (moves.length === 0) {
      break;
    }

    const move = moves[Math.floor(Math.random() * moves.length)];
    pieces = move.pieces;
    previousMove = { pieceId: move.pieceId, direction: move.direction };
  }

  return pieces;
};

export const createRandomUnblockPuzzle = (
  obstacleCount: ObstacleCount,
  avoidSignature?: string,
): UnblockPuzzle => {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const basePieces = createSolvableBase(obstacleCount);
    const pieces = getScrambledPieces(basePieces, obstacleCount);
    const blockingPieces = pieces.filter(
      (piece) =>
        !piece.isTarget &&
        getPieceCells(piece).some(
          (cell) => cell.row === 2 && cell.column >= 2,
        ),
    ).length;

    if (
      blockingPieces >= 2 &&
      getUnblockPuzzleSignature(pieces) !== avoidSignature
    ) {
      return {
        name: `${obstacleCount}-obstacle challenge`,
        pieces,
      };
    }
  }

  throw new Error(
    `Could not create a new ${obstacleCount}-obstacle puzzle. Please try again.`,
  );
};

export const isLevelSolved = (pieces: SlidingPiece[]) =>
  pieces.some(
    (piece) =>
      piece.isTarget && piece.column + piece.length === BOARD_SIZE,
  );
