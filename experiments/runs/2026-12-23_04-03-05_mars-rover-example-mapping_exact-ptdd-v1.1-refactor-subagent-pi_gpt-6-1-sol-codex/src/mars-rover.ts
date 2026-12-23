export type Direction = 'N' | 'E' | 'S' | 'W';

export type Position = { x: number; y: number; direction: Direction };

export function navigate(position: Position, commands: string): Position {
  let current = position;
  for (const command of commands) {
    current = applyCommand(current, command);
  }
  return current;
}

function applyCommand(position: Position, command: string): Position {
  if (command === 'L') {
    return { ...position, direction: turnLeft(position.direction) };
  }
  if (command === 'R') {
    return { ...position, direction: turnRight(position.direction) };
  }
  if (command === 'F') {
    return moveForward(position);
  }
  return position;
}

function moveForward(position: Position): Position {
  if (position.direction === 'E') return { ...position, x: position.x + 1 };
  if (position.direction === 'S') return { ...position, y: position.y - 1 };
  if (position.direction === 'W') return { ...position, x: position.x - 1 };
  return { ...position, y: position.y + 1 };
}

const clockwiseDirections: Direction[] = ['N', 'E', 'S', 'W'];

function turnRight(direction: Direction): Direction {
  return clockwiseDirections[(clockwiseDirections.indexOf(direction) + 1) % clockwiseDirections.length];
}

function turnLeft(direction: Direction): Direction {
  return clockwiseDirections[
    (clockwiseDirections.indexOf(direction) + clockwiseDirections.length - 1) % clockwiseDirections.length
  ];
}
