// For blows that hold on and chew: everyone in reach is hit again on every beat for as long as the move lasts.
export const biting = (move) => ({
  ...move,
  onStart(f, world) {
    f.attack.bites = 0;
    move.onStart?.(f, world);
  },
  onActive(f, world) {
    const a = f.attack;
    const count = Math.floor((a.time - this.startup) / this.beat);
    if (count > a.bites) {
      a.bites = count;
      a.hits = [];
    }
    move.onActive?.(f, world);
  },
});
