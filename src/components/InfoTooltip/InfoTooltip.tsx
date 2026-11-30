import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import './InfoTooltip.css';

interface InfoTooltipProps {
  title: string;
  explanation: string;
  example?: string;
}

/**
 * Accessible click/hover educational tooltip explaining astrophysical terms
 * in plain Spanish so beginners and students can understand every metric.
 */
const InfoTooltip: React.FC<InfoTooltipProps> = ({ title, explanation, example }) => {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="info-tooltip-wrap"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="info-tooltip-trigger"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={`¿Qué es ${title}?`}
        aria-expanded={open}
      >
        <HelpCircle size={14} />
      </button>

      {open && (
        <span className="info-tooltip-popover" role="tooltip">
          <strong>{title}</strong>
          <span className="info-tooltip-body">{explanation}</span>
          {example && <span className="info-tooltip-example">Ejemplo: {example}</span>}
        </span>
      )}
    </span>
  );
};

export default InfoTooltip;
