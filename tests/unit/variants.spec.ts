import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('variant logic @variants', () => {
  planned('every variant has a unique SKU, price and stock value');
  planned('an option combination resolves to exactly one variant or to none');
  planned('an unavailable combination is never silently replaced');
});
