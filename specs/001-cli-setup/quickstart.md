# Quickstart Guide: Project Initialization

**Feature**: 001-cli-setup
**Target Audience**: Developers setting up the project for the first time
**Estimated Time**: 5 minutes

## Prerequisites

Before starting, ensure you have:

- **Node.js 18+** installed ([download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Git** (for cloning the repository)
- Terminal/command line access

### Verify Prerequisites

```bash
# Check Node.js version (should be 18 or higher)
node --version

# Check npm is available
npm --version

# Check Git is available
git --version
```

## Setup Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd megaverse
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- TypeScript compiler
- tsx (TypeScript execution runtime)
- ESLint and Prettier (code quality tools)
- Jest (testing framework)
- All other project dependencies

**Expected Duration**: 30-60 seconds

### 3. Verify Installation

Run the megaverse create command:

```bash
npm run megaverse-create
```

**Expected Output**:
```
Let's create the megaverse!
```

**What This Confirms**:
- ✅ Dependencies installed correctly
- ✅ TypeScript execution working
- ✅ npm scripts configured properly
- ✅ Project structure initialized
- ✅ Your development environment is ready

### 4. Verify Code Quality Tools (Optional)

Check that linting works:

```bash
npm run lint
```

Check that formatting works:

```bash
npm run format:check
```

## Troubleshooting

### Command Not Found: `npm run megaverse-create`

**Problem**: Script not defined in package.json

**Solution**: Ensure you're in the project root directory where package.json is located

```bash
# Check you're in the right directory
ls package.json

# If not, navigate to project root
cd path/to/megaverse
```

### "Cannot find module" Errors

**Problem**: Dependencies not installed

**Solution**: Run npm install

```bash
npm install
```

### Node.js Version Too Old

**Problem**: Node.js version below 18

**Solution**: Upgrade Node.js

```bash
# Check current version
node --version

# Install Node.js 18+ from https://nodejs.org/
# Or use nvm (Node Version Manager):
nvm install 18
nvm use 18
```

### Permission Errors

**Problem**: Insufficient permissions to install packages

**Solution** (macOS/Linux):
```bash
# Don't use sudo with npm
# Instead, fix npm permissions:
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
export PATH=~/.npm-global/bin:$PATH
```

**Solution** (Windows):
Run terminal as Administrator

## Next Steps

After successful setup:

1. **Explore the codebase**:
   - `src/cli/` - CLI adapter (entry point)
   - `src/services/` - Business logic (future)
   - `src/models/` - Domain models (future)
   - `src/clients/` - External API clients (future)

2. **Run tests** (when available):
   ```bash
   npm test
   ```

3. **Start developing**:
   - Check the `specs/` directory for feature specifications
   - Follow the spec-driven development workflow
   - Use `/speckit.*` commands for new features

## Development Workflow

This project uses spec-driven development:

```bash
# 1. Create a feature specification
/speckit.specify <feature description>

# 2. Clarify requirements (if needed)
/speckit.clarify

# 3. Generate implementation plan
/speckit.plan

# 4. Create task list
/speckit.tasks

# 5. Implement the feature
/speckit.implement
```

## Success Criteria Validation

Validate that you've met the feature success criteria:

- ✅ **SC-001**: Command executed successfully on first attempt after setup
- ✅ **SC-002**: Command completed in under 3 seconds
- ✅ **SC-003**: Command works on your operating system (macOS/Linux/Windows)
- ✅ **SC-004**: Your environment is verified and ready for development

## Getting Help

If you encounter issues not covered in troubleshooting:

1. Check the project documentation in `docs/`
2. Review the constitution at `.specify/memory/constitution.md`
3. Check project guidelines in `CLAUDE.md`
4. Contact the development team

## Summary

You should now have:
- ✅ Project cloned and dependencies installed
- ✅ Verified the environment with `npm run megaverse-create`
- ✅ Confirmed the message "Let's create the megaverse!" appears
- ✅ Ready to start development

**Total setup time**: ~5 minutes

Welcome to the Megaverse project! 🚀
