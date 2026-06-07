import { fakeDataLayer } from './fake/fake-data-layer';
import type { DataLayer } from './types';

/**
 * The single swap point. Replace `fakeDataLayer` with a real implementation
 * (Postgres, an API client, etc.) here and nothing else in the app changes.
 */
export const dataLayer: DataLayer = fakeDataLayer;

export type { DataLayer, CreateOrderInput } from './types';
