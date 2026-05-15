// outputNode.js

import { useMemo, useState } from 'react';
import { Position } from 'reactflow';
import { useStore } from '../store';
import { shallow } from 'zustand/shallow';
import { NodeForm, NodeShell } from './nodeTemplate';

export const OutputNode = ({ id, data }) => {
  const { updateNodeField } = useStore(
    (s) => ({ updateNodeField: s.updateNodeField }),
    shallow
  );

  const [values, setValues] = useState(() => ({
    outputName: data?.outputName || id.replace('customOutput-', 'output_'),
    outputType: data?.outputType || 'Text',
  }));

  const fields = useMemo(
    () => [
      { key: 'outputName', label: 'Name', kind: 'text' },
      {
        key: 'outputType',
        label: 'Type',
        kind: 'select',
        options: [
          { value: 'Text', label: 'Text' },
          { value: 'File', label: 'Image' },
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
      title="Output"
      subtitle="Consume results from the pipeline"
      handles={[{ type: 'target', position: Position.Left, idSuffix: 'value' }]}
    >
      <NodeForm
        initialValues={values}
        fields={fields}
        onFieldChange={handleFieldChange}
      />
    </NodeShell>
  );
}
