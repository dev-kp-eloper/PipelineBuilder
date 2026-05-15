import { Position } from 'reactflow';
import { NodeShell } from './nodeTemplate';

export const MergerNode = ({ id }) => {
  return (
    <NodeShell
      id={id}
      title="Merger"
      subtitle="Combine two inputs"
      handles={[
        { type: 'target', position: Position.Left, idSuffix: 'a', style: { top: '33%' } },
        { type: 'target', position: Position.Left, idSuffix: 'b', style: { top: '66%' } },
        { type: 'source', position: Position.Right, idSuffix: 'out' },
      ]}
    >
      <div className="vs-node-hint">
        Connect `a` and `b`, then read `out`.
      </div>
    </NodeShell>
  );
};

