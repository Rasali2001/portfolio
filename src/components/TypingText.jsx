import { useEffect, useState } from "react";
import { COLORS } from "../theme";

// Cycles through `lines`, typing and deleting each like a terminal prompt.
export default function TypingText({ lines }) {
  const [lineIdx, setLineIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const line = lines[lineIdx];
    let timeout;
    if (!deleting && charIdx < line.length) {
      timeout = setTimeout(() => setCharIdx((c) => c + 1), 70);
    } else if (!deleting && charIdx === line.length) {
      timeout = setTimeout(() => setDeleting(true), 2000);
    } else if (deleting && charIdx > 0) {
      timeout = setTimeout(() => setCharIdx((c) => c - 1), 35);
    } else if (deleting && charIdx === 0) {
      setDeleting(false);
      setLineIdx((l) => (l + 1) % lines.length);
    }
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, lineIdx, lines]);

  return (
    <span>
      {lines[lineIdx].slice(0, charIdx)}
      <span
        style={{
          borderRight: `2px solid ${COLORS.cyan}`,
          marginLeft: 2,
          animation: "blink 1s step-end infinite",
        }}
      >
        &nbsp;
      </span>
    </span>
  );
}
