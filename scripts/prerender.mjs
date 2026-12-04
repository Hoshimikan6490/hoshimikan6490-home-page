// vite build 後に各ページを静的 HTML として書き出す。
//   /          -> dist/index.html
//   /activity  -> dist/activity.html （Workers Static Assets が /activity で配信）
//   404        -> dist/404.html      （not_found_handling: "404-page" で 404 として配信）
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { build } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrOut = path.join(root, '.wrangler', 'ssr');

await build({
	root,
	logLevel: 'warn',
	publicDir: false,
	build: { ssr: 'src/entry-server.jsx', outDir: ssrOut, emptyOutDir: true },
});

const { render, paths } = await import(
	pathToFileURL(path.join(ssrOut, 'entry-server.mjs')).href
);
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

// React 19 は <title> / <meta> / <link> を出力の先頭にまとめるので、それを <head> へ移す
const HOISTABLE = /^(?:<title\b[^>]*>[\s\S]*?<\/title>|<(?:meta|link)\b[^>]*\/?>)/;

function toDocument(appHtml) {
	let head = '';
	let body = appHtml;
	let m;
	while ((m = body.match(HOISTABLE))) {
		head += m[0].replace(/^<(\w+)/, '<$1 data-prerender');
		body = body.slice(m[0].length);
	}
	return template
		.replace(/<title>[\s\S]*?<\/title>/, '')
		.replace('</head>', `${head}</head>`)
		.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

const pages = [
	...paths.map((p) => [p, p === '/' ? 'index.html' : `${p.slice(1)}.html`]),
	[null, '404.html'],
];

for (const [route, file] of pages) {
	await writeFile(path.join(dist, file), toDocument(render(route)));
	console.log(`prerendered ${route ?? '404'} -> dist/${file}`);
}

await rm(ssrOut, { recursive: true, force: true });
