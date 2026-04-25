import { Lightbulb } from 'lucide-react';

interface StrategyCardProps {
  content: string;
}

function renderMarkdown(text: string) {
  const lines = text.split('\n');
  const elements: JSX.Element[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('## ') || line.startsWith('# ')) {
      elements.push(
        <h3 key={i} className="text-white font-semibold text-sm mt-5 mb-2">
          {line.replace(/^#+\s*/, '')}
        </h3>
      );
    } else if (line.startsWith('**') && line.endsWith('**')) {
      elements.push(
        <p key={i} className="text-slate-200 text-sm font-semibold mt-3 mb-1">
          {line.replace(/\*\*/g, '')}
        </p>
      );
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(
        <li key={i} className="text-slate-300 text-sm ml-4 list-disc">
          {line.replace(/^[-*]\s/, '')}
        </li>
      );
    } else if (/^\d+\./.test(line)) {
      elements.push(
        <li key={i} className="text-slate-300 text-sm ml-4 list-decimal">
          {line.replace(/^\d+\.\s/, '')}
        </li>
      );
    } else if (line.trim()) {
      elements.push(
        <p key={i} className="text-slate-300 text-sm leading-relaxed">
          {line}
        </p>
      );
    }
    i++;
  }
  return elements;
}

export default function StrategyCard({ content }: StrategyCardProps) {
  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-sky-500/20 rounded-lg flex items-center justify-center">
          <Lightbulb className="w-4 h-4 text-sky-400" />
        </div>
        <h2 className="text-white font-semibold">Networking Strategy</h2>
      </div>
      <div className="space-y-0.5">
        {renderMarkdown(content)}
      </div>
    </div>
  );
}
