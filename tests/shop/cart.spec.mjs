import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('cart @cart', () => {
  planned('add, change quantity, remove; totals stay correct');
  planned('cart survives reload and page change');
  planned('two open tabs show the same cart');
  planned('damaged or outdated saved data does not break the page');
  planned('price or stock changed since saving: the customer is told');
  planned('opening and closing the cart moves and returns focus');
  planned('storage blocked: the shop still works and says the cart is not saved');
});
