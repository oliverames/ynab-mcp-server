#!/usr/bin/env node

import { parseHostedArgs, storeForOptions } from "./lib/hosted-cli.mjs";
import { runHostedSmoke } from "./lib/hosted-smoke.mjs";

try {
  const options = parseHostedArgs(process.argv.slice(2), "npm run smoke:hosted --");
  await runHostedSmoke({ store: storeForOptions(options), url: options.url });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
