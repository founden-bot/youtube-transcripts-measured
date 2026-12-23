"""What two Python tools bring home of eight public videos' English captions: youtube-transcript-api and yt-dlp.

    pip install youtube-transcript-api "yt-dlp[default]"
    python tests/python.py
"""
import collections, json, os, pathlib, sys, tempfile

VIDEOS = json.loads((pathlib.Path(__file__).parent / "videos.json").read_text())
ENOUGH = 80  # characters: the shortest of the eight says about 200


def transcript_api(video):
    from youtube_transcript_api import YouTubeTranscriptApi

    return " ".join(line.text for line in YouTubeTranscriptApi().fetch(video))


def ytdlp(video):
    import yt_dlp

    class Quiet:
        debug = info = warning = error = staticmethod(lambda message: None)

    with tempfile.TemporaryDirectory() as folder:
        options = {"skip_download": True, "writesubtitles": True, "writeautomaticsub": True, "subtitleslangs": ["en", "en-orig"],
                   "subtitlesformat": "vtt", "outtmpl": folder + "/%(id)s", "logger": Quiet(), "noprogress": True,
                   "ignore_no_formats_error": False}
        with yt_dlp.YoutubeDL(options) as loader:
            loader.download(["https://www.youtube.com/watch?v=" + video])
        files = list(pathlib.Path(folder).glob("*.vtt"))
        return files[0].read_text() if files else ""


def measure(name, get):
    said = {}
    for video in VIDEOS:
        try:
            text = get(video)
            said[video] = "arrived" if len(text) >= ENOUGH else "nothing in it"
        except BaseException as error:
            words = " ".join(str(error).split())
            said[video] = type(error).__name__ + (": " + words[:110] if "yt_dlp" in type(error).__module__ else "")
    count = collections.Counter(said.values())["arrived"]
    print(f"{name} | {count} of {len(VIDEOS)}", json.dumps(said), flush=True)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as page:
            page.write(f"- {name}: {count} of {len(VIDEOS)}\n")


if __name__ == "__main__":
    from importlib.metadata import version

    measure("youtube-transcript-api " + version("youtube-transcript-api"), transcript_api)
    measure("yt-dlp " + version("yt-dlp"), ytdlp)
