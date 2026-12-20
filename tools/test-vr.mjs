import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const root = 'dist/projects/vr-for-skill-learning-archive';
const live = 'dist/projects/vr-for-skill-learning';
const source = JSON.parse(fs.readFileSync('tools/vr-source/content.json', 'utf8'));
const webDocuments = JSON.parse(fs.readFileSync('tools/vr-source/web-documents.json', 'utf8'));
const html = fs.readFileSync(`${root}/index.html`, 'utf8');
const data = fs.readFileSync(`${root}/interaction-data.mjs`, 'utf8');
const liveHtml = fs.readFileSync(`${live}/index.html`, 'utf8').replaceAll('\r\n', '\n');
execFileSync(process.execPath, ['tools/render-vr.mjs']);
assert.equal(fs.readFileSync(`${root}/index.html`, 'utf8'), html, 'Published HTML must match the maintained source');
assert.equal(fs.readFileSync(`${root}/interaction-data.mjs`, 'utf8'), data, 'Interaction descriptions must match the maintained source');
assert.equal(fs.readFileSync(`${live}/index.html`, 'utf8'), liveHtml, 'Shelf details must match the maintained source');
const assets = JSON.parse(fs.readFileSync('tools/vr-source/sources.json', 'utf8'));
assert.deepEqual(assets.documents.map(({ file, pages }) => [file, pages]), source.assignments.map(({ pdf, pages }) => [pdf, pages]), 'Every linked PDF has matching archive metadata');
assert.deepEqual(assets.shelfDocuments.map(({ file, pages }) => [file, pages]), source.shelfOnly.map(({ pdf, pages }) => [pdf, pages]), 'Every new shelf PDF has matching metadata');
for (const asset of assets.documents) {
  const bytes = fs.readFileSync(path.join(root, 'files', asset.file));
  assert(bytes.subarray(0, 5).equals(Buffer.from('%PDF-')), 'Document links must resolve to real PDFs');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256, 'Original PDF must be preserved byte-for-byte');
}
assert.equal((html.match(/<iframe /g) || []).length, source.assignments.length);
assert(html.includes(`href="#${source.concept.id}"`), 'The directory links to the concept chapter');
const concept = html.split(`id="${source.concept.id}"`)[1].split('</section>')[0];
assert(concept.includes(`href="${source.concept.presentation}"`), 'The concept chapter links to the source presentation');
for (const a of source.assignments) {
  assert(html.includes(`id="${a.id}"`));
  assert(html.includes(`youtube-nocookie.com/embed/${a.video}?start=${a.start}`));
  assert(html.includes(`href="files/${a.pdf}"`));
}
for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (/^https?:/.test(ref)) continue;
  if (ref.startsWith('#')) {
    assert(html.includes(`id="${ref.slice(1)}"`), `Missing anchor ${ref}`);
  } else {
    assert(fs.existsSync(path.resolve(root, ref.split('?')[0])), `Missing local file ${ref}`);
  }
}
assert(!html.includes('collaboration-study'), 'The forest cover replaces the A3 role diagram');
for (const a of source.assignments) {
  const section = html.split(`id="${a.id}"`)[1].split('</section>')[0];
  const cover = section.indexOf('class="scene-cover"');
  assert(cover >= 0 && cover < section.indexOf('class="description"'), 'The themed cover leads the assignment');
  assert(section.includes('class="scene-art" aria-hidden="true"'), 'Decorative artwork is hidden from assistive technology');
  if (a.steps || a.journey) {
    const study = section.indexOf('class="study ');
    assert(study > cover && study < section.indexOf('class="description"'), 'The interactive study precedes explanatory copy');
  }
}
const projects = fs.readFileSync('dist/projects/index.html', 'utf8');
const projectOrder = [...projects.matchAll(/class="directory-link" href="([^"]+)"/g)].map(([, href]) => href);
assert.deepEqual(projectOrder.slice(2, 5), ['figures-of-speech/', 'vr-for-skill-learning/', 'ai-game-design/']);
const chapterIcons = [...html.matchAll(/class="chapter-icon" aria-hidden="true">([^<]+)</g)].map(([, icon]) => icon);
assert.deepEqual(chapterIcons, [...source.assignments, source.concept].map(({ icon }) => icon));
const card = projects.match(/<a class="directory-link" href="vr-for-skill-learning\/"[\s\S]*?<\/a>/)?.[0] ?? '';
assert(card.includes('aria-labelledby="vr-card-title"') && card.includes(`<h2 id="vr-card-title">${source.title}</h2>`));
for (const variant of ['', '-compact', '-wide']) {
  const screenshot = `assets/vr-shelf-screenshot${variant}.webp`;
  assert(card.includes(screenshot) && fs.existsSync(path.join('dist/projects', screenshot)));
}
assert(!liveHtml.includes('Original project archive'), 'The archive link stays out of the shelf poster');
const shelfAssignments = [...source.assignments, ...source.shelfOnly];
for (const record of [...shelfAssignments, source.tagFinal]) {
  assert(liveHtml.includes(`data-project="${record.id}" aria-controls="${record.id}"`));
  const detail = liveHtml.split(`class="project-detail" id="${record.id}"`)[1]?.split('</article>')[0] ?? '';
  assert(detail.includes(`id="${record.id}-summary">${record.summary}</p>`));
  if (record === source.tagFinal) {
    const title = detail.match(/<h2[^>]*>(.*?)<\/h2>/)?.[1].replace(/<[^>]+>/g, '');
    assert.equal(title, `${record.title} + ${record.subtitle}`);
    assert.equal(record.presentation, 'https://slides.vegshark.com/tag-final/');
    assert.equal(record.video, '5jVf7gn8JEk', 'The demo comes from the final TAG! deck');
    for (const url of [record.presentation, `https://www.youtube-nocookie.com/embed/${record.video}`]) {
      assert(detail.includes(`src="${url}"`));
    }
    assert(detail.includes(`href="${record.presentation}"`) && detail.includes(`href="https://youtu.be/${record.video}"`));
    assert(!detail.includes(source.concept.presentation), 'Keep the earlier deck in the archive only');
    continue;
  }
  assert(detail.includes(`${record.title}</h2>`));
  const document = detail.match(/class="project-document-text">([\s\S]*?)\n {12}<\/div>/)?.[1] ?? '';
  assert(!document.includes('Demo Video:'), 'The demonstration link belongs in the media column');
  if (record.steps || record.journey) {
    const media = detail.split('class="project-resources"')[1]?.split('</aside>')[0] ?? '';
    assert.match(media, /class="project-player"[\s\S]*class="project-study"/);
    assert.equal((detail.match(/class="project-study"/g) ?? []).length, 1, 'Show the study once, below the video');
  }
  for (const { heading, blocks } of webDocuments[record.id]) {
    if (heading) assert(document.includes(`<h3>${heading}</h3>`), `Missing document section: ${record.id} / ${heading}`);
    for (const block of blocks) {
      for (const { src, caption, width, height, alt } of block.figures ?? []) {
        assert(document.includes(`src="${src}" width="${width}" height="${height}" alt="${alt}"`));
        assert(document.includes(`<figcaption>${caption}</figcaption>`));
        assert(fs.existsSync(path.join(live, src)), `Missing document image ${src}`);
      }
    }
  }
}
for (const record of shelfAssignments) {
  assert(liveHtml.includes(`data-video="${record.video}" data-start="${record.start}"`));
  assert(liveHtml.includes(`href="files/${record.pdf}"`));
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(live, 'files', record.pdf))).digest('hex'),
    [...assets.documents, ...assets.shelfDocuments].find(document => document.file === record.pdf).sha256);
}
for (const assignment of source.assignments) {
  const studyItems = assignment.steps ?? assignment.journey ?? [];
  for (const item of studyItems) {
    assert(html.includes(`<p>${item.description}</p>`), 'Every explanation must remain in readable HTML without JavaScript');
  }
}
console.log('Passed: source/render parity, original PDF checksums, video mappings/timestamps, local assets, section anchors, no-JS notes and Projects entrance.');
