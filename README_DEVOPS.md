# 🚀 DevOps Guide — Pipeline Builder

> **A complete educational guide** to the Docker, GitHub Actions, and Kubernetes setup in this project. Every concept is explained so you can learn, use, and explain it in interviews or team discussions.

---

## 📑 Table of Contents

1. [Prerequisites](#-prerequisites)
2. [Project Architecture](#-project-architecture)
3. [Docker — Containerization](#-docker--containerization)
4. [Docker Compose — Multi-Container Orchestration](#-docker-compose--multi-container-orchestration)
5. [GitHub Actions — CI/CD Pipeline](#-github-actions--cicd-pipeline)
6. [Kubernetes — Container Orchestration](#-kubernetes--container-orchestration)
7. [Running on Minikube](#-running-on-minikube--step-by-step)
8. [Troubleshooting](#-troubleshooting)
9. [Glossary](#-glossary)

---

## 🛠 Prerequisites

Install these tools before getting started:

| Tool | Purpose | Install Guide |
|------|---------|---------------|
| **Docker Desktop** | Build and run containers | [docker.com/get-started](https://docs.docker.com/get-docker/) |
| **kubectl** | Command-line tool for Kubernetes | [kubernetes.io/docs](https://kubernetes.io/docs/tasks/tools/) |
| **Minikube** | Local Kubernetes cluster | [minikube.sigs.k8s.io](https://minikube.sigs.k8s.io/docs/start/) |
| **Node.js 20+** | JavaScript runtime (for local dev) | [nodejs.org](https://nodejs.org/) |

### Verify Installation

```bash
docker --version          # Docker version 24.x+
docker-compose --version  # Docker Compose version 2.x+
kubectl version --client  # Client Version: v1.28+
minikube version          # minikube version: v1.32+
node --version            # v20.x+
```

---

## 🏗 Project Architecture

```
PipelineBuilder/
├── backend/                    # Node.js/Express API (port 8000)
│   ├── Dockerfile              # 🐳 Container recipe for the API
│   ├── .dockerignore           # Files excluded from Docker builds
│   ├── .eslintrc.json          # Linting rules for CI pipeline
│   ├── main.js                 # Express server entry point
│   ├── graphUtils.js           # DAG validation (Kahn's algorithm)
│   ├── api.test.js             # API endpoint tests (Jest + Supertest)
│   └── graphUtils.test.js      # Graph utility tests (Jest)
│
├── frontend/                   # React app with ReactFlow (port 3000)
│   ├── Dockerfile              # 🐳 Multi-stage build (Node → Nginx)
│   ├── .dockerignore           # Files excluded from Docker builds
│   ├── nginx.conf              # Nginx config (SPA routing + API proxy)
│   ├── src/                    # React source code
│   └── public/                 # Static assets
│
├── k8s/                        # ☸ Kubernetes manifests
│   ├── backend-deployment.yaml # Backend pods (2 replicas)
│   ├── frontend-deployment.yaml# Frontend pod
│   ├── mongodb-deployment.yaml # Database pod + persistent storage
│   ├── services.yaml           # Network routing rules
│   └── configmap.yaml          # Environment configuration
│
├── .github/workflows/
│   └── pipeline-ci.yml         # 🔄 GitHub Actions CI/CD pipeline
│
├── docker-compose.yml          # 🐳 Multi-container orchestration
├── .gitignore                  # Git ignore rules
└── README_DEVOPS.md            # 📖 This file!
```

### How the Services Connect

```
┌─────────────────────────────────────────────────┐
│                  User's Browser                 │
│              http://localhost:3000               │
└──────────────────┬──────────────────────────────┘
                   │
                   ▼
┌──────────────────────────────────────┐
│        Frontend (Nginx :80)          │
│   Serves React build files           │
│   Proxies /api/* to backend          │
└──────────────────┬───────────────────┘
                   │ /api/* requests
                   ▼
┌──────────────────────────────────────┐
│       Backend (Express :8000)        │
│   POST /pipelines/parse              │
│   DAG validation + metrics           │
└──────────────────┬───────────────────┘
                   │ (future use)
                   ▼
┌──────────────────────────────────────┐
│       MongoDB (:27017)               │
│   Pipeline data storage              │
└──────────────────────────────────────┘
```

---

## 🐳 Docker — Containerization

### What is Docker?

Docker packages your application and ALL its dependencies (Node.js, npm packages, OS libraries) into a single, portable unit called a **container**.

**Without Docker:** "It works on my machine!" — different versions, missing dependencies, OS differences.

**With Docker:** "It works in this container!" — identical environment everywhere.

### Key Concepts

| Concept | Explanation | Analogy |
|---------|-------------|---------|
| **Image** | A read-only template with your app + dependencies | A recipe/blueprint |
| **Container** | A running instance of an image | A dish made from the recipe |
| **Dockerfile** | Instructions to build an image | The recipe itself |
| **Layer** | Each Dockerfile instruction creates a cached layer | Steps in the recipe |
| **Registry** | Storage for images (Docker Hub, GitHub Container Registry) | A cookbook library |

### Building Images

```bash
# Build the backend image
# -t = tag (name) the image
# . = use the current directory as build context
cd backend
docker build -t pipeline-backend .

# Build the frontend image (multi-stage)
cd frontend
docker build -t pipeline-frontend .
```

### Running Containers

```bash
# Run the backend
# -p 8000:8000 maps host port to container port
# -d runs in detached (background) mode
docker run -d -p 8000:8000 --name backend pipeline-backend

# Run the frontend
docker run -d -p 3000:80 --name frontend pipeline-frontend

# View running containers
docker ps

# View container logs
docker logs backend -f     # -f = follow (live)

# Stop and remove containers
docker stop backend frontend
docker rm backend frontend
```

### Understanding the Backend Dockerfile

```dockerfile
FROM node:20-alpine       # 1. Start with Node.js on Alpine Linux (~120MB)
WORKDIR /app              # 2. Set working directory
COPY package*.json ./     # 3. Copy package files (for layer caching)
RUN npm ci --omit=dev     # 4. Install production dependencies only
COPY . .                  # 5. Copy source code
EXPOSE 8000               # 6. Document the port (informational)
CMD ["node", "main.js"]   # 7. Start the server
```

### Understanding the Frontend Dockerfile (Multi-Stage)

```dockerfile
# STAGE 1: Build
FROM node:20-alpine AS build   # Full Node.js environment
WORKDIR /app
COPY package*.json ./
RUN npm ci                     # Install ALL dependencies (incl. build tools)
COPY . .
RUN npm run build              # Creates optimized build/ directory

# STAGE 2: Serve
FROM nginx:alpine AS serve     # Tiny web server (~25MB)
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html   # Copy ONLY build output
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Result:** Final image is ~25MB instead of ~1GB because Stage 1 (with node_modules) is discarded!

---

## 🐳 Docker Compose — Multi-Container Orchestration

### What is Docker Compose?

Docker Compose lets you define and manage **multiple containers** as a single application. Instead of running three separate `docker run` commands, you run one: `docker-compose up`.

### Quick Start

```bash
# Build and start ALL services (frontend + backend + MongoDB)
docker-compose up --build

# Start in background (detached mode)
docker-compose up --build -d

# View running services
docker-compose ps

# View logs for all services
docker-compose logs -f

# View logs for one service
docker-compose logs -f backend

# Stop everything
docker-compose down

# Stop and DELETE all data (including MongoDB volume)
docker-compose down -v
```

### What Happens When You Run `docker-compose up --build`

1. Docker reads `docker-compose.yml`
2. Builds the `backend` image from `./backend/Dockerfile`
3. Builds the `frontend` image from `./frontend/Dockerfile`
4. Pulls `mongo:7` from Docker Hub
5. Creates a network (`pipeline-network`) for containers to communicate
6. Creates a volume (`mongo-data`) for MongoDB persistence
7. Starts MongoDB first (no dependencies)
8. Starts Backend (waits for MongoDB via `depends_on`)
9. Starts Frontend (waits for Backend)
10. All services are now running and connected!

### Accessing the Application

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | React app (Pipeline Builder UI) |
| Backend API | http://localhost:8000 | Express API directly |
| API via Proxy | http://localhost:3000/api/pipelines/parse | API through Nginx proxy |
| MongoDB | localhost:27017 | Database (use MongoDB Compass) |

---

## 🔄 GitHub Actions — CI/CD Pipeline

### What is CI/CD?

| Term | Meaning | In This Project |
|------|---------|-----------------|
| **CI** (Continuous Integration) | Automatically test every code change | Lint + Test on every push |
| **CD** (Continuous Delivery) | Automatically build + prepare for deployment | Build Docker images |

### Our Pipeline Flow

```
Push to main / Open PR
        │
        ▼
   ┌─────────┐
   │  LINT    │   ← ESLint checks code quality (~15 seconds)
   └────┬────┘
        │ (if passes)
   ┌────┴────┐
   │         │
   ▼         ▼
┌──────┐  ┌───────┐
│ TEST │  │ BUILD │   ← Run in PARALLEL (~1-2 minutes each)
└──────┘  └───────┘
```

### What Each Job Does

#### 1. Lint Job
- Checks out your code from GitHub
- Installs Node.js 20
- Runs ESLint on backend (using `.eslintrc.json`)
- Runs ESLint on frontend (using React's built-in config)
- **Fails if:** Code has syntax errors or style violations

#### 2. Test Job (needs lint to pass first)
- Runs `npm test` in `./backend` → executes `api.test.js` and `graphUtils.test.js`
- Runs `npm test` in `./frontend` with `CI=true` → executes React tests
- **Fails if:** Any test assertion fails

#### 3. Build Job (needs lint to pass first)
- Uses Docker Buildx for optimized builds
- Builds `pipeline-backend` Docker image
- Builds `pipeline-frontend` Docker image
- Tags images with the commit SHA for traceability
- **Fails if:** Dockerfiles have errors or the build process crashes

### Viewing CI Results

1. Push code to GitHub
2. Go to your repository → **Actions** tab
3. Click on the running workflow to see live progress
4. Green ✅ = all jobs passed, Red ❌ = something failed
5. Click a failed job to see the error logs

---

## ☸ Kubernetes — Container Orchestration

### What is Kubernetes (K8s)?

Kubernetes manages containers **at scale**. While Docker Compose runs containers on ONE machine, Kubernetes can run them across HUNDREDS of machines and handles:

- **Scaling** — Run 2, 10, or 100 copies of your backend
- **Self-healing** — If a container crashes, K8s restarts it automatically
- **Load balancing** — Distributes traffic across healthy containers
- **Rolling updates** — Update your app with zero downtime
- **Service discovery** — Containers find each other by name

### Key Kubernetes Concepts

| Concept | What It Is | Analogy |
|---------|-----------|---------|
| **Pod** | Smallest unit — one or more containers | A single apartment |
| **Deployment** | Manages pods — ensures N replicas are running | The building manager |
| **Service** | Stable network endpoint for a set of pods | The building's address |
| **ConfigMap** | Stores configuration as key-value pairs | A settings file |
| **PVC** | Request for persistent storage | A storage unit rental |
| **Namespace** | Virtual cluster for isolation | A floor in the building |
| **Node** | Physical/virtual machine in the cluster | A server rack |
| **Cluster** | Set of nodes managed by K8s | The entire data center |

### Our Kubernetes Architecture

```
┌─ Kubernetes Cluster (Minikube) ──────────────────────┐
│                                                      │
│  ┌─ ConfigMap ─────────────────────────────────────┐ │
│  │  NODE_ENV=production                            │ │
│  │  MONGO_URI=mongodb://mongodb-service:27017/...  │ │
│  │  PORT=8000                                      │ │
│  └─────────────────────────────────────────────────┘ │
│                                                      │
│  ┌─ Frontend Deployment ──┐  ┌─ Backend Deployment ┐│
│  │  ┌──────────────────┐  │  │  ┌────────────────┐ ││
│  │  │  frontend-pod    │  │  │  │ backend-pod-1  │ ││
│  │  │  (Nginx :80)     │  │  │  │ (Express :8000)│ ││
│  │  └──────────────────┘  │  │  ├────────────────┤ ││
│  │  Replicas: 1           │  │  │ backend-pod-2  │ ││
│  └────────┬───────────────┘  │  │ (Express :8000)│ ││
│           │                  │  └────────────────┘ ││
│           ▼                  │  Replicas: 2        ││
│  ┌─ frontend-service ────┐  └───────┬─────────────┘│
│  │  NodePort :30080       │         │               │
│  └────────────────────────┘         ▼               │
│                             ┌─ backend-service ───┐ │
│                             │  ClusterIP :8000    │ │
│                             └─────────────────────┘ │
│                                      │              │
│                                      ▼              │
│                             ┌─ mongodb-service ──┐  │
│                             │  ClusterIP :27017  │  │
│                             │  ┌──────────────┐  │  │
│                             │  │ mongodb-pod  │  │  │
│                             │  │ (Mongo :27017│  │  │
│                             │  │  + PVC 1Gi)  │  │  │
│                             │  └──────────────┘  │  │
│                             └────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

---

## 🎯 Running on Minikube — Step by Step

### Step 1: Start Minikube

```bash
# Start a local Kubernetes cluster
minikube start

# Verify it's running
kubectl cluster-info
```

### Step 2: Point Docker to Minikube's Docker Daemon

```bash
# This makes "docker build" build images INSIDE Minikube
# instead of your local Docker — so Kubernetes can find them
eval $(minikube docker-env)        # Linux/Mac
# OR for PowerShell:
minikube docker-env --shell powershell | Invoke-Expression
```

### Step 3: Build Docker Images Inside Minikube

```bash
# Build images (Minikube's Docker will store them)
docker build -t pipeline-backend:latest ./backend
docker build -t pipeline-frontend:latest ./frontend
```

### Step 4: Apply Kubernetes Manifests

```bash
# Apply ALL manifests in the k8s/ directory
# Order matters: ConfigMap first, then Deployments, then Services
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/mongodb-deployment.yaml
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/services.yaml

# OR apply everything at once (Kubernetes handles ordering):
kubectl apply -f k8s/
```

### Step 5: Verify Everything is Running

```bash
# Check all pods are Running
kubectl get pods
# Expected output:
# NAME                        READY   STATUS    RESTARTS   AGE
# backend-xxxxx-yyyyy         1/1     Running   0          30s
# backend-xxxxx-zzzzz         1/1     Running   0          30s
# frontend-xxxxx-yyyyy        1/1     Running   0          30s
# mongodb-xxxxx-yyyyy         1/1     Running   0          30s

# Check services
kubectl get services

# Check deployments
kubectl get deployments
```

### Step 6: Access the Application

```bash
# Open the frontend in your browser automatically
minikube service frontend-service

# OR manually get the URL
minikube service frontend-service --url
# → http://192.168.49.2:30080
```

### Step 7: Useful Commands

```bash
# View logs for a specific pod
kubectl logs <pod-name> -f

# View logs for all backend pods
kubectl logs -l tier=backend -f

# Shell into a running pod (for debugging)
kubectl exec -it <pod-name> -- /bin/sh

# Scale the backend to 4 replicas
kubectl scale deployment backend --replicas=4

# Watch pods in real-time
kubectl get pods -w

# Delete everything
kubectl delete -f k8s/

# Stop Minikube
minikube stop
```

---

## 🔧 Troubleshooting

### Docker Issues

| Problem | Solution |
|---------|----------|
| `docker: command not found` | Install Docker Desktop and restart terminal |
| `Cannot connect to Docker daemon` | Start Docker Desktop application |
| `port already in use` | Stop the conflicting process: `netstat -ano \| findstr :8000` |
| Build fails with `npm ci` error | Delete `package-lock.json` and run `npm install` to regenerate |

### Docker Compose Issues

| Problem | Solution |
|---------|----------|
| `network not found` | Run `docker-compose down` then `docker-compose up --build` |
| Container keeps restarting | Check logs: `docker-compose logs backend` |
| MongoDB data corruption | Remove volume: `docker-compose down -v` and restart |

### Kubernetes / Minikube Issues

| Problem | Solution |
|---------|----------|
| `minikube start` fails | Ensure virtualization is enabled in BIOS |
| `ImagePullBackOff` error | Build images inside Minikube: `eval $(minikube docker-env)` then rebuild |
| Pod stuck in `Pending` | Check resources: `kubectl describe pod <name>` |
| Pod in `CrashLoopBackOff` | Check logs: `kubectl logs <pod-name>` |
| Service not accessible | Run `minikube service <service-name>` |
| PVC stuck in `Pending` | Run `minikube addons enable storage-provisioner` |

### GitHub Actions Issues

| Problem | Solution |
|---------|----------|
| Workflow not running | Check file is in `.github/workflows/` directory |
| Tests fail in CI but pass locally | Check `CI=true` environment variable behavior |
| Docker build fails in CI | Check `.dockerignore` isn't excluding needed files |

---

## 📚 Glossary

| Term | Definition |
|------|-----------|
| **Alpine Linux** | A tiny Linux distribution (~5MB) commonly used as a Docker base image for minimal size |
| **Build Context** | The set of files sent to the Docker daemon when building an image (controlled by `.dockerignore`) |
| **CI/CD** | Continuous Integration / Continuous Delivery — automating testing and deployment |
| **ClusterIP** | A Kubernetes Service type that is only accessible within the cluster (internal) |
| **ConfigMap** | A Kubernetes object that stores non-sensitive configuration data as key-value pairs |
| **Container** | A running instance of a Docker image — an isolated process with its own filesystem |
| **Daemon** | A background process. Docker runs as a daemon that manages containers |
| **Deployment** | A Kubernetes resource that manages a set of identical pods and handles scaling/updates |
| **Docker Compose** | A tool for defining and running multi-container Docker applications using a YAML file |
| **Docker Hub** | The default public registry for Docker images (like npm for Node packages) |
| **Dockerfile** | A text file with instructions to build a Docker image — each instruction creates a layer |
| **ESLint** | A JavaScript linting tool that finds and fixes problems in your code |
| **Gzip** | A compression algorithm used to reduce file sizes for faster network transfer |
| **Health Check** | An endpoint that reports whether a service is healthy and ready to handle requests |
| **Image** | A read-only template containing your application, dependencies, and OS — used to create containers |
| **Jest** | A JavaScript testing framework made by Facebook, commonly used with React |
| **kubectl** | The command-line tool for interacting with Kubernetes clusters |
| **Layer** | Each instruction in a Dockerfile creates a cached, reusable layer in the image |
| **Liveness Probe** | A Kubernetes check that determines if a container is still running (kills + restarts if failing) |
| **Load Balancer** | Distributes network traffic across multiple servers/containers to ensure no single one is overwhelmed |
| **Minikube** | A tool that runs a single-node Kubernetes cluster locally for development |
| **Multi-stage Build** | A Dockerfile technique using multiple FROM statements to produce smaller final images |
| **Nginx** | A high-performance web server used to serve static files and as a reverse proxy |
| **Node** | In Kubernetes, a physical or virtual machine that runs pods |
| **NodePort** | A Kubernetes Service type that exposes a port on each node's IP address (external access) |
| **PersistentVolumeClaim** | A request for storage in Kubernetes that survives pod restarts |
| **Pod** | The smallest deployable unit in Kubernetes — wraps one or more containers |
| **Readiness Probe** | A Kubernetes check that determines if a container is ready to receive traffic |
| **Replica** | An identical copy of a pod. Multiple replicas provide high availability and load distribution |
| **Reverse Proxy** | A server that forwards client requests to backend servers (Nginx does this for our API) |
| **Rolling Update** | Updating pods one at a time to achieve zero-downtime deployments |
| **Runner** | In GitHub Actions, a virtual machine that executes your workflow jobs |
| **Service (K8s)** | A stable network endpoint that routes traffic to a set of pods based on label selectors |
| **SPA** | Single Page Application — a web app that loads once and handles routing on the client side |
| **Volume** | Persistent storage that survives container restarts. Used for databases and stateful data |
| **Workflow** | In GitHub Actions, an automated process defined in YAML that runs one or more jobs |
| **YAML** | "YAML Ain't Markup Language" — a human-friendly data format used for configuration files |

---

## 📖 Further Reading

- [Docker Official Docs](https://docs.docker.com/get-started/)
- [Docker Compose Docs](https://docs.docker.com/compose/)
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Kubernetes Official Tutorial](https://kubernetes.io/docs/tutorials/)
- [Minikube Handbook](https://minikube.sigs.k8s.io/docs/handbook/)
- [Nginx Beginner Guide](https://nginx.org/en/docs/beginners_guide.html)

---

*Generated for the Pipeline Builder project. Last updated: May 2026.*
