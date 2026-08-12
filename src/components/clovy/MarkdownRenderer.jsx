"use client";

import React from "react";

/**
 * Renders Markdown-formatted string into formatted HTML elements.
 * Supports headings, bold/italic, lists, code blocks, blockquotes, and tables.
 */
export default function MarkdownRenderer({ content }) {
  if (!content) return null;

  // Split into lines for block-level parsing
  const lines = content.split("\n");
  const elements = [];
  let inCodeBlock = false;
  let codeBlockBuffer = [];
  let inTable = false;
  let tableRows = [];

  const flushTable = (keyPrefix) => {
    if (tableRows.length === 0) return null;
    const headerRow = tableRows[0];
    const bodyRows = tableRows.slice(2); // Skip separator row at index 1 if present

    const el = (
      <div key={`table-${keyPrefix}`} className="my-3 overflow-x-auto rounded-xl border border-neutral-200">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-neutral-100/80 font-bold text-neutral-800">
            <tr>
              {headerRow.map((cell, cIdx) => (
                <th key={cIdx} className="py-2 px-3 border-b border-neutral-200">
                  {parseInline(cell.trim())}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 text-neutral-700">
            {bodyRows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-neutral-50">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="py-2 px-3">
                    {parseInline(cell.trim())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    tableRows = [];
    inTable = false;
    return el;
  };

  const parseInline = (text) => {
    if (!text) return "";
    // Bold: **text**
    let parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-extrabold text-neutral-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      // Italic: *text*
      const subParts = part.split(/(\*.*?\*)/g);
      return subParts.map((sub, sIdx) => {
        if (sub.startsWith("*") && sub.endsWith("*") && sub.length > 2) {
          return (
            <em key={`${idx}-${sIdx}`} className="italic text-neutral-800">
              {sub.slice(1, -1)}
            </em>
          );
        }
        return sub;
      });
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Code block toggle (```)
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <div key={`code-${i}`} className="my-3 p-3.5 rounded-xl bg-neutral-900 text-emerald-300 font-mono text-xs overflow-x-auto shadow-inner">
            <pre>{codeBlockBuffer.join("\n")}</pre>
          </div>
        );
        codeBlockBuffer = [];
        inCodeBlock = false;
      } else {
        if (inTable) {
          const tEl = flushTable(i);
          if (tEl) elements.push(tEl);
        }
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockBuffer.push(line);
      continue;
    }

    // Table rows (| cell | cell |)
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      const cells = line
        .trim()
        .slice(1, -1)
        .split("|");
      tableRows.push(cells);
      inTable = true;
      continue;
    } else if (inTable) {
      const tEl = flushTable(i);
      if (tEl) elements.push(tEl);
    }

    const trimmed = line.trim();

    if (!trimmed) {
      elements.push(<div key={`sp-${i}`} className="h-2" />);
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      elements.push(
        <h4 key={`h3-${i}`} className="text-sm font-extrabold text-neutral-900 mt-3 mb-1">
          {parseInline(trimmed.slice(4))}
        </h4>
      );
    } else if (trimmed.startsWith("## ")) {
      elements.push(
        <h3 key={`h2-${i}`} className="text-base font-extrabold text-neutral-900 mt-3 mb-1 tracking-tight">
          {parseInline(trimmed.slice(3))}
        </h3>
      );
    } else if (trimmed.startsWith("# ")) {
      elements.push(
        <h2 key={`h1-${i}`} className="text-lg font-black text-neutral-900 mt-4 mb-2 tracking-tight">
          {parseInline(trimmed.slice(2))}
        </h2>
      );
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      elements.push(
        <li key={`li-${i}`} className="ml-4 list-disc text-sm text-neutral-700 leading-relaxed my-0.5">
          {parseInline(trimmed.slice(2))}
        </li>
      );
    } else if (/^\d+\.\s/.test(trimmed)) {
      const text = trimmed.replace(/^\d+\.\s/, "");
      elements.push(
        <li key={`nli-${i}`} className="ml-4 list-decimal text-sm text-neutral-700 leading-relaxed my-0.5">
          {parseInline(text)}
        </li>
      );
    } else if (trimmed.startsWith("> ")) {
      elements.push(
        <blockquote key={`bq-${i}`} className="my-2 pl-3 py-1 border-l-4 border-emerald-500 bg-emerald-50/50 text-neutral-700 text-xs italic rounded-r">
          {parseInline(trimmed.slice(2))}
        </blockquote>
      );
    } else {
      elements.push(
        <p key={`p-${i}`} className="text-sm text-neutral-700 leading-relaxed my-1">
          {parseInline(trimmed)}
        </p>
      );
    }
  }

  if (inTable) {
    const tEl = flushTable("end");
    if (tEl) elements.push(tEl);
  }

  return <div className="flex flex-col gap-0.5">{elements}</div>;
}
