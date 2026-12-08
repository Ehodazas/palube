import { test } from '@playwright/test';
import { planned } from '../lib/planned.mjs';

test.describe('checkout @checkout', () => {
  planned('guest checkout without an account');
  planned('full price including delivery is visible before personal data is asked');
  planned('parcel locker and courier change the total');
  planned('field errors are in Lithuanian, linked to fields, focus goes to the first one');
  planned('declined payment keeps the cart and the form');
  planned('double click creates one order');
  planned('network failure offers a retry');
  planned('demo: clearly marked, sends no personal data anywhere, asks for no card number');
});
