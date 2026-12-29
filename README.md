# YouTube transcripts, measured on cloud servers

Code that gets a YouTube transcript on your laptop often fails once it runs on AWS, Google Cloud, Azure, Vercel or a rented
server. This repository measures how often, tool by tool: the same eight public videos, asked from eight cloud machines,
each with an address of its own.

[See the runs](https://github.com/founden-bot/youtube-transcripts-measured/actions/workflows/measure.yml). To see what your
own server gets:

```sh
git clone https://github.com/founden-bot/youtube-transcripts-measured && cd youtube-transcripts-measured
pip install youtube-transcript-api "yt-dlp[default]" && python tests/python.py
npm install --no-save youtube-transcript youtube-transcript-plus youtube-caption-extractor youtubei.js && node tests/node.mjs
```

A transcript counts as arrived when it holds at least 80 characters. The eight videos all have English captions. They run from
19 seconds to 15 minutes, and from 23 views to more than a billion.

To read one video's captions without any code, paste its link at
[suprsonic.ai/youtube-transcript](https://suprsonic.ai/youtube-transcript?utm_source=transcripts-measured&utm_medium=github).
For a channel or a playlist,
[pick its videos](https://suprsonic.ai/youtube-channel-transcripts?utm_source=transcripts-measured&utm_medium=github) and
save the transcripts as one file.

For Python code already written for `youtube-transcript-api`, [youtube-transcript-api-suprsonic](https://pypi.org/project/youtube-transcript-api-suprsonic/) is a one-line import swap (`from youtube_transcript_api_suprsonic import YouTubeTranscriptApi`) with optional free-first fallback.

For Node.js / TypeScript code already written for `youtube-transcript` or `youtube-transcript-plus`, [youtube-transcript-suprsonic](https://www.npmjs.com/package/youtube-transcript-suprsonic) is a zero-dependency one-line import swap (`import { YoutubeTranscript } from "youtube-transcript-suprsonic"`) with optional free-first fallback.

Code written for `youtube-caption-extractor` has [youtube-caption-extractor-suprsonic](https://www.npmjs.com/package/youtube-caption-extractor-suprsonic), with the same `getSubtitles` and `getVideoDetails`.

For PHP and Laravel code written for `mrmysql/youtube-transcript`, [suprsonic/youtube-transcript](https://packagist.org/packages/suprsonic/youtube-transcript) has the same `TranscriptListFetcher`. On 29 December 2026 the same eight videos, asked from eight of GitHub's machines, gave 8 of 64 transcripts with the free library and 64 of 64 with this one ([the runs](https://github.com/founden-bot/youtube-transcript-php/actions/workflows/measure.yml)). It asks YouTube first, and that part is free.

For C# and .NET code written for `YoutubeExplode`, [Suprsonic.YoutubeDownloader](https://www.nuget.org/packages/Suprsonic.YoutubeDownloader) has the same `Videos.ClosedCaptions` calls. On 29 December 2026 the same videos from eight of GitHub's machines gave 5 and then 8 of 64 captions with YoutubeExplode, and 64 of 64 both times with this one ([the runs](https://github.com/founden-bot/youtube-downloader-dotnet/actions/workflows/measure.yml)). It asks YouTube first too.

Made by [Suprsonic](https://suprsonic.ai/?utm_source=transcripts-measured&utm_medium=github), whose paid API is measured beside
the free tools (`tests/hosted.mjs`). Not affiliated with YouTube or the makers of the tools. MIT license.
