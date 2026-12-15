"use client";

import React, { useRef } from "react";
import CodeEditor from "@/components/code-editor";
import Terminal, { type TerminalHandle } from "@/components/terminal";

const Playground = () => {
  const terminal = useRef<TerminalHandle>(null);

  return (
    <div className="shell">
      <div className="grid overflow-hidden rounded-lg border bg-card lg:grid-cols-2">
        <CodeEditor onRun={() => terminal.current?.run("dotnet run")} />
        <Terminal ref={terminal} />
      </div>
    </div>
  );
};

export default Playground;
