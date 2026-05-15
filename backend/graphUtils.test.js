const { isDAGKahn, extractNodeIds } = require('./graphUtils');

describe('graphUtils', () => {
  describe('extractNodeIds', () => {
    it('should extract unique node IDs from a valid nodes array', () => {
      const nodes = [{ id: '1' }, { id: '2' }, { id: '1' }, { id: '3' }];
      expect(extractNodeIds(nodes).sort()).toEqual(['1', '2', '3']);
    });

    it('should return an empty array for an empty input', () => {
      expect(extractNodeIds([])).toEqual([]);
      expect(extractNodeIds(null)).toEqual([]);
    });

    it('should ignore nodes without a string id', () => {
      const nodes = [{ id: '1' }, { id: 2 }, { missing: 'id' }];
      expect(extractNodeIds(nodes)).toEqual(['1']);
    });
  });

  describe('isDAGKahn', () => {
    it('should return true for a simple DAG', () => {
      const nodes = [{ id: 'A' }, { id: 'B' }, { id: 'C' }];
      const edges = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' }
      ];
      expect(isDAGKahn(nodes, edges)).toBe(true);
    });

    it('should return false for a self-loop', () => {
      const nodes = [{ id: 'A' }];
      const edges = [{ source: 'A', target: 'A' }];
      expect(isDAGKahn(nodes, edges)).toBe(false);
    });

    it('should return false for a simple 2-node cycle', () => {
      const nodes = [{ id: 'A' }, { id: 'B' }];
      const edges = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'A' }
      ];
      expect(isDAGKahn(nodes, edges)).toBe(false);
    });

    it('should return false for a large cycle', () => {
      const nodes = [{ id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }];
      const edges = [
        { source: 'A', target: 'B' },
        { source: 'B', target: 'C' },
        { source: 'C', target: 'D' },
        { source: 'D', target: 'B' } // Cycle B-C-D
      ];
      expect(isDAGKahn(nodes, edges)).toBe(false);
    });

    it('should return true for disconnected DAG components', () => {
      const nodes = [{ id: 'A' }, { id: 'B' }, { id: 'C' }, { id: 'D' }];
      const edges = [
        { source: 'A', target: 'B' },
        { source: 'C', target: 'D' }
      ];
      expect(isDAGKahn(nodes, edges)).toBe(true);
    });

    it('should return true for an empty graph', () => {
      expect(isDAGKahn([], [])).toBe(true);
    });

    it('should handle edges that refer to non-existent nodes by adding them implicitly', () => {
      const nodes = [{ id: 'A' }];
      const edges = [{ source: 'A', target: 'B' }];
      // Note: isDAGKahn current implementation adds non-existent nodes to allNodes
      expect(isDAGKahn(nodes, edges)).toBe(true);
    });

    it('should return false if handles a cycle involving implicitly added nodes', () => {
      const nodes = [];
      const edges = [
        { source: 'X', target: 'Y' },
        { source: 'Y', target: 'X' }
      ];
      expect(isDAGKahn(nodes, edges)).toBe(false);
    });
  });
});
