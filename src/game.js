// Adjust these timings to change the pace of the wait.
export const GAME_TIMING = {
  firstBusMs: 90_000,
  nextPersonMs: 20_000,
  forcedBoardMs: 5_000,
};

/** A small state machine kept separate from rendering and controls. */
export class Game {
  constructor(onChange, timing = GAME_TIMING) {
    this.onChange = onChange;
    this.timing = timing;
    this.timers = new Set();
    this.state = { phase: 'menu', people: 2, unlocked: false };
  }
  emit() { this.onChange({ ...this.state }); }
  schedule(fn, delay) {
    const timer = setTimeout(() => { this.timers.delete(timer); fn(); }, delay);
    this.timers.add(timer);
  }
  clearTimers() { this.timers.forEach(clearTimeout); this.timers.clear(); }
  start() {
    this.clearTimers();
    this.state = { phase: 'waiting', people: 2, unlocked: false };
    this.emit();
    this.schedule(() => { this.state.phase = 'arriving'; this.emit(); }, this.timing.firstBusMs);
  }
  busReady() {
    if (this.state.phase === 'arriving') {
      this.state.phase = 'bus';
      this.emit();
    } else if (this.state.phase === 'forced-arriving') {
      this.state.phase = 'forced';
      this.emit();
      this.schedule(() => this.board(), this.timing.forcedBoardMs);
    }
  }
  stay() {
    if (this.state.phase !== 'bus') return;
    this.state.phase = 'departing';
    this.state.unlocked = true;
    this.emit();
  }
  busDeparted() {
    if (this.state.phase !== 'departing') return;
    this.state.phase = 'waiting';
    this.emit();
    const arrive = () => {
      if (this.state.phase !== 'waiting') return;
      this.state.people += 1;
      if (this.state.people >= 4) {
        this.state.phase = 'forced-arriving';
        this.emit();
      } else {
        this.emit();
        this.schedule(arrive, this.timing.nextPersonMs);
      }
    };
    this.schedule(arrive, this.timing.nextPersonMs);
  }
  board() {
    if (!['bus', 'forced'].includes(this.state.phase)) return;
    this.clearTimers();
    this.state.phase = 'ending';
    this.emit();
  }
}
