THE PODCAST FEED
================
Added December 27, 2026

podcast.xml is the feed that Apple Podcasts, Spotify and other apps read.
It is published at https://www.thepursuitzone.com/podcast.xml

It was made from the Libsyn feed. The titles, dates, descriptions and episode
IDs are the same. The audio now comes from Cloudflare R2:
  https://audio.thepursuitzone.com/

(The site's other feed, feed.xml, is for blog posts and has no audio.)


DO NOT CHANGE
-------------
- The <guid> lines. They are the episode IDs. If they change, podcast apps may
  show old episodes as new. Some look like old web addresses. That is fine.
- The names of the MP3 files on R2.


TO ADD A NEW EPISODE
--------------------
1. Upload the MP3 to the tpz-audio bucket on Cloudflare R2.
2. In podcast.xml, copy the newest <item>...</item> block, paste it above
   that one, and change everything in it, including a new, unique <guid>
   and the MP3 size in bytes (length="...").
3. Add the episode number and file name to _data/episodeAudio.json.
4. Add the episode's page in the posts folder.


GOOD TO KNOW
------------
- Episodes 005 and 032 use the 2018 re-released recordings, as on Libsyn.
- If an episode page has no audio file listed in _data/episodeAudio.json,
  the site build stops with an error that names the episode.
