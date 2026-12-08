import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('product page @price @variants @stock', () => {
  planned('changing a variant updates price, image, availability and URL together');
  planned('reloading or sharing the URL restores the chosen variant');
  planned('sold-out variant: buy button disabled and the reason is announced');
  planned('Offer JSON-LD matches the visible price and availability');
});
