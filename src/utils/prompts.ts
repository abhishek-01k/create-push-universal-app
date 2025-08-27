import inquirer from 'inquirer';
import { ProjectOptions } from '../types';
import path from 'path';

export async function getProjectOptions(projectName?: string, options?: any): Promise<ProjectOptions> {
  const questions = [];

  // Project name
  if (!projectName) {
    questions.push({
      type: 'input',
      name: 'projectName',
      message: 'What is your project name?',
      default: 'my-push-app',
      validate: (input: string) => {
        if (!input.trim()) {
          return 'Project name cannot be empty';
        }
        if (!/^[a-z0-9-_]+$/.test(input)) {
          return 'Project name can only contain lowercase letters, numbers, hyphens, and underscores';
        }
        return true;
      }
    });
  }

  // Framework selection
  if (!options?.framework) {
    questions.push({
      type: 'list',
      name: 'framework',
      message: 'Which framework would you like to use?',
      choices: [
        { name: 'Next.js (React with SSR/SSG)', value: 'nextjs' },
        { name: 'Vite (React SPA)', value: 'vite' }
      ],
      default: 'nextjs'
    });
  }

  // ESLint
  if (options?.eslint === undefined) {
    questions.push({
      type: 'confirm',
      name: 'eslint',
      message: 'Would you like to include ESLint for code linting?',
      default: true
    });
  }

  // shadcn/ui
  if (options?.shadcn === undefined) {
    questions.push({
      type: 'confirm',
      name: 'shadcn',
      message: 'Would you like to install shadcn/ui for UI components?',
      default: true
    });
  }

  const answers = await inquirer.prompt(questions);

  const finalProjectName = projectName || answers.projectName;
  const targetDir = path.resolve(process.cwd(), finalProjectName);

  return {
    projectName: finalProjectName,
    framework: options?.framework || answers.framework,
    eslint: options?.eslint !== undefined ? options.eslint : answers.eslint,
    shadcn: options?.shadcn !== undefined ? options.shadcn : answers.shadcn,
    targetDir
  };
}
