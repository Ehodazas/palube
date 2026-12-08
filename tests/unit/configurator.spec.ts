import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('configurator logic @configurator', () => {
  planned('table size + ceiling height give the documented hanging height (formula from DESIGN.md)');
  planned('cord length is rounded up to an available variant');
  planned('boundary values: smallest and largest allowed table and ceiling');
  planned('impossible input returns an explanation, not a number');
  planned('lamp scale equals real lamp width / real table width');
});
