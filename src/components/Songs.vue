<template>
    <div>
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
        }
    }
}
</script>