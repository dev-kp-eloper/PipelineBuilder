import { useMemo, useState } from 'react';
import { Position } from 'reactflow';
import { shallow } from 'zustand/shallow';
import { useStore } from '../store';
import { NodeForm, NodeShell } from './nodeTemplate';

export const TransformNode = ({ id, data }) => {
  const { updateNodeField } = useStore(
    (s) => ({ updateNodeField: s.updateNodeField }),
    shallow
  );

  const [values, setValues] = useState(() => ({
    transformType: data?.transformType || 'Trim',
  }));

  const fields = useMemo(
    () => [
      {
        key: 'transformType',
        label: 'Operation',
        kind: 'select',
        options: [
          { value: 'Trim', label: 'Trim' },
          { value: 'Uppercase', label: 'Uppercase' },
          { value: 'Lowercase', label: 'Lowercase' },
        ],
      },
    ],
    []
  );

  const handleFieldChange = (key, nextValue) => {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
    updateNodeField(id, key, nextValue);
  };

  return (
    <NodeShell
      id={id}
      title="Transform"
      subtitle="input -> transformed output"
      handles={[
        { type: 'target', position: Position.Left, idSuffix: 'input', style: { top: '55%' } },
        { type: 'source', position: Position.Right, idSuffix: 'output', style: { top: '55%' } },
      ]}
    >
      <NodeForm initialValues={values} fields={fields} onFieldChange={handleFieldChange} />
      <div className="vs-node-hint">Currently selected: {values.transformType}</div>
    </NodeShell>
  );
};

