// llmNode.js

import { Position } from 'reactflow';
import { NodeShell } from './nodeTemplate';

export const LLMNode = ({ id, data }) => {

  return (
    <NodeShell
      id={id}
      title="LLM"
      subtitle="System + prompt -> response"
      handles={[
        { type: 'target', position: Position.Left, idSuffix: 'system', style: { top: '33%' } },
        { type: 'target', position: Position.Left, idSuffix: 'prompt', style: { top: '66%' } },
        { type: 'source', position: Position.Right, idSuffix: 'response' },
      ]}
    >
      <div className="vs-node-hint">Connect system/prompt inputs, then use the response output.</div>
    </NodeShell>
  );
}
