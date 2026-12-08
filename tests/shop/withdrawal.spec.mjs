import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('withdrawal from contract @withdrawal', () => {
  planned('withdrawal function is easy to find and works without an account');
  planned('two-step confirmation and a receipt with date and time');
});
