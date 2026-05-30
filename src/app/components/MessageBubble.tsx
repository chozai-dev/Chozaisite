import { User, Bot, Download } from 'lucide-react';
import type { Message } from '../App';
import { CodeBlock } from './CodeBlock';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-blue-600' : 'bg-purple-600'
      }`}>
        {isUser ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
      </div>

      <div className={`flex-1 ${isUser ? 'flex justify-end' : ''}`}>
        <div className={`max-w-3xl ${
          isUser
            ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm px-4 py-3'
            : 'bg-gray-800 text-gray-100 rounded-2xl rounded-tl-sm px-4 py-3'
        }`}>
          <MessageContent content={message.content} isUser={isUser} />

          {/* Images */}
          {message.images && message.images.length > 0 && (
            <div className="mt-3 space-y-2">
              {message.images.map((img, idx) => (
                <div key={idx} className="animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <MediaItem url={img} type="image" />
                </div>
              ))}
            </div>
          )}

          {/* Videos */}
          {message.videos && message.videos.length > 0 && (
            <div className="mt-3 space-y-2">
              {message.videos.map((vid, idx) => (
                <div key={idx} className="animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <MediaItem url={vid} type="video" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="text-xs text-gray-600 mt-1 px-1">
          {message.timestamp.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

function MessageContent({ content, isUser }: { content: string; isUser: boolean }) {
  const parts = parseContent(content);

  return (
    <div className="space-y-3">
      {parts.map((part, idx) => {
        if (part.type === 'code') {
          return <CodeBlock key={idx} code={part.code} language={part.language} title={part.title} />;
        }
        return (
          <div key={idx} className="prose prose-invert max-w-none">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  const language = match ? match[1] : 'text';
                  const codeString = String(children).replace(/\n$/, '');

                  if (!inline && match) {
                    return <CodeBlock code={codeString} language={language} title={language} />;
                  }
                  return (
                    <code className="px-1.5 py-0.5 bg-gray-700 rounded text-sm font-mono" {...props}>
                      {children}
                    </code>
                  );
                },
                p({ children }) {
                  return <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>;
                },
                a({ href, children }) {
                  return (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline transition-colors">
                      {children}
                    </a>
                  );
                },
                ul({ children }) {
                  return <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>;
                },
                ol({ children }) {
                  return <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>;
                },
                li({ children }) {
                  return <li className="leading-relaxed">{children}</li>;
                },
                h1({ children }) {
                  return <h1 className="font-bold mb-3 mt-4 first:mt-0">{children}</h1>;
                },
                h2({ children }) {
                  return <h2 className="font-bold mb-2 mt-3 first:mt-0">{children}</h2>;
                },
                h3({ children }) {
                  return <h3 className="font-bold mb-2 mt-2 first:mt-0">{children}</h3>;
                },
                blockquote({ children }) {
                  return (
                    <blockquote className="border-l-4 border-purple-500 pl-4 italic my-2 text-gray-300">
                      {children}
                    </blockquote>
                  );
                },
                table({ children }) {
                  return (
                    <div className="overflow-x-auto my-2">
                      <table className="min-w-full border border-gray-700 rounded-lg">{children}</table>
                    </div>
                  );
                },
                thead({ children }) {
                  return <thead className="bg-gray-700">{children}</thead>;
                },
                tbody({ children }) {
                  return <tbody className="divide-y divide-gray-700">{children}</tbody>;
                },
                tr({ children }) {
                  return <tr>{children}</tr>;
                },
                th({ children }) {
                  return <th className="px-3 py-2 text-left font-semibold">{children}</th>;
                },
                td({ children }) {
                  return <td className="px-3 py-2">{children}</td>;
                },
                hr() {
                  return <hr className="my-4 border-gray-700" />;
                },
              }}
            >
              {part.text}
            </ReactMarkdown>
          </div>
        );
      })}
    </div>
  );
}

function MediaItem({ url, type }: { url: string; type: 'image' | 'video' }) {
  const handleDownload = async () => {
    try {
      const ext = type === 'image' ? 'png' : 'mp4';
      const filename = `chozai-${type}-${Date.now()}.${ext}`;

      if (url.startsWith('data:')) {
        // base64 data URL — create link directly
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        const response = await fetch(url);
        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(downloadUrl);
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <div className="relative group rounded-lg overflow-hidden bg-gray-900">
      {type === 'image' ? (
        <img src={url} alt="Generated" className="max-w-full h-auto" />
      ) : (
        <video src={url} controls className="max-w-full h-auto" />
      )}
      <button
        onClick={handleDownload}
        className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
        title="Скачать"
      >
        <Download className="w-4 h-4 text-white" />
      </button>
    </div>
  );
}

type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'code'; code: string; language: string; title: string };

function parseContent(content: string): ContentPart[] {
  const parts: ContentPart[] = [];

  // Matches both:
  //   ```lang\ncode\n```          (standard markdown)
  //   <code_lang_title>code</code> (custom format)
  const codeRegex = /```(\w*)\n([\s\S]*?)```|<code_(\w+)_([^>]+)>\s*([\s\S]*?)\s*<\/code>/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const text = content.slice(lastIndex, match.index).trim();
      if (text) parts.push({ type: 'text', text });
    }

    if (match[0].startsWith('```')) {
      // Standard markdown block
      const lang = match[1] || 'text';
      parts.push({ type: 'code', language: lang, title: lang, code: match[2].trim() });
    } else {
      // Custom <code_lang_title> block
      parts.push({ type: 'code', language: match[3], title: match[4], code: match[5].trim() });
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    const text = content.slice(lastIndex).trim();
    if (text) parts.push({ type: 'text', text });
  }

  if (parts.length === 0) parts.push({ type: 'text', text: content });

  return parts;
}
