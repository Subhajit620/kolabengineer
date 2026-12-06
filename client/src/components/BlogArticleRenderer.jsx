import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';

const INLINE_TOKEN_REGEX = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/[^\s)]+|\/[^\s)]*)\))/g;

function renderInlineMarkdown(text = '') {
  const parts = String(text).split(INLINE_TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;

    // **bold**
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // `inline code`
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] font-medium text-indigo-700"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // [label](href)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (href.startsWith('/')) {
        return (
          <Link
            key={idx}
            to={href}
            className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 transition hover:text-indigo-900 hover:decoration-indigo-600"
          >
            {label}
          </Link>
        );
      }
      if (/^https?:\/\//i.test(href)) {
        return (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 transition hover:text-indigo-900 hover:decoration-indigo-600"
          >
            {label}
          </a>
        );
      }
    }

    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-soft">
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/90 px-4 py-2 text-[11px]">
        <span className="font-mono font-semibold uppercase tracking-wider text-slate-400">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100 sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function BlogArticleRenderer({ blocks = [] }) {
  return (
    <div className="space-y-5 text-base leading-8 text-slate-700">
      {blocks.map((block, idx) => {
        if (block.type === 'h2') {
          return (
            <h2
              key={idx}
              id={block.id}
              className="scroll-mt-24 pt-4 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === 'h3') {
          return (
            <h3
              key={idx}
              id={block.id}
              className="scroll-mt-24 pt-2 text-lg font-bold text-slate-900"
            >
              {block.text}
            </h3>
          );
        }
        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="rounded-2xl border-l-4 border-indigo-600 bg-indigo-50/60 px-5 py-3.5 text-sm font-medium leading-relaxed text-slate-800 sm:text-base"
            >
              {renderInlineMarkdown(block.text)}
            </blockquote>
          );
        }
        if (block.type === 'code') {
          return <CodeBlock key={idx} language={block.language} code={block.code} />;
        }
        if (block.type === 'ul') {
          return (
            <ul key={idx} className="list-disc space-y-2 pl-6 text-slate-700">
              {block.items.map((item, i) => (
                <li key={i}>{renderInlineMarkdown(item)}</li>
              ))}
            </ul>
          );
        }
        if (block.type === 'ol') {
          return (
            <ol key={idx} className="list-decimal space-y-2 pl-6 text-slate-700">
              {block.items.map((item, i) => (
                <li key={i}>{renderInlineMarkdown(item)}</li>
              ))}
            </ol>
          );
        }
        return (
          <p key={idx} className="whitespace-pre-line">
            {renderInlineMarkdown(block.text)}
          </p>
        );
      })}
    </div>
  );
}
