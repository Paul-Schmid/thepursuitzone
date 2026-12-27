WHAT oldImages.json IS FOR
==========================
Added December 27, 2026

The old WordPress site kept episode photos at addresses like:
  /wp-content/uploads/2021/05/TPZ-214e-Laura-Scott.jpg

This site keeps the same photos at:
  /images/episodes/TPZ-214e-Laura-Scott.jpg

The podcast feed on Libsyn still uses the old addresses in its show notes.
Without a photo at the old address, podcast apps would show a missing picture.


HOW IT WORKS
------------
oldImages.json lists 73 old addresses and the photo that belongs at each one.
Each time the site is built, a step in .eleventy.js (look for "eleventy.after")
copies those photos into _site/wp-content/uploads/.

The website's own pages do not use these copies.


GOOD TO KNOW
------------
- Do not edit or add photos in _site. It is rebuilt every time.
- If you rename or delete a photo in images/episodes that is on the list,
  the build will stop with an error. Update oldImages.json to match.
- The full-size photo for episode 209 (TPZ-209-Simon-Parker.jpg) was missing,
  so its old address uses the 1024-pixel version instead.


CAN IT BE REMOVED?
------------------
Not while the Libsyn feed is in use. Once a new podcast feed uses the
/images/episodes/ addresses and podcast apps have switched to it, you can.
Other websites or image searches that use the old addresses would then lose
the photos, so it is also fine to leave it in place.

To remove it: delete the "eleventy.after" step in .eleventy.js, then
oldImages.json and this file.
