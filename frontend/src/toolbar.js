// toolbar.js

import { DraggableNode } from './draggableNode';

export const PipelineToolbar = () => {

    return (
        <div style={{ padding: '10px' }}>
            <div style={{ marginTop: '20px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <DraggableNode type='customInput' label='Input' />
                <DraggableNode type='fileInput' label='File Input' />
                <DraggableNode type='llm' label='LLM' />
                <DraggableNode type='promptOnly' label='Prompt' />
                <DraggableNode type='customOutput' label='Output' />
                <DraggableNode type='jsonOutput' label='JSON Output' />
                <DraggableNode type='text' label='Text' />
                <DraggableNode type='merger' label='Merger' />
                <DraggableNode type='transform' label='Transform' />
            </div>
        </div>
    );
};
