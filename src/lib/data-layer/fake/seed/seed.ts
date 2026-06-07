import { faker } from '@faker-js/faker';

export const SEED = 20260607;

export function reseed(offset = 0): void {
  faker.seed(SEED + offset);
}
