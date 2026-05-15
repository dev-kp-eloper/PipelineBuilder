import { Position } from 'reactflow';
import { NodeShell } from './nodeTemplate';

export const PromptOnlyNode = ({ id }) => {
  return (
    <NodeShell
      id={id}
      title="Prompt"
      subtitle="User prompt -> LLM"
      handles={[
        { type: 'target', position: Position.Left, idSuffix: 'prompt', style: { top: '55%' } },
        { type: 'source', position: Position.Right, idSuffix: 'response' },
      ]}
    >
      <div className="vs-node-hint">
        This node represents a single prompt input/output.
      </div>
    </NodeShell>
  );
};

