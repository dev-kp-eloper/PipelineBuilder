import { render, screen, fireEvent } from '@testing-library/react';
import { TextNode } from './textNode';
import { ReactFlowProvider } from 'reactflow';
import { useStore } from '../store';

// Mock ReactFlow components
jest.mock('reactflow', () => ({
  ...jest.requireActual('reactflow'),
  Handle: ({ id, 'data-testid': testId }) => <div data-testid={testId || "mock-handle"} id={id} />,
  Position: { Left: 'left', Right: 'right' }
}));

// Mock the Zustand store
jest.mock('../store', () => ({
  useStore: jest.fn()
}));

describe('TextNode', () => {
  const mockUpdateNodeField = jest.fn();
  
  beforeEach(() => {
    useStore.mockImplementation((selector) => selector({
      updateNodeField: mockUpdateNodeField
    }));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const renderWithProvider = (ui) => {
    return render(
      <ReactFlowProvider>
        {ui}
      </ReactFlowProvider>
    );
  };

  it('should render with initial text', () => {
    renderWithProvider(<TextNode id="node1" data={{ text: 'initial' }} />);
    const textarea = screen.getByDisplayValue('initial');
    expect(textarea).toBeInTheDocument();
  });

  it('should update text and call store on change', () => {
    renderWithProvider(<TextNode id="node1" data={{ text: '' }} />);
    const textarea = screen.getByRole('textbox');
    
    fireEvent.change(textarea, { target: { value: 'new value' } });
    
    expect(textarea.value).toBe('new value');
    expect(mockUpdateNodeField).toHaveBeenCalledWith('node1', 'text', 'new value');
  });

  it('should dynamically generate handles based on variables', () => {
    const { container } = renderWithProvider(<TextNode id="node1" data={{ text: '{{var1}}' }} />);
    
    expect(screen.getByText(/Variables:/)).toBeInTheDocument();
    expect(screen.getByText('var1')).toBeInTheDocument();
    
    // Check handles by ID using container
    const handleVar1 = container.querySelector('#node1-var-var1');
    expect(handleVar1).toBeInTheDocument();
  });

  it('should update handles when text changes', () => {
    const { container } = renderWithProvider(<TextNode id="node1" data={{ text: '{{var1}}' }} />);
    const textarea = screen.getByRole('textbox');
    
    fireEvent.change(textarea, { target: { value: '{{var1}} and {{var2}}' } });
    
    expect(container.querySelector('#node1-var-var1')).toBeInTheDocument();
    expect(container.querySelector('#node1-var-var2')).toBeInTheDocument();
  });

  it('should ignore invalid variables for handle generation', () => {
    const { container } = renderWithProvider(<TextNode id="node1" data={{ text: '{{123bad}} {{good}}' }} />);
    
    expect(container.querySelector('#node1-var-123bad')).not.toBeInTheDocument();
    expect(container.querySelector('#node1-var-good')).toBeInTheDocument();
  });

  it('should render the output handle', () => {
    const { container } = renderWithProvider(<TextNode id="node1" data={{}} />);
    expect(container.querySelector('#node1-output')).toBeInTheDocument();
  });
});
