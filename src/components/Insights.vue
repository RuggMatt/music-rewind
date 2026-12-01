<template>
  <div class="insights">
    <v-card outlined class="mb-4 viz-card">
      <v-card-title class="text-subtitle-1 font-weight-bold">Listening calendar</v-card-title>
      <v-card-text>
        <year-calendar :year="yearNum" :plays-by-day="playsByDay" :minutes-per-play="minutesPerPlay" />
      </v-card-text>
    </v-card>

    <v-row>
      <v-col cols="12" md="6">
        <v-card outlined class="viz-card fill-height">
          <v-card-title class="text-subtitle-1 font-weight-bold">Minutes per month</v-card-title>
          <v-card-text>
            <bar-chart :data="byMonth" unit="min" label="Estimated minutes listened per month" />
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card outlined class="viz-card fill-height">
          <v-card-title class="text-subtitle-1 font-weight-bold">Time of day</v-card-title>
          <v-card-text>
            <bar-chart :data="byHour" unit="min" :label-every="3" label="Estimated minutes listened by hour of day" />
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-card outlined class="mt-4 mb-4 viz-card" v-if="!artist && topArtists.length">
      <v-card-title class="text-subtitle-1 font-weight-bold">Top artists by plays</v-card-title>
      <v-card-text>
        <div class="viz artists">
          <button v-for="a in topArtists" :key="a.name" type="button" class="artist-row"
            :title="`${a.name}: ${a.plays} plays. Click to filter by this artist`" @click="$emit('artist', a.name)">
            <span class="artist-name">{{ a.name }}</span>
            <span class="artist-track"><span class="artist-bar" :style="{ width: (a.plays / topArtists[0].plays * 100) + '%' }" /></span>
            <span class="artist-value">{{ a.plays.toLocaleString() }}</span>
          </button>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import BarChart from './BarChart';
import YearCalendar from './YearCalendar';
import { artistOf } from '../utils/artist';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

function hourLabel(h) {
  const suffix = h < 12 ? 'a' : 'p';
  const n = h % 12 === 0 ? 12 : h % 12;
  return n + suffix;
}

export default {
  components: { BarChart, YearCalendar },
  props: {
    // raw history entries (all years)
    plays: { type: Array, required: true },
    year: { type: [String, Number], required: true },
    artist: { type: String, default: null },
    minutesPerPlay: { type: Number, default: 3 },
  },
  computed: {
    yearNum() {
      return Number(this.year);
    },
    yearPlays() {
      const out = [];
      for (const p of this.plays) {
        const d = new Date(p.time);
        if (d.getFullYear() === this.yearNum) out.push({ entry: p, date: d });
      }
      return out;
    },
    playsByDay() {
      const out = {};
      for (const { date } of this.yearPlays) {
        const k = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
        out[k] = (out[k] || 0) + 1;
      }
      return out;
    },
    byMonth() {
      const counts = new Array(12).fill(0);
      for (const { date } of this.yearPlays) counts[date.getMonth()]++;
      return counts.map((c, i) => ({
        label: MONTHS[i],
        title: `${MONTHS_LONG[i]} ${this.year}`,
        value: c * this.minutesPerPlay,
      }));
    },
    byHour() {
      const counts = new Array(24).fill(0);
      for (const { date } of this.yearPlays) counts[date.getHours()]++;
      return counts.map((c, h) => ({
        label: hourLabel(h),
        title: `${hourLabel(h)}m – ${hourLabel((h + 1) % 24)}m`,
        value: c * this.minutesPerPlay,
      }));
    },
    topArtists() {
      const counts = {};
      for (const { entry } of this.yearPlays) {
        const name = artistOf(entry);
        if (!name) continue;
        counts[name] = (counts[name] || 0) + 1;
      }
      return Object.keys(counts)
        .map(name => ({ name, plays: counts[name] }))
        .sort((a, b) => b.plays - a.plays)
        .slice(0, 10);
    },
  },
};
</script>

<style scoped>
.artist-row {
  width: 100%;
  text-align: left;
  border-radius: 4px;
  cursor: pointer;
  display: grid;
  grid-template-columns: minmax(80px, 180px) 1fr 48px;
  align-items: center;
  gap: 12px;
  padding: 3px 0;
  font-size: 13px;
}
.artist-row:hover .artist-name,
.artist-row:focus-visible .artist-name {
  text-decoration: underline;
}
.artist-row:hover .artist-bar {
  opacity: 0.8;
}
.artist-name {
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.artist-track {
  height: 12px;
}
.artist-bar {
  display: block;
  height: 100%;
  background: var(--series-1);
  border-radius: 0 4px 4px 0;
  min-width: 2px;
}
.artist-value {
  text-align: right;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}
</style>
