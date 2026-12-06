export const TOOLS = [
  {
    id: "compiler",
    title: "Code Compiler",
    cat: "Coding",
    desc: "",
    icon: "compiler",
    color: "var(--acc)",
    status: "Coming Soon",
    tags: [],
  },
  {
    id: "ec",
    title: "EC Simulator",
    cat: "Hardware",
    desc: "",
    icon: "circuit",
    color: "var(--b)",
    status: "Coming Soon",
    tags: [],
  },
];

export const LANGUAGES = [
  {
    id: "javascript",
    label: "JavaScript",
    color: "#f7df1e",
    starter: `// JavaScript\nfunction greet(name) {\n  console.log("Hello, " + name + "!");\n}\n\ngreet("HandsOnHub");`,
  },
  {
    id: "python",
    label: "Python",
    color: "#3776ab",
    starter: `# Python\ndef greet(name):\n    print(f"Hello, {name}!")\n\ngreet("HandsOnHub")`,
  },
  {
    id: "cpp",
    label: "C++",
    color: "#00599c",
    starter: `// C++\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, HandsOnHub!" << endl;\n    return 0;\n}`,
  },
  {
    id: "java",
    label: "Java",
    color: "#ed8b00",
    starter: `// Java\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, HandsOnHub!");\n    }\n}`,
  },
  {
    id: "c",
    label: "C",
    color: "#a8b9cc",
    starter: `// C\n#include <stdio.h>\n\nint main() {\n    printf("Hello, HandsOnHub!\\n");\n    return 0;\n}`,
  },
];

export const JS_SNIPPETS = {
  "Hello World": `console.log("Hello, HandsOnHub!");`,
  Fibonacci: `function fib(n) {\n  const res = [0, 1];\n  for (let i = 2; i < n; i++) res.push(res[i - 1] + res[i - 2]);\n  return res.slice(0, n);\n}\nconsole.log("Fibonacci(8):", fib(8).join(", "));`,
  Factorial: `const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));\nconsole.log("5! =", fact(5));`,
  "Bubble Sort": `const arr = [64, 25, 12, 22, 11];\nfor (let i = 0; i < arr.length; i++) {\n  for (let j = 0; j < arr.length - i - 1; j++) {\n    if (arr[j] > arr[j + 1]) [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n  }\n}\nconsole.log("Sorted:", arr.join(", "));`,
  "Binary Search": `function bs(arr, target) {\n  let l = 0, r = arr.length - 1;\n  while (l <= r) {\n    const m = (l + r) >> 1;\n    if (arr[m] === target) return m;\n    if (arr[m] < target) l = m + 1; else r = m - 1;\n  }\n  return -1;\n}\nconsole.log("Index of 23:", bs([2, 5, 8, 12, 16, 23, 38], 23));`,
};

export const EC_COMPONENTS = [
  { id: "resistor", label: "Resistor", color: "#fbbf24", symbol: "Ω", desc: "Limits current flow" },
  { id: "capacitor", label: "Capacitor", color: "#38bdf8", symbol: "C", desc: "Stores electric charge" },
  { id: "inductor", label: "Inductor", color: "#a78bfa", symbol: "L", desc: "Stores magnetic energy" },
  { id: "battery", label: "Battery", color: "#34d399", symbol: "V", desc: "DC voltage source" },
  { id: "led", label: "LED", color: "#f472b6", symbol: "▶|", desc: "Light emitting diode" },
  { id: "switch", label: "Switch", color: "#94a3b8", symbol: "/", desc: "Open/close circuit" },
  { id: "diode", label: "Diode", color: "#fb923c", symbol: "D", desc: "One-way current flow" },
  { id: "ground", label: "Ground", color: "#64748b", symbol: "⏚", desc: "Reference potential" },
];

export const FORMULAS = [
  { name: "Ohm's Law", eq: "V = I × R", vars: "V (Volts) · I (Amps) · R (Ohms)" },
  { name: "Power", eq: "P = V × I", vars: "P (Watts) · V (Volts) · I (Amps)" },
  { name: "Capacitance", eq: "Q = C × V", vars: "Q (Coulombs) · C (Farads) · V (Volts)" },
  { name: "RC Time", eq: "τ = R × C", vars: "τ (Seconds) · R (Ohms) · C (Farads)" },
];

export const REGEX_PRESETS = [
  {
    name: "Email",
    pattern: "[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}",
    flags: "g",
    sample: "Contact team@handsonhub.dev or support@lpu.edu.in for help.",
  },
  {
    name: "URL",
    pattern: "https?:\\/\\/[\\w.-]+(?:\\/[\\w./?%&=-]*)?",
    flags: "g",
    sample: "Visit https://handsonhub.dev/courses or http://localhost:5173",
  },
  {
    name: "Phone (IN)",
    pattern: "(?:\\+91[-\\s]?)?[6-9]\\d{9}",
    flags: "g",
    sample: "Reach out at +91 9876543210 or 9123456789.",
  },
  {
    name: "Hex Color",
    pattern: "#[0-9a-fA-F]{6}\\b",
    flags: "g",
    sample: "Palette: #8b7cf6, #34d399, #fbbf24, #fb7185",
  },
];
