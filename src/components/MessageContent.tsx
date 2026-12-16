import React from 'react';

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MessageContent({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: Array<{ type: 'paragraph' | 'list'; items: string[] }> = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }
    const bulletMatch = line.match(/^[-*•]\s+(.*)$/) || line.match(/^\d+\.\s+(.*)$/);
    if (bulletMatch) {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'list') {
        last.items.push(bulletMatch[1]);
      } else {
        blocks.push({ type: 'list', items: [bulletMatch[1]] });
      }
    } else {
      const last = blocks[blocks.length - 1];
      if (last && last.type === 'paragraph') {
        last.items.push(line);
      } else {
        blocks.push({ type: 'paragraph', items: [line] });
      }
    }
  }

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed text-slate-800">
      {blocks.map((block, idx) => {
        if (block.type === 'list') {
          return (
            <ul key={idx} className="space-y-1.5 pl-4 list-disc marker:text-slate-400">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx}>{renderInlineBold(item)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {renderInlineBold(block.items.join(' '))}
          </p>
        );
      })}
    </div>
  );
}
