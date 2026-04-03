// ============================================================
//  TASK SCHEDULER — Efficient Solutions
//  Each function includes Big O complexity analysis
// ============================================================

// ─── Sample Task List ────────────────────────────────────────
const tasks = [
  { name: "Team Standup",      start: 9,  end: 9.5,  priority: "High"   },
  { name: "Email Review",      start: 8,  end: 9,    priority: "Low"    },
  { name: "Sprint Planning",   start: 9,  end: 11,   priority: "High"   },
  { name: "Lunch Break",       start: 12, end: 13,   priority: "Low"    },
  { name: "Code Review",       start: 10, end: 11.5, priority: "Medium" },
  { name: "Client Call",       start: 11, end: 12,   priority: "High"   },
  { name: "Documentation",     start: 13, end: 14,   priority: "Medium" },
  { name: "Bug Fixing",        start: 14, end: 16,   priority: "High"   },
  { name: "Design Review",     start: 15, end: 16,   priority: "Medium" },
  { name: "Daily Report",      start: 16, end: 16.5, priority: "Low"    },
];

// ─── Helpers ─────────────────────────────────────────────────
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

const fmt = (h) => {
  const hrs = Math.floor(h);
  const mins = h % 1 === 0.5 ? "30" : "00";
  return `${String(hrs).padStart(2, "0")}:${mins}`;
};

const hr = (char = "─", len = 55) => char.repeat(len);

const printTask = (t, indent = "  ") =>
  console.log(
    `${indent}[${t.priority.padEnd(6)}] ${t.name.padEnd(20)} ` +
    `${fmt(t.start)} – ${fmt(t.end)}`
  );

// ============================================================
//  1. SORT TASKS BY START TIME
//
//  Algorithm : Array.prototype.sort → TimSort (V8 engine)
//  Time  O(n log n) — comparison-based sort
//  Space O(log n)   — in-place with stack frames
// ============================================================
function sortByStartTime(tasks) {
  return [...tasks].sort((a, b) => a.start - b.start);
}

// ============================================================
//  2. GROUP TASKS BY PRIORITY
//
//  Algorithm : Single-pass hash map bucketing
//  Time  O(n)  — one iteration over the task list
//  Space O(n)  — every task is stored once in the map
// ============================================================
function groupByPriority(tasks) {
  const groups = { High: [], Medium: [], Low: [] };

  for (const task of tasks) {
    // O(1) hash map insert
    if (groups[task.priority]) {
      groups[task.priority].push(task);
    }
  }

  return groups;
}

// ============================================================
//  3. DETECT OVERLAPPING TASKS
//
//  Algorithm : Sort by start time, then single linear scan
//              comparing each task's start to previous end.
//
//  Naïve approach (all pairs) → O(n²) time
//  Optimised approach below  → O(n log n) time
//
//  Time  O(n log n) — dominated by the sort step
//  Space O(n)       — sorted copy + result array
// ============================================================
function detectOverlaps(tasks) {
  const sorted = sortByStartTime(tasks);   // O(n log n)
  const overlaps = [];

  // Single pass — O(n)
  for (let i = 0; i < sorted.length - 1; i++) {
    const curr = sorted[i];
    const next = sorted[i + 1];

    // Overlap condition: next starts before current ends
    if (next.start < curr.end) {
      overlaps.push({ task1: curr, task2: next });
    }
  }

  return overlaps;
}

// ============================================================
//  4. SORT BY PRIORITY THEN START TIME (bonus multi-key sort)
//
//  Time  O(n log n)
//  Space O(log n)
// ============================================================
function sortByPriorityThenStart(tasks) {
  return [...tasks].sort((a, b) => {
    const pDiff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    return pDiff !== 0 ? pDiff : a.start - b.start;
  });
}

