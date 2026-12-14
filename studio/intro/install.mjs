// Adds the opening storybook check to the village page. Safe to run more than once.
import { readFileSync, writeFileSync } from 'node:fs';
const page = new URL('../world/index.html', import.meta.url);
// Remove the check added by the first version of this installer.
const html = readFileSync(page, 'utf8').replace(/\r?\n<script>\r?\n\s*\/\/ New players see the opening storybook[\s\S]*?<\/script>/, '');
const story = /<script src="story\.js[^"]*"><\/script>/;
if (!story.test(html)) {
    console.error('Could not find story.js in studio/world/index.html. Nothing was changed.');
    process.exit(1);
}
const tag = '<script src="../intro/check.js"></script>';
writeFileSync(page, html.includes(tag) ? html : html.replace(story, match => match + '\n' + tag));
console.log('Opening storybook installed.');
