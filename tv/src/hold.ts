/** Tek basışın götürdüğü süre. */
const STEP_MS = 10_000;
/** Basılı tutmanın ilk saniyesindeki hız: gerçek bir saniyede geçilen film süresi. */
const SLOW = 60_000;
const FASTEST_MIN = 120_000;
/** En yüksek hızla içeriğin bütünü bu kadar saniyede geçilir; uzun içerikte de sona yaklaşık on saniyede varılır. */
const WHOLE_SEC = 4;
const STEADY_SEC = 1;
const RAMP_SEC = 6;
/** TV takılırsa aradaki süre sarmaya katılmaz. */
const MAX_GAP_MS = 500;

/** Basılı tutulan sarma tuşu. Hızı sayıdan değil süreden gelir; tuşun yinelenme aralığı TV'den TV'ye değişebilir. */
export class Hold {
  #since = 0;
  #last = 0;

  /** Bu basışın ya da yinelenmenin götüreceği süre. `total`: filmin süresi, bilinmiyorsa 0. */
  step(now: number, held: boolean, total: number): number {
    const gap = Math.min(MAX_GAP_MS, now - this.#last);
    this.#last = now;
    if (!held) {
      this.#since = now;
      return STEP_MS;
    }
    const fastest = Math.max(FASTEST_MIN, total / WHOLE_SEC);
    const ramp = Math.max(0, Math.min(1, ((now - this.#since) / 1_000 - STEADY_SEC) / RAMP_SEC));
    // Önce yavaş, sonra hızla artar: yakın bir yere giderken de tutturulabilsin.
    return ((SLOW + (fastest - SLOW) * ramp ** 2) * gap) / 1_000;
  }
}
