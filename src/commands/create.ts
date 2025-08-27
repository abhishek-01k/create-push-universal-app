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
    console.log(chalk.cyan('\n🚀 Welcome to Create Universal App!\n'));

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

    console.log(chalk.green.bold('\n🎉 Project created successfully!\n'));
    console.log(chalk.blue('Next steps:'));
    console.log(chalk.gray(`   cd ${projectOptions.projectName}`));
    console.log(chalk.gray(`   npm run dev`));
    console.log(chalk.blue('\n📚 Push Chain Integration:'));
    console.log(chalk.gray('   Check out the generated files to see how PushChain is integrated'));
    console.log(chalk.gray('   Look at the example components and hooks in your new project\n'));

  } catch (error) {
    console.error(chalk.red('❌ Error creating project:'), error);
    process.exit(1);
  }
}
