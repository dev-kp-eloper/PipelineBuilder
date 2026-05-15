# ============================================================================
# DOCKERFILE — Pipeline Builder Frontend (React + Nginx)
# ============================================================================
#
# This uses a "MULTI-STAGE BUILD" — one of Docker's most powerful features.
#
# WHAT IS A MULTI-STAGE BUILD?
# Instead of one big image that contains BOTH build tools AND runtime files,
# we use TWO stages:
#   Stage 1 ("build")  → Install Node.js, npm, build the React app
#   Stage 2 ("serve")  → Copy ONLY the built files into a tiny Nginx image
#
# The result? Our final image is ~25MB instead of ~1GB!
# Stage 1 is thrown away — only Stage 2 becomes the final image.
#
# HOW TO BUILD:
#   docker build -t pipeline-frontend .
#
# HOW TO RUN:
#   docker run -p 3000:80 pipeline-frontend
#
# ============================================================================


# ============================================================================
# STAGE 1: BUILD — Compile the React Application
# ============================================================================
# "AS build" gives this stage a name so we can reference it later.
# This entire stage is TEMPORARY — it won't be in the final image.
# ---------------------------------------------------------------------------
FROM node:20-alpine AS build

# Set working directory for the build process
WORKDIR /app

# ---------------------------------------------------------------------------
# Copy package files first for layer caching (same trick as backend)
# If dependencies haven't changed, Docker skips the npm install step.
# ---------------------------------------------------------------------------
COPY package*.json ./

# ---------------------------------------------------------------------------
# Install ALL dependencies (including devDependencies)
# Unlike the backend, we NEED devDependencies here because:
#   - react-scripts (a devDependency) is required to run "npm run build"
#   - After building, these tools are no longer needed
#   - They'll be discarded when we move to Stage 2
# ---------------------------------------------------------------------------
RUN npm ci

# ---------------------------------------------------------------------------
# Copy the entire frontend source code
# ---------------------------------------------------------------------------
COPY . .

# ---------------------------------------------------------------------------
# Build the React application for production
# 
# "npm run build" runs "react-scripts build" which:
#   1. Transpiles JSX → JavaScript (Babel)
#   2. Bundles all modules into optimized chunks (Webpack)
#   3. Minifies HTML, CSS, and JavaScript
#   4. Generates a "build/" directory with static files
#
# These static files are ALL we need to serve the app — no Node.js required!
# ---------------------------------------------------------------------------
RUN npm run build


# ============================================================================
# STAGE 2: SERVE — Serve with Nginx (Production Web Server)
# ============================================================================
# WHAT IS NGINX?
# Nginx (pronounced "engine-x") is a high-performance web server.
# It's MUCH more efficient at serving static files than Node.js.
#
# WHY NOT "npm start"?
#   - react-scripts start runs a development server (slow, unoptimized)
#   - It includes hot-reloading, source maps, etc. (not needed in production)
#   - Nginx can handle thousands of concurrent connections efficiently
#
# "nginx:alpine" is only ~25MB — our final image will be tiny!
# ---------------------------------------------------------------------------
FROM nginx:alpine AS serve

# ---------------------------------------------------------------------------
# Copy our custom Nginx configuration
# This config handles:
#   - Serving the React SPA (Single Page Application)
#   - Client-side routing (React Router)
#   - Proxying API calls to the backend
#   - Gzip compression for performance
# ---------------------------------------------------------------------------
COPY nginx.conf /etc/nginx/conf.d/default.conf

# ---------------------------------------------------------------------------
# Copy the built React files FROM Stage 1
# 
# "--from=build" tells Docker: "Copy from the 'build' stage, not from my host"
# We're extracting ONLY the build output, leaving behind:
#   - node_modules (hundreds of MBs)
#   - Source code (.js, .jsx files)
#   - Build tools (webpack, babel, etc.)
#
# /usr/share/nginx/html is Nginx's default directory for serving files.
# ---------------------------------------------------------------------------
COPY --from=build /app/build /usr/share/nginx/html

# ---------------------------------------------------------------------------
# Expose port 80 (Nginx's default HTTP port)
# When running: docker run -p 3000:80 pipeline-frontend
#   → Host port 3000 maps to container port 80
#   → You access the app at http://localhost:3000
# ---------------------------------------------------------------------------
EXPOSE 80

# ---------------------------------------------------------------------------
# Start Nginx
#
# "daemon off" tells Nginx to run in the foreground instead of as a
# background service. This is REQUIRED in Docker because:
#   - Docker expects PID 1 (the main process) to stay running
#   - If Nginx daemonizes (goes to background), Docker thinks it exited
#   - The container would immediately stop
# ---------------------------------------------------------------------------
CMD ["nginx", "-g", "daemon off;"]
