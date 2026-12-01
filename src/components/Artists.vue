<template>
  <div class="viz artists-list">
    <div class="controls">
      <v-text-field
        v-model="search"
        label="Search artists"
        prepend-inner-icon="mdi-magnify"
        clearable
        hide-details
        dense
        outlined
      />
      <v-select
        v-model="sort"
        :items="sorts"
        label="Sort by"
        hide-details
        dense
        outlined
        class="sort"
      />
    </div>

    <div class="summary">
      {{ filtered.length.toLocaleString() }} {{ filtered.length === 1 ? 'artist' : 'artists' }}
    </div>

    <div class="head">
      <span>Artist</span>
      <span />
      <span class="num">Songs</span>
      <span class="num">Plays</span>
    </div>
    <button
      v-for="a in range"
      :key="a.name"
      type="button"
      class="artist-item"
      :title="`Show ${a.name} only`"
      @click="$emit('artist', a.name)"
    >
      <span class="name">{{ a.name }}</span>
      <span class="track"><span class="bar" :style="{ width: (a.plays / maxPlays * 100) + '%' }" /></span>
      <span class="num secondary-text">{{ a.songs.toLocaleString() }}</span>
      <span class="num">{{ a.plays.toLocaleString() }}</span>
    </button>
    <div v-if="!filtered.length" class="empty">No artists match "{{ search }}"</div>

    <v-pagination v-if="pages > 1" v-model="page" :length="pages" :total-visible="7" class="mt-4" />
  </div>
</template>

<script>
const PER_PAGE = 25;

export default {
  props: {
    // per-song totals for the selected year: [{ artist, count, ... }]
    songs: { type: Array, required: true },
  },
  data: () => ({
    search: '',
    sort: 'plays',
    page: 1,
    sorts: [
      { text: 'Most played', value: 'plays' },
      { text: 'Least played', value: 'plays-asc' },
      { text: 'Most songs', value: 'songs' },
      { text: 'A–Z', value: 'az' },
      { text: 'Z–A', value: 'za' },
    ],
  }),
  computed: {
    artists() {
      const byName = {};
      for (const s of this.songs) {
        if (!s.artist) continue;
        const a = byName[s.artist] || (byName[s.artist] = { name: s.artist, plays: 0, songs: 0 });
        a.plays += s.count;
        a.songs += 1;
      }
      return Object.values(byName);
    },
    maxPlays() {
      return Math.max(1, ...this.artists.map(a => a.plays));
    },
    filtered() {
      const q = (this.search || '').trim().toLowerCase();
      const list = q ? this.artists.filter(a => a.name.toLowerCase().includes(q)) : this.artists.slice();
      const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
      const cmp = {
        plays: (a, b) => b.plays - a.plays || byName(a, b),
        'plays-asc': (a, b) => a.plays - b.plays || byName(a, b),
        songs: (a, b) => b.songs - a.songs || b.plays - a.plays || byName(a, b),
        az: byName,
        za: (a, b) => byName(b, a),
      }[this.sort];
      return list.sort(cmp);
    },
    pages() {
      return Math.ceil(this.filtered.length / PER_PAGE);
    },
    range() {
      const start = (this.page - 1) * PER_PAGE;
      return this.filtered.slice(start, start + PER_PAGE);
    },
  },
  watch: {
    songs() { this.page = 1; },
    search() { this.page = 1; },
    sort() { this.page = 1; },
  },
};
</script>

<style scoped>
.controls {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.controls > :first-child {
  flex: 1 1 220px;
}
.sort {
  flex: 0 1 180px;
}
.summary {
  margin: 12px 0 4px;
  font-size: 13px;
  color: var(--text-secondary);
}
.head,
.artist-item {
  display: grid;
  grid-template-columns: minmax(100px, 2fr) 3fr 52px 60px;
  align-items: center;
  gap: 12px;
  padding: 6px 4px;
}
.head {
  font-size: 12px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--grid);
}
.artist-item {
  width: 100%;
  text-align: left;
  font-size: 14px;
  border-radius: 4px;
  cursor: pointer;
  border-bottom: 1px solid var(--grid);
}
.artist-item:hover,
.artist-item:focus-visible {
  background: var(--row-hover);
}
.artist-item:hover .name {
  text-decoration: underline;
}
.name {
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.track {
  height: 10px;
}
.bar {
  display: block;
  height: 100%;
  min-width: 2px;
  background: var(--series-1);
  border-radius: 0 4px 4px 0;
}
.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
}
.secondary-text {
  color: var(--text-secondary);
}
.empty {
  padding: 16px 4px;
  color: var(--text-secondary);
}
@media (max-width: 600px) {
  .head,
  .artist-item {
    grid-template-columns: minmax(0, 1fr) 72px 40px 48px;
    gap: 8px;
  }
}
</style>
