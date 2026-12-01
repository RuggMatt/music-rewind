<template>
  <div class="viz year-calendar">
    <div class="months">
      <div v-for="m in months" :key="m.index" class="month">
        <div class="month-name">{{ m.name }}</div>
        <div class="days">
          <span v-for="(w, i) in weekdays" :key="'w' + i" class="weekday">{{ w }}</span>
          <span v-for="n in m.offset" :key="'o' + n" />
          <span v-for="d in m.days" :key="d.day"
            class="day" :class="d.minutes ? 'listened level-' + d.level : ''"
            :title="d.minutes ? `${d.label}: ${d.minutes} min (${d.plays} ${d.plays > 1 ? 'plays' : 'play'})` : d.label">
            {{ d.minutes ? d.minutes : d.day }}
          </span>
        </div>
      </div>
    </div>
    <div class="legend">
      <span>Est. minutes per day</span>
      <span class="swatch level-1" /><span class="swatch level-2" /><span class="swatch level-3" /><span class="swatch level-4" />
      <span>more</span>
    </div>
  </div>
</template>

<script>
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

export default {
  props: {
    year: { type: Number, required: true },
    // { 'YYYY-M-D': plays }
    playsByDay: { type: Object, required: true },
    minutesPerPlay: { type: Number, default: 3 },
  },
  data: () => ({
    weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  }),
  computed: {
    thresholds() {
      // quartiles of listened days, so the shading spreads across the year
      const vals = Object.keys(this.playsByDay)
        .filter(k => k.startsWith(this.year + '-'))
        .map(k => this.playsByDay[k])
        .sort((a, b) => a - b);
      if (!vals.length) return [0, 0, 0];
      const q = p => vals[Math.floor((vals.length - 1) * p)];
      return [q(0.25), q(0.5), q(0.75)];
    },
    months() {
      const [t1, t2, t3] = this.thresholds;
      return MONTHS.map((name, index) => {
        const count = new Date(this.year, index + 1, 0).getDate();
        const days = [];
        for (let day = 1; day <= count; day++) {
          const plays = this.playsByDay[`${this.year}-${index + 1}-${day}`] || 0;
          const level = plays > t3 ? 4 : plays > t2 ? 3 : plays > t1 ? 2 : 1;
          days.push({
            day,
            plays,
            minutes: plays * this.minutesPerPlay,
            level,
            label: `${name} ${day}`,
          });
        }
        return { index, name, offset: new Date(this.year, index, 1).getDay(), days };
      });
    },
  },
};
</script>

<style scoped>
.months {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px 20px;
}
@media (max-width: 1263px) {
  .months { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 700px) {
  .months { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 12px; }
}
.month-name {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 6px;
  color: var(--text-primary);
}
.days {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
}
.days > span {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  border-radius: 3px;
  min-height: 0;
}
.weekday {
  font-size: 10px !important;
  color: var(--text-secondary);
}
.day {
  color: var(--text-muted);
}
.day.listened {
  color: #fff;
  font-weight: 600;
  font-size: 10px;
  letter-spacing: -0.3px;
}
.level-1 { background: var(--seq-1); }
.level-2 { background: var(--seq-2); }
.level-3 { background: var(--seq-3); }
.level-4 { background: var(--seq-4); }
.legend {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 16px;
  font-size: 12px;
  color: var(--text-secondary);
}
.legend > span:first-child { margin-right: 6px; }
.legend > span:last-child { margin-left: 4px; }
.swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}
</style>
