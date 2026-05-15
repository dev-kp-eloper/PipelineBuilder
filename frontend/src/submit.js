// submit.js

import { useState } from 'react';
import { shallow } from 'zustand/shallow';
import { useStore } from './store';

export const SubmitButton = () => {
    const { nodes, edges } = useStore(
        (s) => ({ nodes: s.nodes, edges: s.edges }),
        shallow
    );
    const [isSubmitting, setIsSubmitting] = useState(false);

    const onSubmit = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            const res = await fetch('http://localhost:8000/pipelines/parse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nodes, edges }),
            });

            if (!res.ok) {
                throw new Error(`Backend error: ${res.status}`);
            }

            const data = await res.json();
            const numNodes = data?.num_nodes;
            const numEdges = data?.num_edges;
            const isDag = data?.is_dag;

            alert(
                `Pipeline analysis:\n` +
                `Nodes: ${numNodes}\n` +
                `Edges: ${numEdges}\n` +
                `Is DAG: ${isDag ? 'Yes' : 'No'}`
            );
        } catch (err) {
            alert(`Failed to parse pipeline. ${err?.message ? `(${err.message})` : ''}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="vs-submit" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <button
                type="button"
                className="vs-submit-button"
                onClick={onSubmit}
                disabled={isSubmitting}
            >
                {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
        </div>
    );
}
