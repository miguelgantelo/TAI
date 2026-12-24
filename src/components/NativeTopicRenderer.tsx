'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Info, Code } from 'lucide-react';

interface NativeTopicRendererProps {
  content: string;
}

function CodeBlock({ children, className }: { children: any; className?: string }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const lang = match ? match[1] : 'code';
  const codeString = String(children).replace(/\n$/, '');

  const copyToClipboard = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-xl border border-black/[0.08] overflow-hidden bg-[var(--color-ink)] shadow-sm">
      <div className="flex items-center justify-between px-4 py-2 bg-[var(--color-ink)] border-b border-white/10 text-xs text-zinc-300 font-mono">
        <span className="flex items-center gap-1.5  font-semibold text-[10px]  text-zinc-400">
          <Code className="w-3.5 h-3.5 text-[var(--color-accent)]" />
          {lang}
        </span>
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-1 hover:text-white transition-colors text-[11px]"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[var(--color-ok)]" /> Copiado
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-zinc-400" /> Copiar
            </>
          )}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono text-zinc-100 overflow-x-auto leading-relaxed">
        <code>{codeString}</code>
      </pre>
    </div>
  );
}

export default function NativeTopicRenderer({ content }: NativeTopicRendererProps) {
  return (
    <div className="space-y-6">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Main headings become native cards
          h1: ({ children }) => (
            <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--color-ink)] tracking-tight border-b border-black/[0.08] pb-3 mb-6 mt-2">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <div className="pt-6 pb-2 border-b border-black/[0.06] mb-4 flex items-center gap-2">
              <div className="w-1.5 h-5 rounded-full bg-[var(--color-accent)]" />
              <h2 className="text-xl font-bold text-[var(--color-ink)] tracking-tight">
                {children}
              </h2>
            </div>
          ),
          h3: ({ children }) => (
            <h3 className="text-base font-bold text-[var(--color-ink)] tracking-tight mt-6 mb-3 flex items-center gap-2">
              <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-zinc-400" />
              <span>{children}</span>
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="font-display text-sm font-bold text-[var(--color-accent)] mt-5 mb-2">
              {children}
            </h4>
          ),
          hr: () => <hr className="my-6 border-[var(--color-rule)]" />,
          p: ({ children }) => (
            <p className="text-sm text-zinc-700 leading-relaxed my-3 font-normal">
              {children}
            </p>
          ),
          blockquote: ({ children }) => (
            <div className="my-4 p-4 rounded-lg bg-[var(--color-accent)]/5 border border-[var(--color-accent)]/20 flex items-start gap-3">
              <Info className="w-5 h-5 text-[var(--color-accent)] shrink-0 mt-0.5" />
              <div className="text-xs text-zinc-700 leading-relaxed font-medium">
                {children}
              </div>
            </div>
          ),
          ul: ({ children }) => (
            <ul className="my-3 space-y-2 pl-5 list-disc marker:text-[var(--color-accent)]">
              {children}
            </ul>
          ),
          ol: ({ children, start }) => (
            <ol start={start} className="my-3 space-y-2 pl-6 list-decimal text-sm text-zinc-700 marker:font-bold marker:text-[var(--color-accent)]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-sm text-zinc-700 pl-1 leading-relaxed">
              {children}
            </li>
          ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-lg border border-black/[0.08] shadow-sm bg-white">
              <table className="w-full text-left text-xs">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[var(--color-paper)] border-b border-black/[0.08] text-[var(--color-ink)] font-bold  ">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-black/[0.05] text-zinc-700">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-zinc-50/80 transition-colors">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="p-3 font-bold text-zinc-800">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="p-3">
              {children}
            </td>
          ),
          code: ({ node, className, children, ...props }: any) => {
            const isInline = !className && typeof children === 'string' && !children.includes('\n');
            if (isInline) {
              return (
                <code className="px-1.5 py-0.5 rounded-md bg-black/[0.06] text-[var(--color-accent)] font-mono text-xs font-semibold">
                  {children}
                </code>
              );
            }
            return <CodeBlock className={className}>{children}</CodeBlock>;
          },
          strong: ({ children }) => (
            <strong className="font-bold text-[var(--color-ink)]">{children}</strong>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-accent)] font-semibold underline underline-offset-2 hover:text-[var(--color-accent-hover)]"
            >
              {children}
            </a>
          )
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
