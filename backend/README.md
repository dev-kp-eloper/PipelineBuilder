# Node.js/Express Backend - VectorShift Technical Assessment

## Overview

This is a Node.js/Express backend that replaces the Python/FastAPI backend. It implements the same functionality:
- Health check endpoint (`GET /`)
- Pipeline parsing endpoint with DAG validation (`POST /pipelines/parse`)

## Endpoints

### 1. Health Check
```
GET /
```
**Response:**
```json
{
  "Ping": "Pong"
}
```

### 2. Parse Pipeline
```
POST /pipelines/parse
```

**Request Body:**
```json
{
  "nodes": [
    { "id": "node1", ... },
    { "id": "node2", ... }
  ],
  "edges": [
    { "source": "node1", "target": "node2" },
    ...
  ]
}
```

**Response:**
```json
{
  "num_nodes": 2,
  "num_edges": 1,
  "is_dag": true
}
```

## Installation

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

## Running the Server

### Development (with auto-reload)
```bash
npm run dev
```

### Production
```bash
npm start
```

The server will start on `http://localhost:3001`

## Features

- **CORS Support**: Configured to accept requests from `http://localhost:3000` and `http://127.0.0.1:3000`
- **Kahn's Algorithm**: Implements DAG (Directed Acyclic Graph) detection
- **Error Handling**: Comprehensive error handling with appropriate HTTP status codes
- **Input Validation**: Validates request payloads

## Algorithm: Kahn's Algorithm for DAG Detection

The backend uses Kahn's algorithm to determine if the pipeline forms a valid DAG:

1. Builds an adjacency list and in-degree map from nodes and edges
2. Initializes a queue with all nodes having in-degree 0
3. Processes the queue, reducing in-degree for each successor
4. Returns true if all nodes are visited (valid DAG), false if a cycle exists

## Integration with Frontend

The frontend (React) sends pipeline data to this backend when the Submit button is clicked. The response is displayed in an alert showing:
- Number of nodes
- Number of edges
- Whether the pipeline is a valid DAG

### Frontend Configuration

The frontend has been updated to use `http://localhost:3001` as the backend URL. See [submit.js](/frontend/src/submit.js) for details.

## Differences from Python Backend

The Node.js implementation maintains 100% feature parity with the Python/FastAPI backend while providing these advantages:

- **Single Stack**: Use JavaScript/Node.js for both frontend and backend
- **Simpler Deployment**: No need for Python environment or FastAPI setup
- **Better Integration**: Direct integration with JavaScript runtime
- **Faster Development**: Same language across the stack

## Troubleshooting

### CORS Errors
Make sure both frontend (port 3000) and backend (port 3001) are running and the CORS configuration matches your setup.

### Port Already in Use
If port 3001 is already in use, modify the `PORT` variable in `main.js`:

```javascript
const PORT = 3002; // or another available port
```

Then update the frontend to match the new port in `submit.js`.

### Dependencies Not Installed
Run `npm install` in the backend directory to ensure all dependencies are installed. 
