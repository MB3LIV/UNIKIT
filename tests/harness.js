/**
 * A very small test harness: no library, so every line can be explained.
 *
 *   test("name", async () => { assert.equal(actual, expected); });
 */
const tests = [];

export function test(name, body) {
  tests.push({ name, body });
}

export const assert = {
  equal(actual, expected, message = "Values differ") {
    if (!Object.is(actual, expected)) {
      throw new Error(`${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  },
  same(actual, expected, message = "Contents differ") {
    this.equal(JSON.stringify(actual), JSON.stringify(expected), message);
  },
  ok(value, message = "Expected a true value") {
    if (!value) throw new Error(message);
  },
};

/** Puts markup on the page and returns its first element. */
export function mount(markup) {
  const stage = document.querySelector("#stage");
  stage.innerHTML = markup;
  return stage.firstElementChild;
}

/** Sends a key press to an element. */
export function press(element, key) {
  element.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, composed: true, cancelable: true })
  );
}

/** Records every event of one type. */
export function record(target, type) {
  const events = [];
  target.addEventListener(type, (event) => events.push(event));
  return events;
}

/** Waits until a condition is true, or fails after one second. */
export async function until(condition, message = "Timed out") {
  const limit = performance.now() + 1000;
  while (!condition()) {
    if (performance.now() > limit) throw new Error(message);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

export async function run() {
  const list = document.querySelector("#results");
  let passed = 0;
  for (const { name, body } of tests) {
    const item = document.createElement("li");
    try {
      await body();
      passed += 1;
      item.className = "pass";
      item.textContent = `Pass: ${name}`;
    } catch (error) {
      item.className = "fail";
      item.textContent = `Fail: ${name}. ${error.message}`;
      console.error(name, error);
    }
    list.append(item);
  }
  document.querySelector("#stage").replaceChildren();
  document.querySelector("#summary").textContent = `${passed} of ${tests.length} tests passed`;
}
