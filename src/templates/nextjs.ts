import fs from 'fs-extra';
import path from 'path';
import ora from 'ora';
import { ProjectOptions } from '../types';

export async function createNextjsApp(options: ProjectOptions): Promise<void> {
  const spinner = ora('Setting up Next.js project...').start();

  try {
    // Create package.json
    await createNextjsPackageJson(options);
    
    // Create Next.js configuration files
    await createNextjsConfig(options);
    
    // Create source structure
    await createNextjsSourceFiles(options);
    
    // Create Push Chain integration files
    await createPushChainIntegration(options);
    
    // Create ESLint config if requested
    if (options.eslint) {
      await createESLintConfig(options);
    }
    
    // Create Tailwind and shadcn config if requested
    if (options.shadcn) {
      await createTailwindConfig(options);
      await createShadcnConfig(options);
    }
    
    spinner.succeed('Next.js project structure created');
  } catch (error) {
    spinner.fail('Failed to create Next.js project');
    throw error;
  }
}

async function createNextjsPackageJson(options: ProjectOptions): Promise<void> {
  const packageJson = {
    name: options.projectName,
    version: "0.1.0",
    private: true,
    scripts: {
      dev: "next dev",
      build: "next build",
      start: "next start",
      lint: options.eslint ? "next lint" : undefined
    },
    dependencies: {
      react: "^18.3.1",
      "react-dom": "^18.3.1",
      next: "^14.0.0",
      "@pushchain/ui-kit": "^1.1.33",
      ...(options.shadcn && {
        "class-variance-authority": "^0.7.0",
        "clsx": "^2.0.0",
        "tailwind-merge": "^2.0.0",
        "lucide-react": "^0.294.0",
        "@radix-ui/react-slot": "^1.0.2",
        "tailwindcss-animate": "^1.0.7"
      })
    },
    devDependencies: {
      typescript: "^5.2.2",
      "@types/node": "^20.8.0",
      "@types/react": "^18.2.33",
      "@types/react-dom": "^18.2.14",
      ...(options.shadcn && {
        "tailwindcss": "^3.3.0",
        "autoprefixer": "^10.4.16",
        "postcss": "^8.4.31"
      })
    }
  };

  // Remove undefined values
  Object.keys(packageJson.scripts).forEach(key => {
    const scripts = packageJson.scripts as any;
    if (scripts[key] === undefined) {
      delete scripts[key];
    }
  });

  await fs.writeJSON(
    path.join(options.targetDir, 'package.json'),
    packageJson,
    { spaces: 2 }
  );
}

async function createNextjsConfig(options: ProjectOptions): Promise<void> {
  // Next.js config
  const nextConfig = `/** @type {import('next').NextConfig} */
const nextConfig = {
  // Add any Next.js config options here
}

module.exports = nextConfig`;

  await fs.writeFile(
    path.join(options.targetDir, 'next.config.js'),
    nextConfig
  );

  // TypeScript config
  const tsConfig = {
    compilerOptions: {
      target: "es5",
      lib: ["dom", "dom.iterable", "es6"],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      forceConsistentCasingInFileNames: true,
      noEmit: true,
      esModuleInterop: true,
      module: "esnext",
      moduleResolution: "bundler",
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: "preserve",
      incremental: true,
      plugins: [
        {
          name: "next"
        }
      ],
      baseUrl: ".",
      paths: {
        "@/*": ["./src/*"]
      }
    },
    include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
    exclude: ["node_modules"]
  };

  await fs.writeJSON(
    path.join(options.targetDir, 'tsconfig.json'),
    tsConfig,
    { spaces: 2 }
  );
}

