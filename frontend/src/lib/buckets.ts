import type { SizeBucket } from '../api/types';

/**
 * How each size bucket reads to a person. Display only — which bucket a party
 * falls into is the backend's rule, and arrives on the party itself.
 */
export const BUCKET_LABELS: Record<SizeBucket, string> = {
  SMALL: 'Tables for 1 to 2',
  MEDIUM: 'Tables for 3 to 4',
  LARGE: 'Tables for 5 to 6',
  XLARGE: 'Tables for 7 or more',
};

export const BUCKET_ORDER: SizeBucket[] = ['SMALL', 'MEDIUM', 'LARGE', 'XLARGE'];
