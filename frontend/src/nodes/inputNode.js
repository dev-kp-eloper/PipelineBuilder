// inputNode.js

import { useMemo, useState } from 'react';
import { Position } from 'reactflow';
import { useStore } from '../store';
import { shallow } from 'zustand/shallow';
import { NodeForm, NodeShell } from './nodeTemplate';

export const InputNode = ({ id, data }) => {
  const { updateNodeField } = useStore(
    (s) => ({ updateNodeField: s.updateNodeField }),
    shallow
  );

  const [values, setValues] = useState(() => ({
    inputName: data?.inputName || id.replace('customInput-', 'input_'),
    inputType: data?.inputType || 'Text',
  }));

  const fields = useMemo(
    () => [
      { key: 'inputName', label: 'Name', kind: 'text' },
      {
        key: 'inputType',
        label: 'Type',
        kind: 'select',
        options: [
          { value: 'Text', label: 'Text' },
          { value: 'File', label: 'File' },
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
      title="Input"
      subtitle="Provide data to the pipeline"
      handles={[
        { type: 'source', position: Position.Right, idSuffix: 'value' },
      ]}
    >
      <NodeForm
        initialValues={values}
        fields={fields}
        onFieldChange={handleFieldChange}
      />
    </NodeShell>
  );
}
