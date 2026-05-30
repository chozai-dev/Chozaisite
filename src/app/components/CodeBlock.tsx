import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language: string;
  title: string;
}

export function CodeBlock({ code, language, title }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg overflow-hidden border border-gray-700 bg-gray-950 animate-fade-in">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-purple-400">{language}</span>
          <span className="text-xs text-gray-500">•</span>
          <span className="text-xs text-gray-400">{title}</span>
        </div>
        <button
          onClick={handleCopy}
          className="p-1.5 hover:bg-gray-800 rounded transition-colors"
          title={copied ? 'Скопировано!' : 'Копировать'}
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-400" />
          ) : (
            <Copy className="w-4 h-4 text-gray-400" />
          )}
        </button>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="text-sm">
          <code className={`language-${language}`}>
            <SyntaxHighlight code={code} language={language} />
          </code>
        </pre>
      </div>
    </div>
  );
}

function SyntaxHighlight({ code, language }: { code: string; language: string }) {
  const lines = code.split('\n');

  const getTokenColor = (token: string, lang: string): string => {
    const keywords: Record<string, string[]> = {
      javascript: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'async', 'await', 'try', 'catch'],
      typescript: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'class', 'import', 'export', 'from', 'async', 'await', 'try', 'catch', 'interface', 'type', 'enum'],
      python: ['def', 'class', 'return', 'if', 'else', 'elif', 'for', 'while', 'import', 'from', 'try', 'except', 'with', 'as', 'lambda', 'async', 'await'],
      java: ['public', 'private', 'protected', 'class', 'interface', 'return', 'if', 'else', 'for', 'while', 'new', 'try', 'catch', 'finally', 'import'],
      rust: ['fn', 'let', 'mut', 'const', 'struct', 'enum', 'impl', 'trait', 'return', 'if', 'else', 'for', 'while', 'match', 'use', 'pub'],
      go: ['func', 'var', 'const', 'type', 'struct', 'interface', 'return', 'if', 'else', 'for', 'range', 'import', 'package', 'defer', 'go'],
    };

    const langKeywords = keywords[lang.toLowerCase()] || [];

    if (langKeywords.includes(token)) {
      return 'text-purple-400';
    }

    if (/^["'].*["']$/.test(token) || /^`.*`$/.test(token)) {
      return 'text-green-400';
    }

    if (/^\d+$/.test(token) || token === 'true' || token === 'false' || token === 'null' || token === 'undefined') {
      return 'text-yellow-400';
    }

    if (/^\/\//.test(token) || /^\/\*/.test(token) || /^#/.test(token)) {
      return 'text-gray-600';
    }

    if (/^[A-Z]/.test(token) && /^[A-Za-z]+$/.test(token)) {
      return 'text-blue-400';
    }

    return 'text-gray-300';
  };

  return (
    <div>
      {lines.map((line, lineIdx) => {
        if (line.trim().startsWith('//') || line.trim().startsWith('#')) {
          return (
            <div key={lineIdx} className="text-gray-600">
              {line}
            </div>
          );
        }

        const tokens = line.split(/(\s+|[{}()\[\];,.]|["'`].*?["'`])/g).filter(Boolean);

        return (
          <div key={lineIdx}>
            {tokens.map((token, tokenIdx) => {
              if (!token.trim()) {
                return <span key={tokenIdx}>{token}</span>;
              }

              const color = getTokenColor(token, language);

              return (
                <span key={tokenIdx} className={color}>
                  {token}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
