function assert(value) {
  if (!value) throw Error("Assertion failed");
}
assert.equal = (actual, expected) => {
  if (actual !== expected)
    throw Error("Expected " + expected + ", got " + actual);
};
function ui(action, number) {
  const button = document.createElement("button");
  button.dataset.a = action;
  button.dataset.n = String(number);
  document.body.append(button);
  button.click();
  button.remove();
}
// The snapshots are JSON-serializable game state with stable property order.
assert.deepStrictEqual = (actual, expected) => {
  assert.equal(JSON.stringify(actual), JSON.stringify(expected));
};
