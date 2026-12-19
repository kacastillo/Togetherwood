# Togetherwood — Hannah Dev access fix

Requires the previous Ancient Oak Grove update to be installed. Stop the development server, open Terminal in your existing Togetherwood project root, then run:

```sh
unzip -o ~/Downloads/togetherwood-hannah-dev-fix.zip -d .
node install-hannah-dev-fix.mjs
node tests/hannah-dev.test.cjs
npm run studio
```

Hard-refresh your browser. Open Dev and choose Hannah’s Forest or Ancient Oak Grove. The old Hannah · Shroomswamp button also works with the corrected drawing helper.

This patch corrects a missing drawing helper in Shroomswamp, gives the local demo direct access to the two new areas, preserves normal progression, and displays initialization errors instead of silently showing a blank scene. It does not replace your maps, character sprites, animations or saves. The installer makes a temporary backup of the edited source files, checks JS syntax and can be rerun.

The included tests exercise scene initialization, the first animation frame, local demo access and normal-game gating using simulated Canvas/DOM. Browser playtesting on your local copy is still recommended. If your local code differs from the previous update or a region is still blank, send the browser console error and your current world source.
