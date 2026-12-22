#!/usr/bin/env node
import { getStatus, renderStatus } from './status.js';

const [command, ...args] = process.argv.slice(2);

if (command === 'status') {
  console.log(renderStatus(getStatus()));
} else {
  console.error('usage: ledgerkit status [--json]');
  process.exitCode = 2;
}

void args;
