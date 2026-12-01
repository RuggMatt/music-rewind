// Artist for a watch-history entry: the posting channel, minus YouTube's
// " - Topic" suffix on auto-generated artist channels.
export function artistOf(entry) {
  const sub = entry && entry.subtitles && entry.subtitles[0];
  if (!sub || !sub.name) return null;
  return sub.name.replace(/ - Topic$/, '');
}
