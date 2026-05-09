"use client";

import * as React from "react";
import Editor, { type OnMount } from "@monaco-editor/react";

declare global {
  interface Window {
    loadPyodide?: (config?: { indexURL?: string }) => Promise<PyodideInterface>;
    pyodide?: PyodideInterface;
  }
}

interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
}

type MonacoModule = typeof import("monaco-editor");

type OutputLine = { text: string; type: "info" | "output" | "error" | "prompt" | "system" };

interface PythonRuntimeError {
  name: string;
  message: string;
  line: number | null;
  column: number | null;
  traceback: string;
}

interface InputAnalysisResult {
  ok: boolean;
  prompts: string[];
  error: PythonRuntimeError | null;
}

interface ExecutionResult {
  stdout: string;
  stderr: string;
  error: PythonRuntimeError | null;
}

const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.27.0/full/";

const PY_RUNTIME_HELPERS = `
import ast
import builtins
import io
import sys
import traceback

def __codex_analyze_inputs(source):
    try:
        tree = ast.parse(source, filename="script.py", mode="exec")
    except SyntaxError as exc:
        return {
            "ok": False,
            "prompts": [],
            "error": {
                "name": "SyntaxError",
                "message": exc.msg or "Invalid syntax",
                "line": exc.lineno,
                "column": exc.offset,
                "traceback": "".join(traceback.format_exception_only(type(exc), exc)).strip(),
            },
        }

    prompts = []

    class _InputVisitor(ast.NodeVisitor):
        def visit_Call(self, node):
            if isinstance(node.func, ast.Name) and node.func.id == "input":
                prompt = ""
                if node.args:
                    first_arg = node.args[0]
                    if isinstance(first_arg, ast.Constant) and isinstance(first_arg.value, str):
                        prompt = first_arg.value
                prompts.append(prompt)
            self.generic_visit(node)

    _InputVisitor().visit(tree)
    return {"ok": True, "prompts": prompts, "error": None}

def __codex_execute(source, provided_inputs):
    stdout_capture = io.StringIO()
    stderr_capture = io.StringIO()

    old_stdout = sys.stdout
    old_stderr = sys.stderr
    old_input = builtins.input

    inputs = list(provided_inputs or [])
    input_index = 0

    def _custom_input(prompt=""):
        nonlocal input_index
        if input_index >= len(inputs):
            if prompt:
                raise EOFError(prompt)
            raise EOFError("Not enough input values were provided.")
        value = str(inputs[input_index])
        input_index += 1
        return value

    sys.stdout = stdout_capture
    sys.stderr = stderr_capture
    builtins.input = _custom_input

    error = None
    try:
        compiled = compile(source, "script.py", "exec")
        exec(compiled, {})
    except BaseException as exc:
        traceback_text = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))
        error_line = None
        error_column = None

        tb = exc.__traceback__
        while tb:
            frame = tb.tb_frame
            if frame.f_code.co_filename == "script.py":
                error_line = tb.tb_lineno
            tb = tb.tb_next

        if isinstance(exc, SyntaxError):
            if exc.lineno is not None:
                error_line = exc.lineno
            if exc.offset is not None:
                error_column = exc.offset

        error = {
            "name": type(exc).__name__,
            "message": str(exc),
            "line": error_line,
            "column": error_column,
            "traceback": traceback_text.strip(),
        }
    finally:
        builtins.input = old_input
        sys.stdout = old_stdout
        sys.stderr = old_stderr

    return {
        "stdout": stdout_capture.getvalue(),
        "stderr": stderr_capture.getvalue(),
        "error": error,
    }
`;

function toPlainResult<T>(value: unknown): T {
  if (value && typeof value === "object" && "toJs" in value) {
    const proxy = value as { toJs: () => T; destroy?: () => void };
    const plain = proxy.toJs();
    proxy.destroy?.();
    return plain;
  }
  return value as T;
}

function toOutputLines(text: string, type: OutputLine["type"]): OutputLine[] {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .filter((line) => line.length > 0)
    .map((line) => ({ text: line, type }));
}

function formatErrorLocation(error: PythonRuntimeError): string | null {
  if (!error.line) {
    return null;
  }
  if (error.column) {
    return `Строка ${error.line}, столбец ${error.column}`;
  }
  return `Строка ${error.line}`;
}

