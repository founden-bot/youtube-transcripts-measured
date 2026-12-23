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

Made by [Suprsonic](https://suprsonic.ai/?utm_source=transcripts-measured&utm_medium=github), whose paid API is measured beside
the free tools (`tests/hosted.mjs`). Not affiliated with YouTube or the makers of the tools. MIT license.
