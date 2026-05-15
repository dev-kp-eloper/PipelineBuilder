# ============================================================================
# DOCKERFILE — Pipeline Builder Backend (Node.js/Express API)
# ============================================================================
#
# WHAT IS A DOCKERFILE?
# A Dockerfile is a text file containing instructions to build a Docker image.
# Think of it as a "recipe" — each line is a step that adds a layer to your
# final container image. Docker reads these instructions top-to-bottom and
# creates an image you can run anywhere.
#
# HOW TO BUILD THIS IMAGE:
#   docker build -t pipeline-backend .
#
# HOW TO RUN THIS IMAGE:
#   docker run -p 8000:8000 pipeline-backend
#
# ============================================================================

# ---------------------------------------------------------------------------
# STEP 1: Choose the Base Image
# ---------------------------------------------------------------------------
# FROM tells Docker which "starting point" image to use.
#
# "node:20-alpine" means:
#   - node    → official Node.js image from Docker Hub
#   - 20      → Node.js version 20 (LTS = Long Term Support, most stable)
#   - alpine  → Built on Alpine Linux, a tiny Linux distro (~5MB)
#              This makes our final image MUCH smaller than using "node:20"
#              (alpine ≈ 120MB vs full ≈ 900MB)
#
# WHY ALPINE?
#   Smaller images = faster downloads, less storage, smaller attack surface.
# ---------------------------------------------------------------------------
FROM node:20-alpine

# ---------------------------------------------------------------------------
# STEP 2: Set the Working Directory Inside the Container
# ---------------------------------------------------------------------------
# WORKDIR sets the "current folder" inside the container.
# All subsequent commands (COPY, RUN, CMD) will execute from this path.
#
# If /app doesn't exist, Docker creates it automatically.
#
# Think of it like doing "cd /app" — but permanently for the rest of
# the Dockerfile and when the container runs.
# ---------------------------------------------------------------------------
WORKDIR /app

# ---------------------------------------------------------------------------
# STEP 3: Copy ONLY package files first (Layer Caching Optimization)
# ---------------------------------------------------------------------------
# WHY COPY package*.json FIRST?
# Docker caches each layer. If a layer hasn't changed, Docker reuses
# the cached version instead of re-running it. By copying package files
# BEFORE the source code:
#
#   1. Docker runs "npm install" and caches that layer
#   2. Next time you change YOUR code (main.js, etc.), Docker sees that
#      package.json hasn't changed, so it SKIPS npm install (uses cache)
#   3. This saves MINUTES on every rebuild!
#
# Without this trick, changing ANY file would trigger a full npm install.
#
# "package*.json" matches both "package.json" AND "package-lock.json"
# ---------------------------------------------------------------------------
COPY package*.json ./

# ---------------------------------------------------------------------------
# STEP 4: Install Dependencies
# ---------------------------------------------------------------------------
# RUN executes a command during the BUILD process (not at runtime).
#
# "npm ci" is like "npm install" but:
#   - It's FASTER (skips some checks)
#   - It's DETERMINISTIC (uses exact versions from package-lock.json)
#   - It's CLEANER (deletes node_modules first)
#   - It's designed for CI/CD and Docker builds
#
# "--omit=dev" skips devDependencies (jest, nodemon, supertest)
# because we don't need testing tools in the production container.
# This makes the image smaller and more secure.
# ---------------------------------------------------------------------------
RUN npm ci --omit=dev

# ---------------------------------------------------------------------------
# STEP 5: Copy the Rest of the Source Code
# ---------------------------------------------------------------------------
# Now we copy everything else from our project into the container.
# The "." means "current directory on host" → "current directory in container"
#
# Files listed in .dockerignore will be excluded (node_modules, .git, etc.)
# This is why we have a .dockerignore file — see backend/.dockerignore
# ---------------------------------------------------------------------------
COPY . .

# ---------------------------------------------------------------------------
# STEP 6: Expose the Port
# ---------------------------------------------------------------------------
# EXPOSE is documentation — it tells other developers (and Docker tools)
# which port this container listens on. It does NOT actually open the port.
#
# To actually map the port, use: docker run -p 8000:8000
# The format is: -p HOST_PORT:CONTAINER_PORT
#
# Our Express server (main.js) listens on port 8000.
# ---------------------------------------------------------------------------
EXPOSE 8000

# ---------------------------------------------------------------------------
# STEP 7: Define the Startup Command
# ---------------------------------------------------------------------------
# CMD specifies the command that runs when a container STARTS.
# (RUN runs during BUILD; CMD runs during RUN)
#
# We use the "exec form" (JSON array) instead of "shell form" (string):
#   CMD ["node", "main.js"]     ← exec form  (preferred)
#   CMD node main.js            ← shell form (not recommended)
#
# WHY EXEC FORM?
#   - Runs "node" as PID 1 (receives OS signals like SIGTERM properly)
#   - With shell form, "sh" is PID 1, and node might not get shutdown signals
#   - This matters for graceful shutdowns in production
#
# We use "node main.js" instead of "npm start" because:
#   - npm adds an unnecessary wrapper process
#   - Direct node execution is more efficient in containers
# ---------------------------------------------------------------------------
CMD ["node", "main.js"]
