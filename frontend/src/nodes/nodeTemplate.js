import { Handle } from 'reactflow';
import { memo } from 'react';

// Centralized visual + layout styling for all nodes.
// Keeping this in one place makes it fast to apply future style changes across nodes.

export const NODE_CARD_CLASS = 'vs-node-card';

/**
 * NodeShell Component
 * A reusable wrapper for all nodes to ensure consistent styling and boilerplate reduction.
 */
export const NodeShell = memo(({
  id,
  title,
  subtitle,
  handles = [],
  className = '',
  style = {},
  children,
}) => {
  return (
    <div 
      className={`${NODE_CARD_CLASS} ${className}`} 
      style={style} 
      data-node-id={id}
      aria-labelledby={`${id}-title`}
    >
      <div className="vs-node-header">
        <div id={`${id}-title`} className="vs-node-title">{title}</div>
        {subtitle ? <div className="vs-node-subtitle">{subtitle}</div> : null}
      </div>

      <div className="vs-node-body">{children}</div>

      {handles.map((h, idx) => {
        const {
          type,
          position,
          idSuffix,
          style: handleStyle,
        } = h;
        // Use idSuffix if provided, otherwise fallback to index for uniqueness
        const handleId = idSuffix ? `${id}-${idSuffix}` : `${id}-handle-${idx}`;
        
        return (
          <Handle
            key={handleId}
            type={type}
            position={position}
            id={handleId}
            style={handleStyle}
            title={idSuffix || type}
          />
        );
      })}
    </div>
  );
});

/**
 * NodeForm Component
 * A reusable form helper for nodes to reduce repetitive form logic.
 */
export function NodeForm({ initialValues, fields, onFieldChange }) {
  return (
    <div className="vs-node-form">
      {fields.map((f) => (
        <div key={f.key} className="vs-node-field">
          <label htmlFor={`${f.key}-input`} className="vs-node-field-label">
            {f.label}
          </label>
          {f.kind === 'select' ? (
            <select
              id={`${f.key}-input`}
              value={initialValues[f.key]}
              onChange={(e) => onFieldChange(f.key, e.target.value)}
            >
              {f.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              id={`${f.key}-input`}
              type={f.type || 'text'}
              value={initialValues[f.key]}
              onChange={(e) => onFieldChange(f.key, e.target.value)}
            />
          )}
        </div>
      ))}
    </div>
  );
}

