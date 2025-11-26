# Starting the Bark Wallet Frontend

This guide documents the exact steps to set up and run the Bark Wallet frontend application.

![Bark Wallet Frontend Screenshot](screenshot2.png)

## Prerequisites

Before starting, ensure you have:

1. **Node.js and npm** - Install from [nodejs.org](https://nodejs.org/) or your package manager
   ```bash
   sudo apt-get install nodejs npm
   ```
   
   Verify installation:
   ```bash
   node --version
   npm --version
   ```

2. **Bark Backend (barkd) Running** - The frontend requires the backend API server to be running. See `/home/owner/bark/START_BACKEND.md` for instructions.

   The backend should be running on `http://localhost:8080` and responding to:
   ```bash
   curl http://localhost:8080/ping
   ```
   Should return: `pong`

## Step-by-Step Instructions

### 1. Navigate to the frontend directory

```bash
cd /home/owner/bark-wallet-frontend
```

### 2. Install dependencies

Install all required npm packages:

```bash
npm install
```

This will:
- Download and install all dependencies listed in `package.json`
- Create a `node_modules` directory with all packages
- May take a few minutes on first run

**Note**: You may see some deprecation warnings. These are typically safe to ignore for development.

### 3. Start the development server

```bash
npm run dev
```

This will:
- Start the Vite development server
- Compile the React/TypeScript application
- Serve the frontend on `http://localhost:3000`
- Enable hot module replacement (HMR) for instant updates during development

### 4. Verify the frontend is running

Open your browser and navigate to:

```
http://localhost:3000
```

You should see the Bark Wallet interface.

Alternatively, verify via command line:

```bash
curl http://localhost:3000
```

You should see HTML content with "Bark Wallet" in the title.

## Running in the Background

To run the frontend in the background, you can use:

```bash
nohup npm run dev > /tmp/bark-frontend.log 2>&1 &
```

Or use a process manager like `systemd`, `supervisord`, or `screen`/`tmux`.

## Configuration

### Port Configuration

The frontend is configured to run on port **3000** by default. This is set in `vite.config.ts`:

```typescript
server: {
  port: 3000,
  // ...
}
```

To use a different port, you can:
1. Modify `vite.config.ts`
2. Or set the port via command line: `npm run dev -- --port 3001`

### Backend API Proxy

The frontend is configured to proxy API requests to the backend. This is set in `vite.config.ts`:

```typescript
proxy: {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    secure: false,
  },
}
```

This means:
- Frontend requests to `/api/*` are automatically forwarded to `http://localhost:8080/api/*`
- The backend must be running on port 8080 (or update the proxy target)

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the production bundle
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint to check code quality

## Project Structure

```
bark-wallet-frontend/
├── src/
│   ├── api/          # API client code
│   ├── components/   # React components
│   ├── contexts/     # React contexts (state management)
│   ├── hooks/        # Custom React hooks
│   ├── pages/        # Page components
│   └── utils/        # Utility functions
├── package.json      # Dependencies and scripts
├── vite.config.ts    # Vite configuration
└── tsconfig.json     # TypeScript configuration
```

## Troubleshooting

### "Cannot find module" errors

Make sure you've run `npm install` to install all dependencies.

### "Port 3000 already in use"

Either:
- Stop the process using port 3000
- Use a different port: `npm run dev -- --port 3001`

### "Connection refused" or API errors

Ensure the backend (barkd) is running on port 8080:
```bash
curl http://localhost:8080/ping
```

If it's not responding, start the backend first (see `/home/owner/bark/START_BACKEND.md`).

### "node: command not found"

Install Node.js:
```bash
sudo apt-get install nodejs npm
```

Or use a Node version manager like `nvm`:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

### Build errors

Clear the cache and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

## Development Workflow

1. **Start the backend** (in one terminal):
   ```bash
   cd /home/owner/bark
   ./target/debug/barkd --port 8080 --host 127.0.0.1
   ```

2. **Start the frontend** (in another terminal):
   ```bash
   cd /home/owner/bark-wallet-frontend
   npm run dev
   ```

3. **Open in browser**: Navigate to `http://localhost:3000`

4. **Make changes**: Edit files in `src/` and see changes instantly via hot module replacement

## Quick Start Summary

For a quick reference, here are all the commands in sequence:

```bash
# 1. Navigate to frontend directory
cd /home/owner/bark-wallet-frontend

# 2. Install dependencies (first time only)
npm install

# 3. Start the development server
npm run dev
```

Then open `http://localhost:3000` in your browser.

## Production Build

To create a production build:

```bash
npm run build
```

This creates an optimized production bundle in the `dist/` directory that can be served by any static file server.

To preview the production build:

```bash
npm run preview
```

## Additional Notes

- The frontend uses **Vite** as the build tool for fast development and optimized production builds
- **React 18** with **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Axios** for HTTP requests to the backend API
- The frontend automatically proxies `/api/*` requests to the backend on port 8080

