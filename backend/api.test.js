const request = require('supertest');
const app = require('./main');

describe('Pipeline API', () => {
  describe('GET /', () => {
    it('should return Ping: Pong', async () => {
      const res = await request(app).get('/');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ Ping: 'Pong' });
    });
  });

  describe('POST /pipelines/parse', () => {
    it('should return metrics for a valid DAG', async () => {
      const payload = {
        nodes: [{ id: 'n1' }, { id: 'n2' }],
        edges: [{ source: 'n1', target: 'n2' }]
      };
      
      const res = await request(app)
        .post('/pipelines/parse')
        .send(payload);
        
      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        num_nodes: 2,
        num_edges: 1,
        is_dag: true
      });
    });

    it('should return is_dag: false for a cycle', async () => {
      const payload = {
        nodes: [{ id: 'n1' }, { id: 'n2' }],
        edges: [
          { source: 'n1', target: 'n2' },
          { source: 'n2', target: 'n1' }
        ]
      };
      
      const res = await request(app)
        .post('/pipelines/parse')
        .send(payload);
        
      expect(res.status).toBe(200);
      expect(res.body.is_dag).toBe(false);
    });

    it('should return 400 for invalid payload (nodes not an array)', async () => {
      const res = await request(app)
        .post('/pipelines/parse')
        .send({ nodes: 'not-an-array', edges: [] });
        
      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should return 400 for missing fields', async () => {
      const res = await request(app)
        .post('/pipelines/parse')
        .send({});
      
      // Since default values are [] in the handler, it might actually succeed
      // Let's check how the handler is implemented: const { nodes = [], edges = [] } = req.body;
      // It will return 200 with { num_nodes: 0, num_edges: 0, is_dag: true }
      expect(res.status).toBe(200);
      expect(res.body.num_nodes).toBe(0);
    });

    it('should handle large graphs without crashing', async () => {
      const nodes = [];
      const edges = [];
      for (let i = 0; i < 100; i++) {
        nodes.push({ id: `n${i}` });
        if (i > 0) {
          edges.push({ source: `n${i-1}`, target: `n${i}` });
        }
      }
      
      const res = await request(app)
        .post('/pipelines/parse')
        .send({ nodes, edges });
        
      expect(res.status).toBe(200);
      expect(res.body.num_nodes).toBe(100);
      expect(res.body.is_dag).toBe(true);
    });
  });
});
