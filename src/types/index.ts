export interface ProjectOptions {
  projectName: string;
  framework: 'nextjs' | 'vite';
  eslint: boolean;
  shadcn: boolean;
  targetDir: string;
}

export interface TemplateConfig {
  framework: 'nextjs' | 'vite';
  eslint: boolean;
  shadcn: boolean;
}