async function createNextjsSourceFiles(options: ProjectOptions): Promise<void> {
  // Create src directory structure
  const srcDir = path.join(options.targetDir, 'src');
  const appDir = path.join(srcDir, 'app');
  const componentsDir = path.join(srcDir, 'components');
  const libDir = path.join(srcDir, 'lib');

  await fs.ensureDir(appDir);
  await fs.ensureDir(componentsDir);
  await fs.ensureDir(libDir);

  // Create app layout
  const layout = `import './globals.css'
import { Inter } from 'next/font/google'
import { PushChainProviders } from '@/providers/PushChainProviders'
import type { Metadata } from 'next'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '${options.projectName}',
  description: 'A Push Chain application built with Next.js - enabling universal blockchain access and shared state management.',
  keywords: ['Push Chain', 'blockchain', 'Web3', 'universal wallet', 'Next.js'],
  authors: [{ name: '${options.projectName} Team' }],
  creator: '${options.projectName}',
  publisher: '${options.projectName}',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://your-domain.com'), // Replace with your actual domain
  openGraph: {
    title: '${options.projectName}',
    description: 'A Push Chain application built with Next.js',
    url: 'https://your-domain.com', // Replace with your actual URL
    siteName: '${options.projectName}',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '${options.projectName}',
    description: 'A Push Chain application built with Next.js',
    creator: '@your_twitter_handle', // Replace with your Twitter handle
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <PushChainProviders>
          {children}
        </PushChainProviders>
      </body>
    </html>
  )
}`;

  await fs.writeFile(path.join(appDir, 'layout.tsx'), layout);

  // Create main page
  const page = `'use client'

import { PushUniversalAccountButton, usePushWalletContext } from '@pushchain/ui-kit'${options.shadcn ? `
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'` : ''}

export default function Home() {
  const { universalAccount } = usePushWalletContext();

  console.log("universalAccount", universalAccount);

  return (${options.shadcn ? `
    <main className="min-h-screen bg-background p-8">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">
            Welcome to ${options.projectName}
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Your Push Chain application is ready to go!
          </p>
        </div>
        
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Push Chain Integration
              <Badge variant={universalAccount ? "default" : "secondary"}>
                {universalAccount ? "Connected" : "Not Connected"}
              </Badge>
            </CardTitle>
            <CardDescription>
              Connect your universal account to start using Push Chain features
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              <PushUniversalAccountButton />
            </div>
            
            {universalAccount && (
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-2">Account Details:</h3>
                <pre className="text-sm overflow-auto">
                  {JSON.stringify(universalAccount, null, 2)}
                </pre>
              </div>
            )}
            
            <div className="text-sm text-muted-foreground mt-6">
              <p><strong>Next steps:</strong></p>
              <ul className="list-disc list-inside space-y-1 mt-2">
                <li>Configure your Push Chain settings in providers/PushChainProviders.tsx</li>
                <li>Customize the app metadata in app/layout.tsx</li>
                <li>Add your chain configuration and RPC URLs</li>
                <li>Explore the @pushchain/ui-kit for more components</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>` : `
    <main style={{ minHeight: '100vh', padding: '2rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            Welcome to ${options.projectName}
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '2rem' }}>
            Your Push Chain application is ready to go!
          </p>
        </div>
        
        <div style={{ 
          maxWidth: '600px', 
          margin: '0 auto', 
          padding: '2rem', 
          border: '1px solid #ddd', 
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <h2 style={{ marginBottom: '1rem' }}>Push Chain Integration</h2>
          <div style={{ marginBottom: '1rem' }}>
            <span style={{
              padding: '4px 8px',
              borderRadius: '4px',
              backgroundColor: universalAccount ? '#22c55e' : '#6b7280',
              color: 'white',
              fontSize: '12px'
            }}>
              {universalAccount ? "Connected" : "Not Connected"}
            </span>
          </div>
          
          <div style={{ marginBottom: '2rem' }}>
            <PushUniversalAccountButton />
          </div>
          
          {universalAccount && (
            <div style={{ 
              marginTop: '2rem', 
              padding: '1rem', 
              backgroundColor: '#f5f5f5', 
              borderRadius: '6px',
              textAlign: 'left'
            }}>
              <h3 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Account Details:</h3>
              <pre style={{ fontSize: '0.8rem', overflow: 'auto' }}>
                {JSON.stringify(universalAccount, null, 2)}
              </pre>
            </div>
          )}
          
          <div style={{ fontSize: '0.9rem', color: '#666', marginTop: '2rem', textAlign: 'left' }}>
            <p><strong>Next steps:</strong></p>
            <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
              <li>Configure your Push Chain settings in providers/PushChainProviders.tsx</li>
              <li>Customize the app metadata in app/layout.tsx</li>
              <li>Add your chain configuration and RPC URLs</li>
              <li>Explore the @pushchain/ui-kit for more components</li>
            </ul>
          </div>
        </div>
      </div>
    </main>`}
  )
}`;

  await fs.writeFile(path.join(appDir, 'page.tsx'), page);

  // Create global CSS
  const globalCss = options.shadcn ? `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}` : `body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}`;

  await fs.writeFile(path.join(appDir, 'globals.css'), globalCss);
}

async function createPushChainIntegration(options: ProjectOptions): Promise<void> {
  // Create providers directory
  const providersDir = path.join(options.targetDir, 'src', 'providers');
  await fs.ensureDir(providersDir);
  
  // Create PushChainProviders.tsx following your pattern but with Next.js specific comments
  const pushchainProviders = `'use client'

