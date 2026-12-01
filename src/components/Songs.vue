<template>
    <div>
        <v-row class='text-center'>
            <v-col xs='12' cols='12'>
                <v-alert color="success" v-if="totalSongPlays">
                    <span class="headline">
                        <span class="text-uppercase">{{ totalSongs }}</span><br/>
                        <span class="text-lowercase">unique {{ totalSongPlays > 1 ? 'songs' : 'song' }} played</span>
                    </span><br/>
                </v-alert>
            </v-col>
            <v-col  xs='12' cols='12'>
                <v-alert color="blue" v-if="totalSongPlays">
                    <span class="headline">
                        <span class="text-uppercase">{{ totalSongPlays }}</span><br/>
                        <span class="text-lowercase">total {{ totalSongPlays > 1 ? 'songs' : 'song' }} played</span>
                    </span><br/>
                </v-alert>
            </v-col>
            <v-col xs='12' cols='12'>
                <v-alert cols='4' color="pink" v-if="totalSongPlays">
                    <span class="headline">
                        <span class="text-uppercase">{{ totalSongPlays * 3 }}</span><br/>
                        <span class="text-lowercase">est. minutes listened</span>
                    </span><br/>
                </v-alert>
            </v-col>
        </v-row>
        <template v-for="song in range">
            <song v-bind="song" :key="song.titleUrl" @artist="$emit('artist', $event)"/>
        </template>
        <v-pagination v-if="pages > 1" v-model="page" :length="pages"/>
    </div>
</template>
<script>
import Song from './Song';
export default {
    components: {
        Song
    }, 
    props: {
        songs: Array
    },
    data: () => ({
        page: 1
    }), 
    watch: {
        songs() {
            this.page = 1;
        }
    },
    computed: {
        range() {
            const start = (this.page - 1) * 10;
            return this.songs.slice(start, start + 10);
        },
        pages() {
            return Math.ceil(this.songs.length / 10);
        },
        totalSongs() {
            return this.songs.length;
        },
        totalSongPlays() {
            return this.songs.reduce((acc, song) => acc + song.count, 0);
        }
    }
}
</script>