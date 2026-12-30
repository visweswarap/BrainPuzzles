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

export type UnblockLevel = {
  name: string;
  pieces: SlidingPiece[];
};

export const BOARD_SIZE = 6;

export const UNBLOCK_LEVELS: UnblockLevel[] = [
  {
    name: 'Warm-up',
    pieces: [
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
        name: 'Green truck',
        row: 1,
        column: 2,
        length: 2,
        orientation: 'vertical',
      },
    ],
  },
  {
    name: 'Traffic',
    pieces: [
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
        name: 'Green truck',
        row: 1,
        column: 2,
        length: 3,
        orientation: 'vertical',
      },
      {
        id: 'blocker-b',
        name: 'Gold car',
        row: 4,
        column: 2,
        length: 2,
        orientation: 'horizontal',
      },
      {
        id: 'blocker-c',
        name: 'Blue car',
        row: 0,
        column: 4,
        length: 2,
        orientation: 'vertical',
      },
    ],
  },
  {
    name: 'Rush hour',
    pieces: [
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
        name: 'Green truck',
        row: 1,
        column: 2,
        length: 3,
        orientation: 'vertical',
      },
      {
        id: 'blocker-b',
        name: 'Gold car',
        row: 5,
        column: 1,
        length: 2,
        orientation: 'horizontal',
      },
      {
        id: 'blocker-c',
        name: 'Blue truck',
        row: 0,
        column: 4,
        length: 3,
        orientation: 'vertical',
      },
      {
        id: 'blocker-d',
        name: 'Violet car',
        row: 4,
        column: 0,
        length: 2,
        orientation: 'horizontal',
      },
    ],
  },
];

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

export const isLevelSolved = (pieces: SlidingPiece[]) =>
  pieces.some(
    (piece) =>
      piece.isTarget && piece.column + piece.length === BOARD_SIZE,
  );
