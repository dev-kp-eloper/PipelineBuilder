import { render, screen } from '@testing-library/react';
import { NodeShell } from './nodeTemplate';
import { ReactFlowProvider } from 'reactflow';

// Mock Handle component
jest.mock('reactflow', () => ({
  ...jest.requireActual('reactflow'),
  Handle: ({ id, title }) => <div data-testid="mock-handle" id={id} title={title} />,
}));

describe('NodeShell', () => {
  const defaultProps = {
    id: 'test-node',
    title: 'Test Title',
    subtitle: 'Test Subtitle',
    handles: [
      { type: 'target', position: 'left', idSuffix: 'input' },
      { type: 'source', position: 'right', idSuffix: 'output' }
    ]
  };

  const renderWithProvider = (ui) => {
    return render(
      <ReactFlowProvider>
        {ui}
      </ReactFlowProvider>
    );
  };

  it('should render title and subtitle', () => {
    renderWithProvider(<NodeShell {...defaultProps}>Content</NodeShell>);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Subtitle')).toBeInTheDocument();
  });

  it('should render children content', () => {
    renderWithProvider(
      <NodeShell {...defaultProps}>
        <div data-testid="child-content">Inner Body</div>
      </NodeShell>
    );
    expect(screen.getByTestId('child-content')).toBeInTheDocument();
  });

  it('should render the correct number of handles', () => {
    const { container } = renderWithProvider(<NodeShell {...defaultProps} />);
    const handles = screen.getAllByTestId('mock-handle');
    expect(handles).toHaveLength(2);
    expect(container.querySelector('#test-node-input')).toBeInTheDocument();
    expect(container.querySelector('#test-node-output')).toBeInTheDocument();
  });

  it('should apply custom className and styles', () => {
    const { container } = renderWithProvider(
      <NodeShell {...defaultProps} className="custom-class" style={{ opacity: 0.5 }} />
    );
    const nodeElement = container.firstChild;
    expect(nodeElement).toHaveClass('vs-node-card');
    expect(nodeElement).toHaveClass('custom-class');
    expect(nodeElement).toHaveStyle('opacity: 0.5');
  });

  it('should have correct ARIA attributes', () => {
    const { container } = renderWithProvider(<NodeShell {...defaultProps} />);
    const nodeElement = container.querySelector('.vs-node-card');
    const titleElement = screen.getByText('Test Title');
    expect(nodeElement).toHaveAttribute('aria-labelledby', titleElement.id);
  });
});
