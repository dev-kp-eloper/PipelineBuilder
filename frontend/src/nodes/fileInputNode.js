import { useMemo, useState } from 'react';
import { Position } from 'reactflow';
import { shallow } from 'zustand/shallow';
import { useStore } from '../store';
import { NodeForm, NodeShell } from './nodeTemplate';

export const FileInputNode = ({ id, data }) => {
  const { updateNodeField } = useStore(
    (s) => ({ updateNodeField: s.updateNodeField }),
    shallow
  );

  const [values, setValues] = useState(() => ({
    fileInputName: data?.fileInputName || id.replace('fileInput-', 'file_'),
    fileInputType: data?.fileInputType || 'Text',
  }));

  const fields = useMemo(
    () => [
      { key: 'fileInputName', label: 'Name', kind: 'text' },
      {
        key: 'fileInputType',
        label: 'Source Type',
        kind: 'select',
        options: [
          { value: 'Text', label: 'Text' },
          { value: 'Image', label: 'Image' },
          { value: 'Document', label: 'Document' },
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
      title="File Input"
      subtitle="Bring content into the pipeline"
      handles={[
        { type: 'source', position: Position.Right, idSuffix: 'value' },
      ]}
    >
      <NodeForm initialValues={values} fields={fields} onFieldChange={handleFieldChange} />
    </NodeShell>
  );
};