export default function PythonIde({
  initialCode = "",
}: {
  initialCode?: string;
}) {
  const [code, setCode] = React.useState(initialCode || 'name = input("Введите имя: ")\nprint(f"Привет, {name}!")');
  const [outputLines, setOutputLines] = React.useState<OutputLine[]>([
    { text: "Python 3.12.1 (Pyodide)", type: "system" },
    { text: 'Нажмите "Запустить" для выполнения кода.', type: "info" },
  ]);
  const [isRunning, setIsRunning] = React.useState(false);
  const [pyodideReady, setPyodideReady] = React.useState(false);
  const [pyodideLoading, setPyodideLoading] = React.useState(false);
  const [waitingForInput, setWaitingForInput] = React.useState(false);
  const [inputPromptText, setInputPromptText] = React.useState("");
  const [userInputValue, setUserInputValue] = React.useState("");
  const [cursorLine, setCursorLine] = React.useState(1);
  const [cursorCol, setCursorCol] = React.useState(1);
  const [runtimeError, setRuntimeError] = React.useState<PythonRuntimeError | null>(null);

  const terminalRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const inputResolveRef = React.useRef<((value: string) => void) | null>(null);
  const pyodideRef = React.useRef<PyodideInterface | null>(null);
  const pyodideLoadPromiseRef = React.useRef<Promise<PyodideInterface> | null>(null);
  const runtimeInitializedRef = React.useRef(false);
  const editorRef = React.useRef<import("monaco-editor").editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = React.useRef<MonacoModule | null>(null);
  const editorDisposablesRef = React.useRef<import("monaco-editor").IDisposable[]>([]);

  const appendOutput = React.useCallback((line: OutputLine) => {
    setOutputLines((prev) => [...prev, line]);
  }, []);

  const appendOutputBatch = React.useCallback((lines: OutputLine[]) => {
    if (lines.length === 0) {
      return;
    }
    setOutputLines((prev) => [...prev, ...lines]);
  }, []);

  const ensureRuntimeHelpers = React.useCallback(async (pyodide: PyodideInterface) => {
    if (runtimeInitializedRef.current) {
      return;
    }
    await pyodide.runPythonAsync(PY_RUNTIME_HELPERS);
    runtimeInitializedRef.current = true;
  }, []);

  const loadPyodide = React.useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent ?? false;

      if (pyodideRef.current) {
        return pyodideRef.current;
      }

      if (window.pyodide) {
        pyodideRef.current = window.pyodide;
        await ensureRuntimeHelpers(window.pyodide);
        setPyodideReady(true);
        return window.pyodide;
      }

      if (pyodideLoadPromiseRef.current) {
        return pyodideLoadPromiseRef.current;
      }

      const loadingPromise = (async () => {
        setPyodideLoading(true);
        if (!silent) {
          appendOutput({ text: "Загрузка интерпретатора Python...", type: "info" });
        }

        await new Promise<void>((resolve, reject) => {
          const existingScript = document.getElementById("pyodide-script") as HTMLScriptElement | null;
          if (existingScript) {
            if (window.loadPyodide) {
              resolve();
              return;
            }

            const handleLoad = () => {
              existingScript.removeEventListener("load", handleLoad);
              existingScript.removeEventListener("error", handleError);
              resolve();
            };
            const handleError = () => {
              existingScript.removeEventListener("load", handleLoad);
              existingScript.removeEventListener("error", handleError);
              reject(new Error("Не удалось загрузить скрипт Pyodide."));
            };

            existingScript.addEventListener("load", handleLoad);
            existingScript.addEventListener("error", handleError);
            return;
          }

          const script = document.createElement("script");
          script.id = "pyodide-script";
          script.src = `${PYODIDE_CDN}pyodide.js`;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Не удалось загрузить скрипт Pyodide."));
          document.head.appendChild(script);
        });

        if (!window.loadPyodide) {
          throw new Error("loadPyodide не найден в окне браузера.");
        }

        const pyodide = await window.loadPyodide({ indexURL: PYODIDE_CDN });
        await ensureRuntimeHelpers(pyodide);

        window.pyodide = pyodide;
        pyodideRef.current = pyodide;
        setPyodideReady(true);

        if (!silent) {
          appendOutput({ text: "Python готов к работе.", type: "info" });
        }

        return pyodide;
      })()
        .catch((error) => {
          const message = error instanceof Error ? error.message : String(error);
          if (!silent) {
            appendOutput({ text: `Ошибка инициализации Python: ${message}`, type: "error" });
          }
          throw error;
        })
        .finally(() => {
          setPyodideLoading(false);
          pyodideLoadPromiseRef.current = null;
        });

      pyodideLoadPromiseRef.current = loadingPromise;
      return loadingPromise;
    },
    [appendOutput, ensureRuntimeHelpers]
  );

  React.useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [outputLines, waitingForInput]);

  React.useEffect(() => {
    if (waitingForInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [waitingForInput]);

  React.useEffect(() => {
    let cancelled = false;

    const preloadPyodide = () => {
      if (cancelled) {
        return;
      }
      void loadPyodide({ silent: true }).catch(() => undefined);
    };

    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(preloadPyodide, { timeout: 1600 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback?.(idleId);
      };
    }

    const timeoutId = window.setTimeout(preloadPyodide, 1000);
    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [loadPyodide]);

  const updateCursor = React.useCallback(() => {
    const pos = editorRef.current?.getPosition();
    if (!pos) {
      return;
    }
    setCursorLine(pos.lineNumber);
    setCursorCol(pos.column);
  }, []);

  const handleEditorMount = React.useCallback<OnMount>(
    (editor, monaco) => {
      editorRef.current = editor;
      monacoRef.current = monaco;

      monaco.editor.defineTheme("unt-python-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [],
        colors: {
          "editor.background": "#0d0f0e",
          "editor.foreground": "#eef3ee",
          "editorLineNumber.foreground": "#5f6964",
          "editorLineNumber.activeForeground": "#eef3ee",
          "editorCursor.foreground": "#8ef0b2",
          "editor.selectionBackground": "#31413988",
          "editor.inactiveSelectionBackground": "#26312b66",
          "editorGutter.background": "#0d0f0e",
        },
      });
      monaco.editor.setTheme("unt-python-dark");

      editorDisposablesRef.current.forEach((disposable) => disposable.dispose());
      editorDisposablesRef.current = [editor.onDidChangeCursorPosition(updateCursor)];

      updateCursor();
    },
    [updateCursor]
  );

  React.useEffect(() => {
    return () => {
      editorDisposablesRef.current.forEach((disposable) => disposable.dispose());
      editorDisposablesRef.current = [];
    };
  }, []);

  React.useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel();

    if (!editor || !monaco || !model) {
      return;
    }

    if (!runtimeError?.line) {
      monaco.editor.setModelMarkers(model, "python-runtime", []);
      return;
    }

    const safeLine = Math.min(Math.max(runtimeError.line, 1), model.getLineCount());
    const maxColumn = model.getLineMaxColumn(safeLine);
    const safeColumn = Math.min(Math.max(runtimeError.column ?? 1, 1), maxColumn);
    const endColumn = maxColumn > safeColumn ? maxColumn : safeColumn + 1;

    monaco.editor.setModelMarkers(model, "python-runtime", [
      {
        startLineNumber: safeLine,
        startColumn: safeColumn,
        endLineNumber: safeLine,
        endColumn,
        message: runtimeError.message,
        severity: monaco.MarkerSeverity.Error,
        source: runtimeError.name,
      },
    ]);

    editor.revealLineInCenter(safeLine);
  }, [runtimeError]);

  const analyzeInputs = React.useCallback(async (pyodide: PyodideInterface, source: string) => {
    const result = await pyodide.runPythonAsync(`__codex_analyze_inputs(${JSON.stringify(source)})`);
    return toPlainResult<InputAnalysisResult>(result);
  }, []);

  const executeCode = React.useCallback(
    async (pyodide: PyodideInterface, source: string, providedInputs: string[]) => {
      const result = await pyodide.runPythonAsync(
        `__codex_execute(${JSON.stringify(source)}, ${JSON.stringify(providedInputs)})`
      );
      return toPlainResult<ExecutionResult>(result);
    },
    []
  );

  const handleRun = React.useCallback(async () => {
    if (isRunning) {
      return;
    }

    setIsRunning(true);
    setRuntimeError(null);
    setWaitingForInput(false);
    setUserInputValue("");
    inputResolveRef.current = null;

    setOutputLines([
      { text: "Python 3.12.1 (Pyodide)", type: "system" },
      { text: "➜ python3 script.py", type: "prompt" },
    ]);

    try {
      const pyodide = await loadPyodide();
      const analysis = await analyzeInputs(pyodide, code);

      if (!analysis.ok && analysis.error) {
        const location = formatErrorLocation(analysis.error);
        const syntaxOutput: OutputLine[] = [
          { text: `${analysis.error.name}: ${analysis.error.message}`, type: "error" },
        ];
        if (location) {
          syntaxOutput.push({ text: location, type: "error" });
        }
        if (analysis.error.traceback) {
          syntaxOutput.push(...toOutputLines(analysis.error.traceback, "error"));
        }
        syntaxOutput.push({ text: "─── Завершено с ошибкой ───", type: "info" });

        appendOutputBatch(syntaxOutput);
        setRuntimeError(analysis.error);
        return;
      }

      const prompts = analysis.prompts ?? [];
      const collectedInputs: string[] = [];

      for (let i = 0; i < prompts.length; i += 1) {
        const prompt = prompts[i] && prompts[i].trim().length > 0
          ? prompts[i]
          : `Введите значение #${i + 1}: `;

        setInputPromptText(prompt);
        setWaitingForInput(true);

        const enteredValue = await new Promise<string>((resolve) => {
          inputResolveRef.current = resolve;
        });

        collectedInputs.push(enteredValue);
      }

      setWaitingForInput(false);
      setInputPromptText("");

      const execution = await executeCode(pyodide, code, collectedInputs);
      const runOutput: OutputLine[] = [];

      runOutput.push(...toOutputLines(execution.stdout, "output"));
      runOutput.push(...toOutputLines(execution.stderr, "error"));

      if (execution.error) {
        const location = formatErrorLocation(execution.error);
        runOutput.push({ text: `${execution.error.name}: ${execution.error.message}`, type: "error" });
        if (location) {
          runOutput.push({ text: location, type: "error" });
        }
        if (execution.error.traceback) {
          runOutput.push(...toOutputLines(execution.error.traceback, "error"));
        }
        runOutput.push({ text: "─── Завершено с ошибкой ───", type: "info" });
        setRuntimeError(execution.error);
      } else {
        runOutput.push({ text: "─── Завершено ───", type: "info" });
      }

      appendOutputBatch(runOutput);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      appendOutput({ text: `Ошибка запуска: ${message}`, type: "error" });
      appendOutput({ text: "─── Завершено с ошибкой ───", type: "info" });
    } finally {
      setIsRunning(false);
      setWaitingForInput(false);
      setInputPromptText("");
      setUserInputValue("");
      inputResolveRef.current = null;
    }
  }, [analyzeInputs, appendOutput, appendOutputBatch, code, executeCode, isRunning, loadPyodide]);

  const handleInputSubmit = React.useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (!inputResolveRef.current) {
        return;
      }

      const enteredValue = userInputValue;
      const formattedPrompt = inputPromptText && inputPromptText.trim().length > 0 ? inputPromptText : "> ";

      setOutputLines((prev) => [
        ...prev,
        { text: `${formattedPrompt}${enteredValue}`, type: "output" },
      ]);

      inputResolveRef.current(enteredValue);
      inputResolveRef.current = null;
      setUserInputValue("");
      setWaitingForInput(false);
    },
    [inputPromptText, userInputValue]
  );

  const handleClear = React.useCallback(() => {
    setRuntimeError(null);
    setCode("");
    setWaitingForInput(false);
    setInputPromptText("");
    setUserInputValue("");
    inputResolveRef.current = null;
    setOutputLines([
      { text: "Python 3.12.1 (Pyodide)", type: "system" },
      { text: 'Консоль очищена. Нажмите "Запустить" для выполнения.', type: "info" },
    ]);
  }, []);

  const outputColor = (type: OutputLine["type"]) => {
    switch (type) {
      case "system":
        return "text-white/40";
      case "info":
        return "text-[#b4cad6]";
      case "prompt":
        return "text-[#b4cad6]";
      case "error":
        return "text-red-400";
      case "output":
        return "text-[#a3f69c]";
      default:
        return "text-white/80";
    }
  };

  return (
    <section className="grid gap-4 border border-white/10 bg-surface-container-low p-4 shadow-academic-card xl:grid-cols-[1.6fr_0.9fr]">
      <div className="overflow-hidden border border-white/10 bg-surface-container-lowest shadow-sm">
        <div className="flex items-center justify-between border-b border-white/10 bg-surface-container-high px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined !text-[18px] text-primary">description</span>
            <span className="font-[var(--font-fira-code)] text-sm font-medium text-on-surface">
              script.py
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClear}
              title="Очистить код и терминал"
              className="flex items-center gap-1.5 border border-white/15 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-on-surface-variant transition hover:border-white/35 hover:bg-white/5 hover:text-primary"
            >
              <span className="material-symbols-outlined !text-[14px]">delete_sweep</span>
              Очистить
            </button>

            <button
              type="button"
              onClick={handleRun}
              disabled={isRunning || pyodideLoading}
              className="flex items-center gap-2 bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRunning ? (
                <>
                  <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Выполняется...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined !text-[16px]">play_arrow</span>
                  Запустить
                </>
              )}
            </button>
          </div>
        </div>

        <div className="min-h-[460px] bg-surface-container-lowest">
          <Editor
            language="python"
            theme="unt-python-dark"
            value={code}
            onMount={handleEditorMount}
            onChange={(nextValue) => {
              setCode(nextValue ?? "");
              if (runtimeError) {
                setRuntimeError(null);
              }
            }}
            height="460px"
            options={{
              automaticLayout: true,
              minimap: { enabled: false },
              fontFamily: "var(--font-fira-code), 'Fira Code', monospace",
              fontSize: 14,
              lineHeight: 28,
              tabSize: 4,
              insertSpaces: true,
              smoothScrolling: true,
              scrollBeyondLastLine: false,
              glyphMargin: false,
              folding: false,
              lineDecorationsWidth: 8,
              lineNumbersMinChars: 2,
              padding: { top: 0, bottom: 0 },
              renderWhitespace: "selection",
              bracketPairColorization: { enabled: true },
              quickSuggestions: {
                comments: false,
                strings: false,
                other: true,
              },
            }}
          />
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-black px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-on-surface-variant">
          <div className="flex items-center gap-4">
            <span>UTF-8</span>
            <span>Python 3.12</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Ln {cursorLine}, Col {cursorCol}</span>
            <span className="flex items-center gap-1">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isRunning ? "animate-pulse bg-yellow-300" : runtimeError ? "bg-red-300" : "bg-[#a3f69c]"
                }`}
              />
              {isRunning
                ? "Выполняется"
                : waitingForInput
                  ? "Ожидает ввод"
                  : runtimeError
                    ? "Ошибка"
                    : pyodideReady
                      ? "Готово"
                      : "Ожидание"}
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-hidden border border-white/10 shadow-academic-panel">
        <div className="flex items-center justify-between border-b border-white/10 bg-surface-dim px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined !text-[16px]">terminal</span>
            <span className="font-[var(--font-fira-code)] text-xs font-semibold uppercase tracking-[0.14em]">
              Терминал
            </span>
          </div>
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-blue-300" />
          </div>
        </div>

        <div
          ref={terminalRef}
          className="min-h-[460px] max-h-[460px] overflow-y-auto bg-[#0d0f0e] p-4 font-[var(--font-fira-code)] text-sm text-white/95"
        >
          {outputLines.map((line, index) => (
            <div key={index} className={`leading-7 ${outputColor(line.type)}`}>
              {line.text}
            </div>
          ))}

          {waitingForInput && (
            <div className="mt-1">
              <span className="text-[#b4cad6]">{inputPromptText}</span>
              <form onSubmit={handleInputSubmit} className="inline">
                <input
                  ref={inputRef}
                  type="text"
                  value={userInputValue}
                  onChange={(event) => setUserInputValue(event.target.value)}
                  className="ml-1 w-40 border-b border-[#d6e3ff] bg-transparent font-[var(--font-fira-code)] text-sm text-[#d6e3ff] outline-none"
                  autoComplete="off"
                  autoFocus
                />
              </form>
              <span className="ml-1 inline-block h-5 w-2 animate-pulse bg-[#d6e3ff]" />
            </div>
          )}

          {!waitingForInput && !isRunning && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-[#b4cad6]">➜</span>
              <span className="h-5 w-2 animate-pulse bg-[#d6e3ff]" />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-black px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-on-surface-variant">
          <div className="flex items-center gap-4">
            <span>UTF-8</span>
            <span>Python 3.12</span>
          </div>
          <div className="flex items-center gap-4">
            <span>
              {isRunning
                ? "Работает..."
                : waitingForInput
                  ? "Ввод..."
                  : runtimeError
                    ? "Ошибка"
                    : "Готово"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
