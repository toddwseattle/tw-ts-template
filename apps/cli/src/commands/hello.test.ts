import { greet } from './hello';

describe('greet', () => {
  it('returns greeting with default name', () => {
    expect(greet('world')).toBe('Hello, world!');
  });

  it('returns greeting with custom name', () => {
    expect(greet('Alice')).toBe('Hello, Alice!');
  });

  it('handles empty string', () => {
    expect(greet('')).toBe('Hello, !');
  });
});
