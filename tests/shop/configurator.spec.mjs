import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('configurator @configurator', () => {
  planned('entering measurements updates the drawing and the text result');
  planned('works with keyboard only and with touch');
  planned('invalid input shows a Lithuanian error linked to the field');
  planned('adding to cart keeps the recommended cord variant');
  planned('reduced motion: the result changes without movement');
});
