#!/usr/bin/env node

import { program } from 'commander';
import chalk from 'chalk';
import { createPushApp } from './commands/create';

console.log(chalk.cyan.bold(`
    $$$$$$\\                        $$\\             $$$$$$\\  $$\\                 $$\\           
    $$  __$$\\                       $$ |           $$  __$$\\ $$ |                $$\\          
    $$ /  $$ |$$\\   $$\\  $$$$$$$\\   $$$$$$$\\       $$ /  \\__|$$$$$$$\\   $$$$$$\\  $$ |$$$$$$$\\  
    $$$$$$$  |$$ |  $$ |$$  _____|  $$  __$$\\      $$ |      $$  __$$\\  \\____$$\\ $$ |$$  __$$\\ 
    $$  ____/ $$ |  $$ |\\$$$$$$\\    $$ |  $$ |     $$ |      $$ |  $$ | $$$$$$$ |$$ |$$ |  $$ |
    $$ |      $$ |  $$ | \\____$$\\   $$ |  $$ |     $$ |  $$\\ $$ |  $$ |$$  __$$ |$$ |$$ |  $$ |
    $$ |      \\$$$$$$  |$$$$$$$  |  $$ |  $$ |     \\$$$$$$  |$$ |  $$ |\\$$$$$$$ |$$ |$$ |  $$ |
    \\__|       \\______/ \\_______/   \\__|  \\__|      \\______/ \\__|  \\__| \\_______|\\__|\\__|  \\__|
`));

program
  .name('create-push-universal-app')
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
