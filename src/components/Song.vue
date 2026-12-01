<template>
    <v-card>
        <v-card-title>
            {{name}}
        </v-card-title>
        <v-card-subtitle v-if="artist">
            <a class="artist-link" @click="$emit('artist', artist)">{{artist}}</a>
        </v-card-subtitle>
        <v-card-text>
            Total Plays: {{count}}
        </v-card-text>
        <v-card-actions>
            <v-btn text @click="go">
                Listen 
            </v-btn>
        </v-card-actions>
    </v-card>
</template>
<script>
export default {
    props: {
        name: String, 
        artist: String, 
        titleUrl: String,
        count: Number
    },
    methods: {
        go() {
            window.open(this.titleUrl);
        }
    }
}
</script>
<style scoped>
.artist-link {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 2px;
}
</style>   