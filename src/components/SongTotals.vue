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
    </div>
</template>
<script>
export default {
    props: {
        songs: Array
    },
    computed: {
        totalSongs() {
            return this.songs.length;
        },
        totalSongPlays() {
            return this.songs.reduce((acc, song) => acc + song.count, 0);
        }
    }
}
</script>
