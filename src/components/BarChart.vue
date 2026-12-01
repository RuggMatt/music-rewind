<template>
  <div class="viz bar-chart" ref="root" @mouseleave="hover = null">
    <div class="plot" ref="plot">
    <svg :viewBox="`0 0 ${width} ${height}`" role="img" :aria-label="label">
      <!-- recessive grid -->
      <g class="grid">
        <line v-for="t in ticks" :key="'g' + t"
          :x1="padL" :x2="width" :y1="y(t)" :y2="y(t)" />
      </g>
      <g>
        <path v-for="(d, i) in data" :key="'b' + i"
          class="bar" :class="{ dim: hover !== null && hover !== i }"
          :d="barPath(i, d.value)" />
      </g>
      <!-- full-height hit targets, larger than the marks -->
      <g>
        <rect v-for="(d, i) in data" :key="'h' + i"
          class="hit" :x="padL + i * slot" y="0" :width="slot" :height="height - padB"
          @mouseenter="hover = i" @touchstart.passive="hover = i" />
      </g>
    </svg>
    <div v-if="hover !== null" class="tip"
      :style="{ left: ((padL + (hover + 0.5) * slot) / width * 100) + '%' }">
      <div class="tip-title">{{ data[hover].title || data[hover].label }}</div>
      <div class="tip-value">{{ fmt(data[hover].value) }} {{ unit }}</div>
    </div>
    </div>
    <div class="axis-y">
      <span v-for="t in ticks" :key="'t' + t" :style="{ top: (y(t) / height * 100) + '%' }">{{ fmt(t) }}</span>
    </div>
    <div class="axis-x" :style="{ paddingLeft: (padL / width * 100) + '%' }">
      <span v-for="(d, i) in data" :key="'x' + i">{{ showLabel(i) ? d.label : '' }}</span>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    data: { type: Array, required: true }, // [{ label, value, title? }]
    unit: { type: String, default: '' },
    label: { type: String, default: '' },
    labelEvery: { type: Number, default: 1 },
  },
  data: () => ({
    hover: null,
    width: 600,
    height: 180,
    padL: 0,
    padB: 0,
  }),
  computed: {
    max() {
      return Math.max(1, ...this.data.map(d => d.value));
    },
    ticks() {
      const raw = this.max / 3;
      const mag = Math.pow(10, Math.floor(Math.log10(raw)));
      const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw);
      const out = [];
      for (let t = 0; t <= this.max; t += step) out.push(t);
      return out;
    },
    top() {
      return Math.max(this.max, this.ticks[this.ticks.length - 1]);
    },
    slot() {
      return (this.width - this.padL) / this.data.length;
    },
  },
  mounted() {
    this.measure();
    if (window.ResizeObserver) {
      this.ro = new ResizeObserver(this.measure);
      this.ro.observe(this.$refs.plot);
    } else {
      window.addEventListener('resize', this.measure);
    }
  },
  beforeDestroy() {
    if (this.ro) this.ro.disconnect();
    window.removeEventListener('resize', this.measure);
  },
  methods: {
    measure() {
      const w = this.$refs.plot && this.$refs.plot.clientWidth;
      if (w) this.width = w;
    },
    y(v) {
      const h = this.height - this.padB - 8;
      return 8 + h - (v / this.top) * h;
    },
    barPath(i, v) {
      const gap = Math.max(2, this.slot * 0.2);
      const x0 = this.padL + i * this.slot + gap / 2;
      const w = this.slot - gap;
      const base = this.y(0);
      const top = this.y(v);
      if (v <= 0) return '';
      const r = Math.min(4, w / 2, base - top);
      // rounded data-end, square at the baseline
      return `M${x0},${base} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x0 + w - r} Q${x0 + w},${top} ${x0 + w},${top + r} V${base} Z`;
    },
    fmt(v) {
      return Math.round(v).toLocaleString();
    },
    showLabel(i) {
      return i % this.labelEvery === 0;
    },
  },
};
</script>

<style scoped>
.bar-chart {
  position: relative;
  padding-left: 40px;
  padding-bottom: 22px;
}
.plot {
  position: relative;
}
svg {
  display: block;
  width: 100%;
  height: 180px;
  overflow: visible;
}
.grid line {
  stroke: var(--grid);
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
}
.bar {
  fill: var(--series-1);
  transition: opacity 0.15s;
}
.bar.dim {
  opacity: 0.45;
}
.hit {
  fill: transparent;
  cursor: default;
}
.axis-y {
  position: absolute;
  left: 0;
  top: 0;
  width: 34px;
  height: 180px;
}
.axis-y span {
  position: absolute;
  right: 0;
  transform: translateY(-50%);
  font-size: 11px;
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}
.axis-x {
  display: flex;
  margin-top: 4px;
}
.axis-x span {
  flex: 1 1 0;
  text-align: center;
  font-size: 11px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: visible;
}
.tip {
  position: absolute;
  top: -8px;
  transform: translate(-50%, -100%);
  pointer-events: none;
  background: var(--tip-bg);
  color: var(--tip-text);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 12px;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  z-index: 2;
}
.tip-value {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>
