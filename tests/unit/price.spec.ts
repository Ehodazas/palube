import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('price logic @price', () => {
  planned('amounts are integer cents; sums have no floating-point error');
  planned('variant and cord surcharges are added once per item');
  planned('discount rounding and the lowest price of the last 30 days');
  planned('format: 1 250,50 € with non-breaking spaces');
  planned('invalid or negative amounts are rejected');
});
