// textNode.js

import { useLayoutEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Position } from 'reactflow';
import { shallow } from 'zustand/shallow';
import { useStore } from '../store';
import { extractTemplateVariables } from './variableUtils';
import { NodeShell } from './nodeTemplate';

/**
 * TextNode Component
 * A dynamic node that parses {{variable}} syntax to generate input handles.
 */
export const TextNode = ({ id, data }) => {
  const [currText, setCurrText] = useState(data?.text || '{{input}}');
  const textareaRef = useRef(null);

  const { updateNodeField } = useStore(
    (s) => ({ updateNodeField: s.updateNodeField }),
    shallow
  );

  // Auto-resize textarea height based on content
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(200, Math.max(48, el.scrollHeight));
    el.style.height = `${nextHeight}px`;
  }, [currText]);

  // Extract variables from text for dynamic handles
  const variables = useMemo(() => extractTemplateVariables(currText), [currText]);

  // Generate handle configurations for each variable
  const leftVariableHandles = useMemo(() => 
    variables.map((v, i) => {
      const count = Math.max(variables.length, 1);
      const topPct = ((i + 1) / (count + 1)) * 100;
      return {
        type: 'target',
        position: Position.Left,
        idSuffix: `var-${v}`,
        style: { top: `${topPct}%` },
      };
    }),
    [variables]
  );

  // Calculate node width based on longest line to avoid excessive wrapping
  const nodeWidth = useMemo(() => {
    const lines = String(currText ?? '').split('\n');
    const longestLineLen = Math.max(...lines.map((l) => l.length), 0);
    // Base width 220px, plus character scaling, max 520px
    return Math.min(520, 220 + Math.round(longestLineLen / 10) * 15);
  }, [currText]);

  const handleTextChange = useCallback((e) => {
    const next = e.target.value;
    setCurrText(next);
    updateNodeField(id, 'text', next);
  }, [id, updateNodeField]);

  return (
    <NodeShell
      id={id}
      title="Text"
      subtitle="Supports {{variable}} handles"
      style={{ width: nodeWidth }}
      handles={[
        ...leftVariableHandles,
        { type: 'source', position: Position.Right, idSuffix: 'output' },
      ]}
    >
      <div className="vs-node-field">
        <label className="vs-node-field-label">Text</label>
        <textarea
          ref={textareaRef}
          className="vs-textarea"
          value={currText}
          onChange={handleTextChange}
          rows={1}
          placeholder="Type something with {{var}}..."
        />
      </div>
      
      <div className="vs-node-footer">
        {variables.length > 0 ? (
          <div className="vs-node-vars">
            Variables: <span className="vs-node-vars-list">{variables.join(', ')}</span>
          </div>
        ) : (
          <div className="vs-node-hint">Tip: Use {'{{variable_name}}'} for inputs.</div>
        )}
      </div>
    </NodeShell>
  );
};