import {
  PushUI,
  PushUniversalWalletProvider,
  type AppMetadata,
  type ProviderConfigProps,
} from "@pushchain/ui-kit";

/**
 * PushChainProviders Component for Next.js
 * 
 * This component wraps your entire Next.js application with Push Chain's Universal Wallet Provider.
 * It configures the wallet connection options, network settings, and app metadata.
 * 
 * Configuration Guide:
 * - network: Choose between MAINNET, TESTNET, or DEV
 * - login: Configure authentication methods (email, google, wallet)
 * - modal: Customize the UI appearance and behavior
 * - chainConfig: Add your custom RPC endpoints
 * - appMetadata: Brand your app with logo, title, and description
 * 
 * Next.js Specific Notes:
 * - This component uses 'use client' directive for client-side functionality
 * - Environment variables should be prefixed with NEXT_PUBLIC_ for client access
 * - Metadata is also configured in app/layout.tsx for SEO
 */

const PushChainProviders = ({ children }: { children: React.ReactNode }) => {
  // Wallet configuration - customize these settings for your app
  const walletConfig: ProviderConfigProps = {
    // Network selection: MAINNET for production, TESTNET for development
    network: PushUI.CONSTANTS.PUSH_NETWORK.TESTNET,
    
    // Login options - enable/disable authentication methods
    login: {
      email: true,        // Allow email authentication
      google: true,       // Allow Google OAuth
      wallet: {
        enabled: true,    // Allow wallet connection (MetaMask, etc.)
      },
      appPreview: true,   // Show app preview in login modal
    },
    
    // Modal UI customization
    modal: {
      // Layout: SPLIT (side-by-side) or STACKED (vertical)
      loginLayout: PushUI.CONSTANTS.LOGIN.LAYOUT.SPLIT,
      
      // Connected wallet display: HOVER (on hover) or FULL (always visible)
      connectedLayout: PushUI.CONSTANTS.CONNECTED.LAYOUT.HOVER,
      
      // Show app preview in modals
      appPreview: true,
      
      // Background interaction when modal is open: BLUR or NONE
      connectedInteraction: PushUI.CONSTANTS.CONNECTED.INTERACTION.BLUR,
    },
    
    // Chain configuration - add your custom RPC endpoints here
    chainConfig: {
      rpcUrls: {
        // Ethereum Sepolia testnet (for testing)
        "eip155:11155111": ["https://sepolia.gateway.tenderly.co/"],
        
        // Add more chains as needed:
        // "eip155:1": ["https://mainnet.infura.io/v3/YOUR_PROJECT_ID"], // Ethereum Mainnet
        // "eip155:137": ["https://polygon-rpc.com/"], // Polygon
        // "eip155:42161": ["https://arb1.arbitrum.io/rpc"], // Arbitrum
        // "eip155:10": ["https://mainnet.optimism.io"], // Optimism
        // "eip155:8453": ["https://mainnet.base.org"], // Base
      },
    },
  };

  // App metadata - customize with your app's branding
  const appMetadata: AppMetadata = {
    // Your app's logo URL (can be a URL or base64 data URI)
    logoUrl: "https://avatars.githubusercontent.com/u/64157541?v=4",
    
    // Your app's display name
    title: "${options.projectName}",
    
    // Brief description of your app (shown in wallet connection prompts)
    description:
      "Push Chain is a shared state L1 blockchain that allows all chains to unify, enabling apps of any chain to be accessed by users of any chain.",
  };

  return (
    <PushUniversalWalletProvider config={walletConfig} app={appMetadata}>
      {children}
    </PushUniversalWalletProvider>
  );
};

