# 🚀 Visual Pipeline Builder

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/github%20actions-%232671E5.svg?style=for-the-badge&logo=githubactions&logoColor=white)
![Kubernetes](https://img.shields.io/badge/kubernetes-%23326ce5.svg?style=for-the-badge&logo=kubernetes&logoColor=white)

A drag-and-drop Visual Pipeline Builder application that allows users to create, connect, and validate data workflows. 

The project features a **ReactFlow frontend** for intuitive node-based graph editing, a **Node.js/Express backend** that validates Directed Acyclic Graphs (DAGs) using Kahn's algorithm, and a complete **DevOps suite** (Docker, CI/CD, Kubernetes) for robust deployment.

---

## ✨ Features

- **Drag & Drop Canvas**: Build complex pipelines effortlessly using ReactFlow.
- **Multiple Node Types**: Includes specialized nodes like `Input`, `LLM`, `Prompt`, `Output`, `Transform`, `File Input`, and `JSON Output`.
- **Real-time DAG Validation**: Connects to the backend API to parse the graph, calculate metrics, and verify there are no cyclical dependencies.
- **Production-Ready Architecture**: Containerized with Docker, orchestrated with Kubernetes, and automated via GitHub Actions CI/CD.

---

## 🛠 Tech Stack

- **Frontend**: React, ReactFlow, CSS3
- **Backend**: Node.js, Express, Jest (Supertest)
- **Database**: MongoDB (Integrated via containers)
- **DevOps**:
  - Docker & Docker Compose (Multi-stage builds)
  - GitHub Actions (Lint → Test → Build)
  - Kubernetes / Minikube (Replicas, Probes, ConfigMaps)
  - Nginx (Reverse Proxy & Static File Serving)

---

## 🚀 Quick Start (Docker)

The easiest way to run the entire stack (Frontend + Backend + Database) is via Docker Compose.

### Prerequisites
- [Docker Desktop](https://docs.docker.com/get-docker/) installed and running.

### Run the App
```bash
# Clone the repository
git clone https://github.com/dev-kp-eloper/PipelineBuilder.git
cd PipelineBuilder

# Build and start all services
docker-compose up --build
```

- **Frontend UI:** Open [http://localhost:3000](http://localhost:3000)
- **Backend API:** Access [http://localhost:8000](http://localhost:8000)

---

## 📖 Complete DevOps Guide

This repository serves as a showcase of modern DevOps practices. For a deep dive into how the Docker, GitHub Actions, and Kubernetes integrations work, please see the comprehensive educational guide:

👉 **[Read the DevOps Guide (README_DEVOPS.md)](./README_DEVOPS.md)**

---

## 🧪 Testing

The backend logic and graph algorithms are thoroughly tested using Jest.

```bash
cd backend
npm install
npm test
```

*Designed and developed by [dev-kp-eloper](https://github.com/dev-kp-eloper).*
