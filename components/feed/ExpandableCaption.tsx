"use client";

import React, { useState, useRef, useEffect } from "react";

interface ExpandableCaptionProps {
  text: string;
  maxLines?: number;
  boldFirstLine?: boolean;
  style?: React.CSSProperties;
}

/**
 * Safely renders inline rich-text tokens:
 * - ***bold italic***
 * - **bold**
 * - *italic*
 * Zero HTML injection — outputs pure React elements.
 */
function renderInlineRichText(line: string, keyPrefix: string): React.ReactNode[] {
  const tokenRegex = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith("***") && part.endsWith("***") && part.length > 6) {
      return (
        <strong key={key} style={{ fontWeight: 700, fontStyle: "italic", color: "#0f172a" }}>
          {part.slice(3, -3)}
        </strong>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} style={{ fontWeight: 700, color: "#0f172a" }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={key} style={{ fontStyle: "italic" }}>
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

function hasRichSyntax(text: string): boolean {
  return /\*\*[^*]+\*\*|\*[^*\n]+\*|^(?:- |• )/m.test(text);
}

export default function ExpandableCaption({
  text,
  maxLines = 3,
  boldFirstLine = false,
  style,
}: ExpandableCaptionProps) {
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const checkOverflow = () => {
      if (!expanded) {
        setIsOverflowing(el.scrollHeight > el.clientHeight + 2);
      }
    };

    checkOverflow();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(checkOverflow);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [text, maxLines, expanded]);

  const trimmed = text.trim();
  const isRich = hasRichSyntax(trimmed);
  const lines = trimmed.split("\n");
  const firstLine = lines[0] ?? "";
  const restText = lines.slice(1).join("\n");

  const renderRichLines = () =>
    lines.map((rawLine, idx) => {
      const bulletMatch = rawLine.match(/^\s*(?:-|•)\s+(.*)$/);
      if (bulletMatch) {
        return (
          <div
            key={`l-${idx}`}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              paddingLeft: "10px",
              marginTop: "3px",
              marginBottom: "3px",
            }}
          >
            <span style={{ color: "#0f172a", fontWeight: 800, lineHeight: 1.5, flexShrink: 0 }}>•</span>
            <span style={{ flex: 1, minWidth: 0 }}>{renderInlineRichText(bulletMatch[1], `b-${idx}`)}</span>
          </div>
        );
      }

      if (rawLine.trim() === "") {
        return <div key={`l-${idx}`} style={{ height: "0.45rem" }} />;
      }

      if (boldFirstLine && idx === 0) {
        return (
          <div key={`l-${idx}`} style={{ fontWeight: 700, color: "#0f172a" }}>
            {renderInlineRichText(rawLine, `f-${idx}`)}
          </div>
        );
      }

      return (
        <div key={`l-${idx}`}>
          {renderInlineRichText(rawLine, `p-${idx}`)}
        </div>
      );
    });

  return (
    <div style={{ padding: "0 1rem 0.625rem", ...style }}>
      <div
        ref={contentRef}
        style={{
          fontSize: "0.9375rem",
          color: "#1e293b",
          lineHeight: 1.52,
          whiteSpace: isRich ? "normal" : "pre-line",
          overflowWrap: "break-word",
          wordBreak: "break-word",
          ...(expanded
            ? {}
            : {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical" as const,
                WebkitLineClamp: maxLines,
                overflow: "hidden",
              }),
        }}
      >
        {isRich ? (
          renderRichLines()
        ) : boldFirstLine && restText ? (
          <>
            <strong style={{ fontWeight: 700, color: "#0f172a" }}>{firstLine}</strong>
            {"\n"}
            {restText}
          </>
        ) : boldFirstLine ? (
          <strong style={{ fontWeight: 700, color: "#0f172a" }}>{trimmed}</strong>
        ) : (
          trimmed
        )}
      </div>

      {(isOverflowing || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          style={{
            background: "none",
            border: "none",
            padding: "0.2rem 0 0",
            margin: 0,
            fontSize: "0.875rem",
            fontWeight: 700,
            color: "#64748b",
            cursor: "pointer",
            fontFamily: "inherit",
            lineHeight: 1.4,
            whiteSpace: "nowrap",
          }}
        >
          {expanded ? "See less" : "See more"}
        </button>
      )}
    </div>
  );
}
