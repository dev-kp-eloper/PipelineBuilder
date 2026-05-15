import { useMemo, useState } from 'react';
import { Position } from 'reactflow';
import { shallow } from 'zustand/shallow';
import { useStore } from '../store';
import { NodeForm, NodeShell } from './nodeTemplate';

export const JsonOutputNode = ({ id, data }) => {
  const { updateNodeField } = useStore(
    (s) => ({ updateNodeField: s.updateNodeField }),
    shallow
  );

  const [values, setValues] = useState(() => ({
    jsonOutputName: data?.jsonOutputName || id.replace('jsonOutput-', 'output_'),
    jsonOutputType: data?.jsonOutputType || 'JSON',
  }));

  const fields = useMemo(
    () => [
      { key: 'jsonOutputName', label: 'Name', kind: 'text' },
      {
        key: 'jsonOutputType',
        label: 'Format',
        kind: 'select',
        options: [
          { value: 'JSON', label: 'JSON' },
          { value: 'Text', label: 'Text' },
          { value: 'CSV', label: 'CSV' },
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
      title="JSON Output"
      subtitle="Send results outward"
      handles={[
        { type: 'target', position: Position.Left, idSuffix: 'value' },
      ]}
    >
      <NodeForm initialValues={values} fields={fields} onFieldChange={handleFieldChange} />
    </NodeShell>
  );
};

