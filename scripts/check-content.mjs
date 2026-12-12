import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const data = new URL('assets/data/', root);
const entries = await readdir(data, { recursive: true });
const json = new Map();
for (const file of entries.filter(name => name.endsWith('.json'))) {
    json.set(file, JSON.parse(await readFile(new URL(file, data), 'utf8')));
}

async function localAsset(path, context) {
    if (!path) return;
    const origin = 'https://portfolio.invalid';
    const resolved = new URL(path, origin);
    if (resolved.origin !== origin) return;
    try {
        await access(new URL(resolved.pathname.slice(1), root));
    } catch {
        throw new Error(`${context}: missing asset ${path}`);
    }
}

const { projects } = json.get('projects.json');
assert.equal(new Set(projects.map(p => p.id)).size, projects.length, 'Duplicate project ID');
const featured = projects.filter(p => p.featured).sort((a, b) => a.featuredOrder - b.featuredOrder);
assert.deepEqual(featured.map(p => p.featuredOrder), [1, 2, 3, 4, 5]);
assert.deepEqual(featured.map(p => p.id), [
    'geojac', '5', 'meowdeling-barranco', 'minecraft-world-generation', 'hybrid-autonomous-racing',
]);
for (const p of projects) {
    const detail = json.get(`content/${p.jsonFile}`);
    assert.ok(detail, `${p.id}: missing ${p.jsonFile}`);
    const content = detail.fullContent ?? detail;
    await localAsset(p.coverImage, p.id);
    await localAsset(content.coverImage, p.id);
    for (const block of content.content ?? []) {
        if (block.type === 'image') await localAsset(block.url, p.id);
    }
    if (p.featured) {
        assert.ok(p.coverImage && p.coverAlt && p.primaryLabel && p.role && p.highlights?.length, p.id);
        assert.equal(new URL(p.primaryUrl).protocol, 'https:', p.id);
        assert.ok(content.content?.length, `${p.id}: missing technical detail blocks`);
    }
}
const { personal } = json.get('profile.json');
await localAsset(personal.fotoPerfil, 'Portrait');
await localAsset(personal.cvUrl, 'CV');
const pdf = await readFile(new URL(personal.cvUrl, root));
assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
console.log(`Validated ${json.size} JSON files, ${projects.length} project entries, local assets and CV.`);
