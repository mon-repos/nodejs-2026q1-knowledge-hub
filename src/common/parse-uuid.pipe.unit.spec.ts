import { describe, expect, it } from 'vitest';
import { ParseUUIDPipe } from '@nestjs/common';
import { BadRequestException } from '@nestjs/common';

describe('ParseUUIDPipe', () => {
  const pipe = new ParseUUIDPipe();

  const metadata = {
    type: 'param' as const,
    metatype: String,
    data: 'id',
  };

  const validUuid = '550e8400-e29b-41d4-a716-446655440000';
  const invalidUuid = 'not-uuid';

  it('should pass valid UUID', async () => {
    await expect(pipe.transform(validUuid, metadata)).resolves.toBe(validUuid);
  });

  it('should throw BadRequet for invalid UUID', async () => {
    await expect(pipe.transform(invalidUuid, metadata)).rejects.toThrow(
      BadRequestException,
    );
  });
});
