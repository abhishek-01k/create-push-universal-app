import { execa } from 'execa';
import ora from 'ora';
import chalk from 'chalk';
import { ProjectOptions } from '../types';

export async function installDependencies(options: ProjectOptions): Promise<void> {
  const spinner = ora('Installing dependencies...').start();
  
  try {
    // Install base dependencies
    await execa('npm', ['install'], { 
      cwd: options.targetDir,
      stdio: 'pipe'
    });

    spinner.text = 'Installing Push Chain packages...';
    
    // Install Push Chain specific packages
    await execa('npm', ['install', '@pushchain/core', '@pushchain/ui-kit'], {
      cwd: options.targetDir,
      stdio: 'pipe'
    });

    // Install ESLint if requested
    if (options.eslint) {
      spinner.text = 'Installing ESLint...';
      const eslintPackages = [
        'eslint',
        '@typescript-eslint/eslint-plugin',
        '@typescript-eslint/parser',
        'eslint-plugin-react',
        'eslint-plugin-react-hooks'
      ];
      
      await execa('npm', ['install', '--save-dev', ...eslintPackages], {
        cwd: options.targetDir,
        stdio: 'pipe'
      });
    }

    // Install shadcn if requested
    if (options.shadcn) {
      spinner.text = 'Setting up shadcn/ui...';
      
      // Install Tailwind CSS as dev dependencies
      const tailwindDevDeps = [
        'tailwindcss',
        'autoprefixer',
        'postcss'
      ];
      
      await execa('npm', ['install', '--save-dev', ...tailwindDevDeps], {
        cwd: options.targetDir,
        stdio: 'pipe'
      });
      
      // Install shadcn dependencies
      const shadcnDeps = [
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
        'lucide-react',
        '@radix-ui/react-slot',
        'tailwindcss-animate'
      ];
      
      await execa('npm', ['install', ...shadcnDeps], {
        cwd: options.targetDir,
        stdio: 'pipe'
      });
    }

    spinner.succeed('Dependencies installed successfully');
  } catch (error) {
    spinner.fail('Failed to install dependencies');
    console.error(chalk.red('Error:'), error);
    throw error;
  }
}

export async function detectPackageManager(): Promise<'npm' | 'yarn' | 'pnpm'> {
  try {
    await execa('pnpm', ['--version']);
    return 'pnpm';
  } catch {
    try {
      await execa('yarn', ['--version']);
      return 'yarn';
    } catch {
      return 'npm';
    }
  }
}
