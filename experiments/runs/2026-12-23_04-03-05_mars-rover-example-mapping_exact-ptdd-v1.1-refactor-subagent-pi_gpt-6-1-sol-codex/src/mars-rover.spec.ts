import { describe, expect, it } from 'vitest';
import { navigate } from './mars-rover.js';

describe('Mars Rover navigation', () => {
  it('preserves (-2, 3, S) with no commands', () => {
    expect(navigate({ x: -2, y: 3, direction: 'S' }, '')).toEqual({
      x: -2, y: 3, direction: 'S',
    });
  });
  it('turns left from (0, 0, N) to (0, 0, W)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'N' }, 'L')).toEqual({
      x: 0, y: 0, direction: 'W',
    });
  });
  it('turns left from W to S without moving', () => {
    expect(navigate({ x: 2, y: -3, direction: 'W' }, 'L')).toEqual({
      x: 2, y: -3, direction: 'S',
    });
  });
  it('turns left from S to E without moving', () => {
    expect(navigate({ x: 2, y: -3, direction: 'S' }, 'L')).toEqual({
      x: 2, y: -3, direction: 'E',
    });
  });
  it('turns left from E to N without moving', () => {
    expect(navigate({ x: 2, y: -3, direction: 'E' }, 'L')).toEqual({
      x: 2, y: -3, direction: 'N',
    });
  });
  it('turns right from (0, 0, N) to (0, 0, E)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'N' }, 'R')).toEqual({
      x: 0, y: 0, direction: 'E',
    });
  });
  it('turns right from E to S without moving', () => {
    expect(navigate({ x: 2, y: -3, direction: 'E' }, 'R')).toEqual({
      x: 2, y: -3, direction: 'S',
    });
  });
  it('turns right from S to W without moving', () => {
    expect(navigate({ x: 2, y: -3, direction: 'S' }, 'R')).toEqual({
      x: 2, y: -3, direction: 'W',
    });
  });
  it('turns right from W to N without moving', () => {
    expect(navigate({ x: 2, y: -3, direction: 'W' }, 'R')).toEqual({
      x: 2, y: -3, direction: 'N',
    });
  });
  it('moves F from (0, 0, N) to (0, 1, N)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'N' }, 'F')).toEqual({
      x: 0, y: 1, direction: 'N',
    });
  });
  it('moves F from (0, 0, E) to (1, 0, E)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'E' }, 'F')).toEqual({
      x: 1, y: 0, direction: 'E',
    });
  });
  it('moves F from (0, 0, S) to (0, -1, S)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'S' }, 'F')).toEqual({
      x: 0, y: -1, direction: 'S',
    });
  });
  it('moves F from (0, 0, W) to (-1, 0, W)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'W' }, 'F')).toEqual({
      x: -1, y: 0, direction: 'W',
    });
  });
  it('executes FFRFF from (0, 0, N) to (2, 2, E)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'N' }, 'FFRFF')).toEqual({
      x: 2, y: 2, direction: 'E',
    });
  });
  it('executes LL from (0, 0, N) to (0, 0, S)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'N' }, 'LL')).toEqual({
      x: 0, y: 0, direction: 'S',
    });
  });
  it('executes FRFRFRF from (0, 0, N) to (0, 0, W)', () => {
    expect(navigate({ x: 0, y: 0, direction: 'N' }, 'FRFRFRF')).toEqual({
      x: 0, y: 0, direction: 'W',
    });
  });
});
