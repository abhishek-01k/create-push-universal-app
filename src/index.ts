#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import { createPushApp } from './commands/create';

console.log(chalk.blue.bold(`
┌─────────────────────────────────────┐
│      Create Universal App CLI       │
│    Scaffold Push Chain Applications │
└─────────────────────────────────────┘
`));

program
  .name('create-universal-app')
  .description('CLI tool to scaffold Push Chain universal applications')
  .version('1.0.0');

program
  .argument('[project-name]', 'name of the project')
  .option('-f, --framework <framework>', 'framework to use (nextjs or vite)')
  .option('--eslint', 'include ESLint configuration')
  .option('--no-eslint', 'skip ESLint configuration')
  .option('--shadcn', 'include shadcn/ui components')
  .option('--no-shadcn', 'skip shadcn/ui components')
  .action(createPushApp);

program.parse();
