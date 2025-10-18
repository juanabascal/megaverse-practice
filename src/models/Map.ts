import { ValidationError } from './errors';

export interface MapData {
  goal: string[][];
}

export class Map {
  readonly goal: string[][];

  constructor(data: MapData) {
    if (!Array.isArray(data.goal)) {
      throw new ValidationError('Map goal must be an array');
    }

    if (data.goal.length === 0) {
      throw new ValidationError('Map goal must be a non-empty array');
    }

    if (!data.goal.every((row) => Array.isArray(row))) {
      throw new ValidationError('All rows must be arrays');
    }

    const firstRowLength = data.goal[0].length;
    if (!data.goal.every((row) => row.length === firstRowLength)) {
      throw new ValidationError('Map rows must have consistent length');
    }

    this.goal = data.goal;
  }
}
