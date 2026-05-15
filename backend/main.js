const express = require('express');
const cors = require('cors');
const { extractNodeIds, isDAGKahn } = require('./graphUtils');

const app = express();
const PORT = 8000;

// Middleware
app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ],
    credentials: true,
  })
);
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ Ping: 'Pong' });
});

/**
 * POST /pipelines/parse
 * Analyzes a pipeline and returns metrics including DAG validation
 */
app.post('/pipelines/parse', (req, res) => {
  try {
    const { nodes = [], edges = [] } = req.body;

    // Validate input
    if (!Array.isArray(nodes) || !Array.isArray(edges)) {
      return res.status(400).json({
        error: 'Invalid payload: nodes and edges must be arrays',
      });
    }

    // Extract metrics using utility functions
    const uniqueNodeIds = extractNodeIds(nodes);
    const numNodes = uniqueNodeIds.length;
    const numEdges = edges.length;
    const isDAG = isDAGKahn(nodes, edges);

    // Return response
    res.json({
      num_nodes: numNodes,
      num_edges: numEdges,
      is_dag: isDAG,
    });
  } catch (error) {
    console.error('Error parsing pipeline:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
  });
});

// Start server if this file is run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('CORS enabled for http://localhost:3000');
    console.log(`Backend API ready at http://localhost:${PORT}/pipelines/parse`);
  });
}

module.exports = app;
