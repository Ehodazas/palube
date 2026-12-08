// Single loader for the QA config. QA_CONFIG lets the tool self-test (qa-fixture) use its own file.
import { readFileSync } from 'node:fs';
export const cfg = JSON.parse(readFileSync(process.env.QA_CONFIG || 'qa.config.json', 'utf8'));
export const QA_DIR = cfg.qaDir || '.qa';
export const isClient = cfg.mode !== 'demo';
/** Feature status: "planned" = not built, never counted as verified; "ready" = built, tests required. */
export const isReady = tag => (cfg.featureStatus || {})[tag] === 'ready' || (cfg.requiredFeatures || []).includes(tag);
