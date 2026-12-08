import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('stock logic @stock', () => {
  planned('quantity can not exceed stock');
  planned('zero stock means not purchasable; made-to-order is a separate state');
  planned('the same variant on two cart lines shares one stock limit');
});
