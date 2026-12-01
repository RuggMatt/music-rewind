<template>
  <v-container>
    <v-row class="text-center" v-if="!songs.length">
      <v-col cols='12' xs='12' lg='6' class="mb-4">
        <h1 class="display-2 font-weight-bold mb-3">
          Music Rewind
        </h1>
        <p class="subheading font-weight-regular">
          Ever wanted to see what your most listened to song was over the past year, 
          but the music service you used didn't provide any fancy interface? This
          service is for you. 
        </p>
      </v-col>
      <v-col cols='12' xs='12' lg='6' class="mb-4">
        <h2 class="display-2 font-weight-bold mb-3">
          Getting Started
        </h2>
        <p class="subheading font-weight-regular">
          To begin, you'll first need to get your Google Takeout data, to get a formatted listened
          of your music history. Once you have obtained that, upload it below.
        </p>
      </v-col>
      <v-col
        class="mb-5"
        cols="12"
      >
        <h2 class="headline font-weight-bold mb-3">
          What's next?
        </h2>
        <v-row justify="center" >
          <v-list  max-width="480px">
            <v-list-item right>
              <div>
              Go to <b><a class="text--primary" href="https://takeout.google.com">takeout.google.com</a></b>
              </div>
            </v-list-item>
            <v-list-item right>
              <div>
              Select <b>YouTube</b>
              </div>
            </v-list-item>
            <v-list-item right>
              <div>
              Select <b>History</b> in the items to export
              </div>
            </v-list-item>
            <v-list-item right>
              <div>
              Select <b>JSON</b> as the format to export
              </div>
            </v-list-item>
            <v-list-item right>
              <div>
              <b>Wait</b> about 10 minutes for the export to complete.
              </div>
            </v-list-item>
            <v-list-item right>
              <div>
              Download and <b>extract</b> the zip file
              </div>
            </v-list-item>
            <v-list-item right>
              <div>
              Go to <b>Takeout > Youtube and YouTube Music > history</b> and import <b>watch-history.json</b>
              </div>
            </v-list-item>
          </v-list>
        </v-row>
        <v-row justify="center">
          <v-col cols="12">
            <v-btn
              color="primary"
              dark
              large
              href="https://takeout.google.com"
              target="_blank"
            >
              Go to Takeout
            </v-btn>
          </v-col>
          <v-col cols="12">
            <v-btn
              color="primary"
              dark
              large
              href="https://www.youtube.com/music"
              target="_blank"
            >
              Go to YouTube Music
            </v-btn>
          </v-col>
          <v-col cols="12">
            <v-alert v-if="loading" color="primary">
              Loading may take a while
            </v-alert>
          </v-col>
          <v-alert v-if="error" color="error">
            {{error}}
          </v-alert>
          <v-btn block depressed color="success" class="mt-5" @click="$refs.file.click()">
            import your history
          </v-btn>
          <v-alert prominent class="warning mt-5">
            No files are uploaded to any server. Everything is processed locally for your privacy.  
          </v-alert>
          <input type="file" ref="file" @change="parseFile" style="display: none"/>
        </v-row>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" v-if="songs.length">
        <v-select
          v-model="currentYear"
          :items="years"
          label="For Year"
        ></v-select>
        <div v-if="artist" class="d-flex align-center mb-4">
          <span class="mr-2 text--secondary">Showing</span>
          <v-chip close color="primary" @click:close="artist = null">{{ artist }}</v-chip>
        </div>
        <insights :plays="filteredPlays" :year="currentYear" :artist="artist" @artist="selectArtist" />
        <song-totals :songs="currentYearSongs"/>
        <v-tabs v-model="tab" class="mb-4" background-color="transparent">
          <v-tab>Songs</v-tab>
          <v-tab :disabled="!!artist">Artists</v-tab>
        </v-tabs>
        <songs v-if="tab === 0 || artist" :songs="currentYearSongs" @artist="selectArtist"/>
        <artists v-else :songs="currentYearSongs" @artist="selectArtist"/>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import _ from 'lodash';
import Songs from './Songs';
import Insights from './Insights';
import Artists from './Artists';
import SongTotals from './SongTotals';
import { artistOf } from '../utils/artist';
  export default {
    name: 'HelloWorld',
    components: {
        Songs,
        Insights,
        Artists,
        SongTotals
    }, 
    data: () => ({
        songs: [], 
        loading: false,
        error: null, 
        currentYear: null, 
        artist: null, 
        tab: 0, 
        years: []
    }),
    computed: {
      currentYearSongs() {
        // Count plays within the selected year (and artist, if one is picked).
        const year = Number(this.currentYear);
        const byUrl = {};
        for (const e of this.filteredPlays) {
          if (new Date(e.time).getFullYear() !== year) continue;
          const song = byUrl[e.titleUrl];
          if (song) {
            song.count++;
          } else {
            byUrl[e.titleUrl] = {
              ...e,
              count: 1,
              year,
              artist: artistOf(e),
              name: e.title.replace(/^Watched /, ''),
            };
          }
        }
        return Object.values(byUrl).sort((a, b) => b.count - a.count);
      },
      filteredPlays() {
        if (!this.artist) return this.songs;
        return this.songs.filter(e => artistOf(e) === this.artist);
      }
    }, 
    methods: {
        selectArtist(name) {
            this.artist = name;
            this.tab = 0;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        parseFile(e) {
          this.error = null;
          const f = new FileReader();
          this.loading = true;
          f.readAsText(e.target.files[0]);
          f.onload = ev => {
            try {
              let history = JSON.parse(ev.target.result);
              history = history.filter(e => {
                return e.header === "YouTube Music";
              });
              this.songs = history;
              this.artist = null;
              this.years = _.uniq(history.map(e => (new Date(e.time).getFullYear().toString())));
              this.currentYear = this.years[0];
            } catch (e) {
              this.error = "Could not parse file";
            } finally {
              this.loading = false;
            }
          }
        }
    }
  }
</script>
