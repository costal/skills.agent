# Time

**A test never waits out a pause the code takes: it moves a fake clock past it.** Waiting in real
time makes the suite as slow as every debounce, poll and backoff it covers. The examples are
Vitest's (`vi`); Jest's fake timers (`jest`) have the same calls.

## Which clock

Which clock depends on what runs under it:

- **Moving clock,** when something that polls or schedules on its own runs under it: a store whose
  queries start on a zero-delay timer, or Testing Library's `waitFor`, which polls on real timers
  under Vitest (it detects only Jest's fake timers). Both stop on a still clock. Fake only the
  timers the pause uses and let the clock move with real time, then skip the pause:

  ```ts
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"], shouldAdvanceTime: true });
  await vi.runOnlyPendingTimersAsync(); // or vi.advanceTimersByTimeAsync(ms) for a known delay
  ```

  `vi.waitFor` moves a fake clock only as fast as it polls, so a check that waits for a pause fires
  the pending timers itself.

- **Frozen clock,** to hold a pause still (a save that must not happen on its own). Fake only what
  the code times with, move it by hand with `vi.advanceTimersByTime(ms)`, and switch back to real
  timers before anything that polls on its own starts.

- **Real time stays** only where a fake clock would weaken the assertion: a wake that crosses to a
  worker by message, on no clock. Say why beside the wait, in the form the repository's lint asks
  for, if it forbids sleeps in tests.

`user-event` under a fake clock is set up with `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`.
The shared setup runs a test's pending fake timers and restores real ones after each test, as
Testing Library advises, so a clock left on never leaks into the next.

## Showing that something does not happen

**Something that must not happen is shown at the moment it would have happened, never after a
pause.** Wait for the step after which the code has decided, then assert:

- the step the test holds itself, reached (a held answer, a held open, a lock's request pending);
- the code's own promise for it (a returned promise, an open it awaited);
- a read of the store made after the code's own read: a store that answers in order has, by then,
  given the code its answer;
- a twin told the same events after it and doing the same work: once the twin has acted, the code
  under test would have;
- a later event the code handles in order (a row stored after, taken in).

Then check that the wait has teeth: make the code do what it must not, in a local change you revert,
and see the test fail. A wait that passes either way shows nothing.
