const { processGraph } = require('./graphProcessor');

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    process.exit(1);
  }
}

console.log("Running Graph Processor tests...");

// Test Case 1: Simple Tree
console.log("Test Case 1: Simple Tree");
const res1 = processGraph(["A->B", "A->C", "B->D"]);
assert(res1.summary.total_trees === 1, "Should have 1 tree");
assert(res1.summary.total_cycles === 0, "Should have 0 cycles");
assert(res1.summary.largest_tree_root === "A", "Largest tree root should be A");
assert(res1.hierarchies[0].depth === 3, "Depth of tree should be 3");
assert(JSON.stringify(res1.hierarchies[0].tree) === JSON.stringify({ A: { B: { D: {} }, C: {} } }), "Tree structure mismatch");
console.log("✅ Passed Test Case 1");

// Test Case 2: Duplicates
console.log("Test Case 2: Duplicates");
const res2 = processGraph(["A->B", "A->C", "A->B", "A->C", "B->D"]);
assert(res2.duplicate_edges.length === 2, "Should detect 2 duplicate edges");
assert(res2.duplicate_edges.includes("A->B"), "Should include A->B in duplicates");
assert(res2.duplicate_edges.includes("A->C"), "Should include A->C in duplicates");
assert(res2.summary.total_trees === 1, "Should have 1 tree");
console.log("✅ Passed Test Case 2");

// Test Case 3: Invalid Formats
console.log("Test Case 3: Invalid Formats");
const res3 = processGraph(["hello", "1->2", "AB->C", "A-B", "A->", "A->A", ""]);
assert(res3.invalid_entries.length === 7, "Should detect 7 invalid entries");
assert(res3.invalid_entries.includes("hello"), "Should catch 'hello'");
assert(res3.invalid_entries.includes("1->2"), "Should catch '1->2'");
assert(res3.invalid_entries.includes("AB->C"), "Should catch 'AB->C'");
assert(res3.invalid_entries.includes("A-B"), "Should catch 'A-B'");
assert(res3.invalid_entries.includes("A->"), "Should catch 'A->'");
assert(res3.invalid_entries.includes("A->A"), "Should catch self-loop 'A->A'");
assert(res3.invalid_entries.includes(""), "Should catch empty string");
console.log("✅ Passed Test Case 3");

// Test Case 4: Multi-parent Rule
console.log("Test Case 4: Multi-parent Rule");
const res4 = processGraph(["A->D", "B->D"]);
// First parent wins, so A->D is accepted. B->D is ignored.
// Since the edge B->D is ignored, B has no valid connections and should not appear in the hierarchies.
assert(res4.summary.total_trees === 1, "Should have 1 tree (A)");
assert(res4.hierarchies.length === 1, "Should have exactly 1 hierarchy");
assert(res4.hierarchies[0].root === "A", "First hierarchy root should be A");
assert(JSON.stringify(res4.hierarchies[0].tree) === JSON.stringify({ A: { D: {} } }), "Tree A structure mismatch");
console.log("✅ Passed Test Case 4");

// Test Case 5: Pure Cycle
console.log("Test Case 5: Pure Cycle");
const res5 = processGraph(["A->B", "B->C", "C->A"]);
assert(res5.summary.total_trees === 0, "Should have 0 trees");
assert(res5.summary.total_cycles === 1, "Should have 1 cycle");
assert(res5.hierarchies[0].root === "A", "Cyclic root should be A (lexicographically smallest)");
assert(res5.hierarchies[0].has_cycle === true, "Should have has_cycle: true");
assert(JSON.stringify(res5.hierarchies[0].tree) === JSON.stringify({}), "Cyclic tree should be empty object");
console.log("✅ Passed Test Case 5");

// Test Case 6: Multiple Trees & Tie-breaker
console.log("Test Case 6: Multiple Trees & Tie-breaker");
const res6 = processGraph(["B->C", "A->D"]);
// Tree 1: B->C (depth 2, root B)
// Tree 2: A->D (depth 2, root A)
// Depth is same (2). Root A is lexicographically smaller than B.
assert(res6.summary.total_trees === 2, "Should have 2 trees");
assert(res6.summary.largest_tree_root === "A", "Largest tree root should be A due to tie-breaker");
console.log("✅ Passed Test Case 6");

// Test Case 7: Cycle with branch
console.log("Test Case 7: Cycle with branch");
const res7 = processGraph(["A->B", "B->C", "C->A", "A->D"]);
assert(res7.summary.total_trees === 0, "Should have 0 trees");
assert(res7.summary.total_cycles === 1, "Should have 1 cycle");
assert(res7.hierarchies[0].root === "A", "Root should be A");
console.log("✅ Passed Test Case 7");

console.log("\nALL TESTS PASSED SUCCESSFULLY! 🎉");
