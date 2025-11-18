# SWC Setup Guide

## Overview
SWC (Speedy Web Compiler) has been configured for the NestJS backend to provide significantly faster build and development times compared to the default TypeScript compiler.

## What Was Changed

### 1. NestJS CLI Configuration (`nest-cli.json`)
- Added `"builder": "swc"` to use SWC as the default builder
- Set `"typeCheck": false` to skip type checking during build (use separate typecheck command)

### 2. SWC Configuration (`.swcrc`)
Created a new `.swcrc` file with optimized settings:
- TypeScript syntax support with decorators
- Metadata reflection for NestJS decorators
- CommonJS module output
- Source maps enabled for debugging
- Target ES2021 for modern JavaScript features

### 3. Updated Scripts (`package.json`)

#### Backend Scripts (elevator-inquiry-nestjs):
- `npm run build` - Default build (now uses SWC automatically)
- `npm run build:swc` - Explicit SWC build
- `npm run start:dev` - Development mode (now uses SWC automatically)
- `npm run start:dev:swc` - Explicit SWC development mode
- `npm run typecheck` - Run TypeScript type checking separately

#### Root Scripts:
- `npm run backend:swc` - Start backend with SWC
- `npm run build:swc` - Build all projects (backend with SWC)
- `npm run dev:swc` - Start all services with backend using SWC

## Performance Benefits

### Build Time
- **Before**: TypeScript compiler (typically 2-5 seconds for full builds)
- **After**: SWC (400-500ms as verified) - **~5-10x faster**

### Development Experience
- Faster hot-reload during development
- Near-instant compilation on file changes
- Reduced CPU usage during watch mode

## How to Use

### ✅ Default Usage (SWC is now the default - no changes needed!)

**Your existing commands now automatically use SWC:**

```bash
# From root directory (MONOREPO)
npm start              # ✅ Backend uses SWC automatically!
npm run backend        # ✅ Uses SWC by default
npm run dev            # ✅ Uses SWC by default
npm run build          # ✅ Uses SWC by default

# From backend directory
npm run build          # ✅ Uses SWC by default
npm run start:dev      # ✅ Uses SWC by default
```

**No need to change your workflow!** The configuration in `nest-cli.json` makes SWC the default builder.

### Explicit SWC Usage
```bash
# From backend directory
npm run build:swc
npm run start:dev:swc

# From root directory
npm run backend:swc
npm run dev:swc
```

### Type Checking
Since SWC doesn't perform type checking (for speed), run this separately:
```bash
cd elevator-inquiry-nestjs
npm run typecheck
```

## Production Deployment

The production build now uses SWC automatically:
```bash
npm run build        # Builds with SWC
npm run start:prod   # Runs the compiled code
```

## Verification

Build test results:
```
>  SWC  Running...
Successfully compiled: 57 files with swc (405.57ms)
```

All 57 TypeScript files compiled successfully in just 405ms! ✅

## Important Notes

1. **Type Safety**: While SWC is much faster, it doesn't perform type checking. Use `npm run typecheck` before committing code.

2. **IDE Support**: Your IDE (VSCode) will still show TypeScript errors in real-time, so you won't miss type issues.

3. **Decorators**: SWC fully supports NestJS decorators and metadata reflection, so all your existing code works without changes.

4. **Debugging**: Source maps are enabled, so debugging works exactly as before.

## Circular Dependency Fix

⚠️ **Important**: A circular dependency between `User` and `Inquiry` entities was fixed to work with SWC.

**What was changed:**
- Entity relations now use **string-based references** instead of direct imports
- Changed from `@OneToMany(() => Inquiry, ...)` to `@OneToMany('Inquiry', ...)`
- This avoids circular imports that SWC's compilation order exposes

**Impact:** No functionality changes, all TypeORM features work identically.

For details, see: `SWC_CIRCULAR_DEPENDENCY_FIX.md`

## Troubleshooting

If you encounter any issues:

1. **Circular Dependency Errors**: Use string-based entity references in TypeORM decorators instead of importing entity classes.

2. Clear the build directory:
   ```bash
   cd elevator-inquiry-nestjs
   rm -rf dist
   npm run build
   ```

3. Verify SWC packages are installed:
   ```bash
   npm list @swc/core @swc/cli
   ```

4. Check the build output for errors:
   ```bash
   npm run build --verbose
   ```

## Rollback (if needed)

To revert to the default TypeScript compiler, edit `nest-cli.json`:
```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
```

Remove or comment out the `"builder": "swc"` and `"typeCheck": false` lines.

