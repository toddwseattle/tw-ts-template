import { createExample, ExampleSchema } from './example';

describe('ExampleSchema', () => {
  it('validates a valid object', () => {
    const result = ExampleSchema.safeParse({
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Test',
      createdAt: '2024-01-01T00:00:00.000Z',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty name', () => {
    const result = ExampleSchema.safeParse({
      id: '123e4567-e89b-12d3-a456-426614174000',
      name: '',
      createdAt: '2024-01-01T00:00:00.000Z',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid uuid', () => {
    const result = ExampleSchema.safeParse({
      id: 'not-a-uuid',
      name: 'Test',
      createdAt: '2024-01-01T00:00:00.000Z',
    });
    expect(result.success).toBe(false);
  });
});

describe('createExample', () => {
  it('returns object with provided name', () => {
    expect(createExample('Test')).toEqual({ name: 'Test' });
  });
});
