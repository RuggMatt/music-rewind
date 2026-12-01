<template>
  <v-app>
    <v-navigation-drawer app v-model="drawer" dark>
      <v-list>
        <v-list-item link to="/">Home</v-list-item>
        <v-list-item link to="/about">About</v-list-item>
      </v-list>
    </v-navigation-drawer>
    <v-app-bar
      app
      color="primary"
      dark
    >
      <v-app-bar-nav-icon
        @click="drawer = !drawer"
      />
      <v-toolbar-title>
        Music Rewind 
      </v-toolbar-title>

      <!-- <v-spacer></v-spacer> -->
    </v-app-bar>

    <v-main>
      <router-view></router-view>
    </v-main>
    <v-footer class='text-center'>
      <v-btn
        href="https://mattschlosser.me/"
        target="_blank"
        text
        block
      >
        <span class="mr-2">A Matt Schlosser Project</span>
        <v-icon>mdi-open-in-new</v-icon>
      </v-btn>
    </v-footer>
  </v-app>
</template>

<script>

export default {
  name: 'App',

  data: () => ({
    //
    drawer: false,
    colorScheme: null,
  }),
  created() {
    // Follow the system light/dark setting, and keep following it if it changes.
    if (!window.matchMedia) return;
    this.colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
    this.applyColorScheme();
    if (this.colorScheme.addEventListener) {
      this.colorScheme.addEventListener('change', this.applyColorScheme);
    } else if (this.colorScheme.addListener) {
      this.colorScheme.addListener(this.applyColorScheme);
    }
  },
  beforeDestroy() {
    if (!this.colorScheme) return;
    if (this.colorScheme.removeEventListener) {
      this.colorScheme.removeEventListener('change', this.applyColorScheme);
    } else if (this.colorScheme.removeListener) {
      this.colorScheme.removeListener(this.applyColorScheme);
    }
  },
  methods: {
    applyColorScheme() {
      this.$vuetify.theme.dark = this.colorScheme.matches;
    },
  },
};
</script>

<style>
/* Chart tokens. Light and dark steps are chosen separately, not flipped. */
.theme--light .viz {
  --series-1: #257de0;
  --grid: #e6e6e6;
  --text-primary: #191919;
  --text-secondary: #666666;
  --text-muted: #8a8a8a;
  --tip-bg: #191919;
  --tip-text: #ffffff;
  --row-hover: rgba(0, 0, 0, 0.04);
  --seq-1: #519ced;
  --seq-2: #2370cd;
  --seq-3: #1757ac;
  --seq-4: #0e3d7e;
}
.theme--dark .viz {
  --series-1: #338ced;
  --grid: #333333;
  --text-primary: #efefef;
  --text-secondary: #9c9c9c;
  --text-muted: #7a7a7a;
  --tip-bg: #efefef;
  --tip-text: #191919;
  --row-hover: rgba(255, 255, 255, 0.06);
  --seq-1: #0f4a96;
  --seq-2: #1757ac;
  --seq-3: #2370cd;
  --seq-4: #338ced;
}
</style>
