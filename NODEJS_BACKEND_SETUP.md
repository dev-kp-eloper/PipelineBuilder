# VectorShift Technical Assessment - Complete Setup Guide (Node.js Backend)

This guide covers setting up and running the complete application with the Node.js/Express backend.

## Prerequisites

- Node.js 14+ installed
- npm installed (comes with Node.js)

## Quick Start (3 steps)

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### Step 3: Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```
Backend will be available at: `http://localhost:3001`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
Frontend will be available at: `http://localhost:3000`

## Detailed Setup Instructions

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   - **Development mode (with auto-reload):**
     ```bash
     npm run dev
     ```
   - **Production mode:**
     ```bash
     npm start
     ```

4. Verify backend is running:
   ```bash
   curl http://localhost:3001
   ```
   Expected response: `{"Ping":"Pong"}`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Browser will automatically open to `http://localhost:3000`

## Testing the Integration

### Manual Testing

1. Open the application in your browser: `http://localhost:3000`
2. Create a pipeline by:
   - Adding nodes (drag from toolbar)
   - Connecting nodes with edges
3. Click the "Submit" button
4. An alert should appear showing:
   - Number of nodes
   - Number of edges
   - Whether the pipeline is a valid DAG

### Testing DAG Detection

**Example 1: Valid DAG (No Cycle)**
```
Node1 → Node2 → Node3
```
Expected: `is_dag: true`

**Example 2: Invalid Graph (Contains Cycle)**
```
Node1 → Node2 → Node3 → Node1
```
Expected: `is_dag: false`

## Backend API Reference

### Health Check
```
GET http://localhost:3001/
```
Response: `{"Ping":"Pong"}`

### Parse Pipeline
```
POST http://localhost:3001/pipelines/parse
Content-Type: application/json

{
  "nodes": [{"id": "node1"}, {"id": "node2"}],
  "edges": [{"source": "node1", "target": "node2"}]
}
```

Response:
```json
{
  "num_nodes": 2,
  "num_edges": 1,
  "is_dag": true
}
```

## Troubleshooting

### Backend won't start on port 3001
- Another service might be using the port. Edit `backend/main.js` and change the `PORT` variable.
- Update the frontend URL in `frontend/src/submit.js` to match the new port.

### Frontend can't connect to backend
- Ensure backend is running: `curl http://localhost:3001`
- Check CORS settings in `backend/main.js` match your frontend URL
- Clear browser cache and refresh

### "npm install" fails
- Delete `node_modules` folder and `package-lock.json`
- Run `npm install` again
- Ensure Node.js version 14+ is installed: `node --version`

## Project Structure

```
frontend_technical_assessment/
├── backend/
│   ├── main.js           # Express server with endpoints
│   ├── main.py           # Original Python backend (not used)
│   ├── package.json      # Node.js dependencies
│   └── README.md         # Backend-specific documentation
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.js
│   │   ├── submit.js     # Updated to use localhost:3001
│   │   ├── nodes/        # Node definitions
│   │   └── ...
│   └── package.json
└── README.md             # This file
```

## What Changed

### Backend
- **From:** Python/FastAPI running on port 8000
- **To:** Node.js/Express running on port 3001
- **API Compatibility:** 100% - Same endpoints and response format

### Frontend
- Updated `submit.js` to call `http://localhost:3001` instead of `http://localhost:8000`
- All other functionality remains unchanged

## Features

✅ Health check endpoint  
✅ Pipeline parsing with node and edge counting  
✅ Kahn's algorithm for DAG detection  
✅ CORS support for frontend development  
✅ Comprehensive error handling  
✅ Auto-reload in development mode  

## Next Steps

After verifying the application works:
1. Create and style additional nodes
2. Implement text node variable handling
3. Add advanced pipeline features
4. Deploy to production

## Support

For issues or questions, ensure:
- Both frontend and backend are running
- Ports 3000 and 3001 are not blocked
- Node.js 14+ is installed
- All dependencies are installed with `npm install`