// ============================================================
//  5. MEMORY USAGE ESTIMATOR (optional)
//
//  Estimates heap memory used by the task list.
//
//  Per-task breakdown (approximate JS engine bytes):
//    Object overhead  ~  64 bytes
//    name  string     ~  56 + 2 × length bytes  (V8 two-byte)
//    start number     ~  8  bytes
//    end   number     ~  8  bytes
//    priority string  ~  56 + 2 × length bytes
//
//  Time  O(n) — iterates once over tasks
//  Space O(1) — only accumulates a number
// ============================================================
function estimateMemoryBytes(tasks) {
  const OBJECT_OVERHEAD  = 64;
  const STRING_OVERHEAD  = 56;
  const BYTES_PER_CHAR   = 2;   // UTF-16
  const NUMBER_BYTES     = 8;
  const ARRAY_OVERHEAD   = 32;
  const POINTER_SIZE     = 8;

  let total = ARRAY_OVERHEAD + tasks.length * POINTER_SIZE;

  for (const task of tasks) {
    const nameBytes     = STRING_OVERHEAD + task.name.length     * BYTES_PER_CHAR;
    const priorityBytes = STRING_OVERHEAD + task.priority.length * BYTES_PER_CHAR;
    const taskBytes     = OBJECT_OVERHEAD + nameBytes + priorityBytes
                        + NUMBER_BYTES * 2;          // start + end
    total += taskBytes;
  }

  return total;
}

// ============================================================
//  RUNNER — execute and display all features
// ============================================================

console.log(hr("═"));
console.log("  TASK SCHEDULER — Output & Complexity Analysis");
console.log(hr("═"));

// ── 1. Sorted by start time ──────────────────────────────────
console.log("\n  [1] Tasks sorted by start time   O(n log n) time · O(log n) space");
console.log(hr());
sortByStartTime(tasks).forEach((t) => printTask(t));

// ── 2. Grouped by priority ───────────────────────────────────
console.log("\n  [2] Tasks grouped by priority    O(n) time · O(n) space");
console.log(hr());
const groups = groupByPriority(tasks);
for (const [level, list] of Object.entries(groups)) {
  console.log(`\n  ◆ ${level} Priority (${list.length} task${list.length !== 1 ? "s" : ""})`);
  list.forEach((t) => printTask(t, "    "));
}

// ── 3. Overlapping tasks ─────────────────────────────────────
console.log("\n  [3] Overlapping tasks            O(n log n) time · O(n) space");
console.log(hr());
const overlaps = detectOverlaps(tasks);
if (overlaps.length === 0) {
  console.log("  No overlapping tasks found.");
} else {
  overlaps.forEach(({ task1, task2 }) => {
    console.log(
      `  OVERLAP: "${task1.name}" (${fmt(task1.start)}–${fmt(task1.end)})` +
      `  ⟷  "${task2.name}" (${fmt(task2.start)}–${fmt(task2.end)})`
    );
  });
}

// ── 4. Multi-key sort ────────────────────────────────────────
console.log("\n  [4] Sorted by priority then start time   O(n log n)");
console.log(hr());
sortByPriorityThenStart(tasks).forEach((t) => printTask(t));

// ── 5. Memory estimate ───────────────────────────────────────
console.log("\n  [5] Memory usage estimate        O(n) time · O(1) space");
console.log(hr());
const bytes = estimateMemoryBytes(tasks);
console.log(`  Task count  : ${tasks.length}`);
console.log(`  Est. memory : ${bytes} bytes  (~${(bytes / 1024).toFixed(2)} KB)`);

// Show how memory scales with n
console.log("\n  Scaling projection:");
[10, 100, 1_000, 10_000, 100_000].forEach((n) => {
  const fakeTasks = Array.from({ length: n }, (_, i) => ({
    name: `Task ${i}`,
    start: i,
    end: i + 1,
    priority: ["High", "Medium", "Low"][i % 3],
  }));
  const mem = estimateMemoryBytes(fakeTasks);
  console.log(
    `    n = ${String(n).padStart(6)}  →  ~${(mem / 1024).toFixed(1).padStart(8)} KB`
  );
});

// ── Complexity Summary ───────────────────────────────────────
console.log("\n" + hr("═"));
console.log("  COMPLEXITY SUMMARY");
console.log(hr("═"));
console.log("  Function                  Time          Space");
console.log(hr());
console.log("  sortByStartTime           O(n log n)    O(log n)");
console.log("  groupByPriority           O(n)          O(n)");
console.log("  detectOverlaps            O(n log n)    O(n)");
console.log("  sortByPriorityThenStart   O(n log n)    O(log n)");
console.log("  estimateMemoryBytes       O(n)          O(1)");
console.log(hr("═"));