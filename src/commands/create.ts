import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
import path from 'path';
import { getProjectOptions } from '../utils/prompts';
import { createNextjsApp } from '../templates/nextjs';
import { createViteApp } from '../templates/vite';
import { installDependencies } from '../utils/package-manager';
import { ProjectOptions } from '../types';

export async function createPushApp(projectName?: string, options?: any) {
  try {
    // Get project configuration from user
    const projectOptions = await getProjectOptions(projectName, options);

    console.log(chalk.blue('\n📋 Project Configuration:'));
    console.log(chalk.gray(`   Project Name: ${projectOptions.projectName}`));
    console.log(chalk.gray(`   Framework: ${projectOptions.framework}`));
    console.log(chalk.gray(`   ESLint: ${projectOptions.eslint ? 'Yes' : 'No'}`));
    console.log(chalk.gray(`   shadcn/ui: ${projectOptions.shadcn ? 'Yes' : 'No'}`));
    console.log(chalk.gray(`   Target Directory: ${projectOptions.targetDir}\n`));

    // Check if directory already exists
    if (await fs.pathExists(projectOptions.targetDir)) {
      console.log(chalk.red(`❌ Directory ${projectOptions.projectName} already exists!`));
      process.exit(1);
    }

    // Create project directory
    const spinner = ora('Creating project directory...').start();
    await fs.ensureDir(projectOptions.targetDir);
    spinner.succeed('Project directory created');

    // Generate project based on framework choice
    if (projectOptions.framework === 'nextjs') {
      await createNextjsApp(projectOptions);
    } else {
      await createViteApp(projectOptions);
    }

    // Install dependencies
    await installDependencies(projectOptions);

    console.log(chalk.green(`
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `));
    console.log(chalk.green.bold(`                                🎉 SUCCESS! Project Created! 🎉                               `));
    console.log(chalk.cyan(`                         Your Push Chain Universal App is ready to go!                        `));
    console.log(chalk.green(`
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `));
    
    console.log(chalk.blue.bold('\n🚀 Next Steps:'));
    console.log(chalk.white(`   cd ${projectOptions.projectName}`));
    console.log(chalk.white(`   npm run dev`));
    
    console.log(chalk.green('\n   Happy Building! 🚀✨\n'));

  } catch (error) {
    console.error(chalk.red('❌ Error creating project:'), error);
    process.exit(1);
  }
}
