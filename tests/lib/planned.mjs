// A planned scenario is a written agreement, not a test result: Playwright reports it as skipped and the gate lists the
// feature under "NOT BUILT, NOT VERIFIED". When the feature is built: replace planned(...) with a real test(...),
// then set its tag to "ready" in qa.config.json. The gate blocks if any planned(...) is left in a "ready" feature.
import { test } from '@playwright/test';
export const planned = title => test.fixme(title, () => {});