export { PushChainProviders };`;

  await fs.writeFile(path.join(providersDir, 'PushChainProviders.tsx'), pushchainProviders);

  // Create .env.local file for Next.js with configuration notes
  const envFile = `# Push Chain Configuration for Next.js
# 
# This file contains environment variables for your Push Chain application.
# In Next.js, client-side variables must be prefixed with NEXT_PUBLIC_
#
# IMPORTANT: Never commit sensitive API keys to version control!
# This file (.env.local) is automatically ignored by Git.

# Push Chain Network Configuration
# Options: mainnet, testnet, dev
NEXT_PUBLIC_PUSHCHAIN_NETWORK=testnet

# Optional: Custom API endpoints (if you have specific requirements)
# NEXT_PUBLIC_PUSHCHAIN_API_ENDPOINT=https://your-custom-endpoint.com

# Optional: App-specific configuration
# NEXT_PUBLIC_APP_NAME=${options.projectName}
# NEXT_PUBLIC_APP_VERSION=1.0.0

# Server-side only variables (without NEXT_PUBLIC_ prefix)
# These are only available in API routes and server components
# PRIVATE_API_KEY=your_private_key_here`;

  await fs.writeFile(path.join(options.targetDir, '.env.local'), envFile);
}

async function createESLintConfig(options: ProjectOptions): Promise<void> {
  const eslintConfig = {
    extends: [
      "next/core-web-vitals",
      "@typescript-eslint/recommended"
    ],
    parser: "@typescript-eslint/parser",
    plugins: ["@typescript-eslint"],
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/no-explicit-any": "warn"
    }
  };

  await fs.writeJSON(
    path.join(options.targetDir, '.eslintrc.json'),
    eslintConfig,
    { spaces: 2 }
  );
}

async function createTailwindConfig(options: ProjectOptions): Promise<void> {
  const tailwindConfig = `/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}`;

  await fs.writeFile(
    path.join(options.targetDir, 'tailwind.config.js'),
    tailwindConfig
  );

  // PostCSS config
  const postcssConfig = `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`;

  await fs.writeFile(
    path.join(options.targetDir, 'postcss.config.js'),
    postcssConfig
  );
}

async function createShadcnConfig(options: ProjectOptions): Promise<void> {
  const componentsJson = {
    "$schema": "https://ui.shadcn.com/schema.json",
    "style": "default",
    "rsc": true,
    "tsx": true,
    "tailwind": {
      "config": "tailwind.config.js",
      "css": "src/app/globals.css",
      "baseColor": "slate",
      "cssVariables": true
    },
    "aliases": {
      "components": "@/components",
      "utils": "@/lib/utils"
    }
  };

  await fs.writeJSON(
    path.join(options.targetDir, 'components.json'),
    componentsJson,
    { spaces: 2 }
  );

  // Create basic shadcn components
  const componentsDir = path.join(options.targetDir, 'src', 'components', 'ui');
  await fs.ensureDir(componentsDir);

  // Button component
  const buttonComponent = `import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }`;

  await fs.writeFile(path.join(componentsDir, 'button.tsx'), buttonComponent);

  // Card component
  const cardComponent = `import * as React from "react"

import { cn } from "@/lib/utils"

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-lg border bg-card text-card-foreground shadow-sm",
      className
    )}
    {...props}
  />
))
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
))
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...props} />
))
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }`;

  await fs.writeFile(path.join(componentsDir, 'card.tsx'), cardComponent);

  // Badge component
  const badgeComponent = `import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }`;

  await fs.writeFile(path.join(componentsDir, 'badge.tsx'), badgeComponent);

  // Utils file
  const libDir = path.join(options.targetDir, 'src', 'lib');
  const utilsFile = `import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}`;

  await fs.writeFile(path.join(libDir, 'utils.ts'), utilsFile);
}
