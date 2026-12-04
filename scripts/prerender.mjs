// vite build 後に各ページを静的 HTML と Markdown として書き出す。
//   /          -> dist/index.html
//   /activity  -> dist/activity.html （Workers Static Assets が /activity で配信）
//   404        -> dist/404.html      （not_found_handling: "404-page" で 404 として配信）
//   各ページの Markdown 版 -> dist/index.md, dist/activity.md, ...（エージェント向け）
import { readFile, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { build } from 'vite';
import { NodeHtmlMarkdown } from 'node-html-markdown';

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

const HOISTABLE_ALL = new RegExp(HOISTABLE.source.slice(1), 'g');

function toDocument(appHtml, markdownPath) {
	let head = '';
	let body = appHtml;
	let m;
	while ((m = body.match(HOISTABLE))) {
		head += m[0].replace(/^<(\w+)/, '<$1 data-prerender');
		body = body.slice(m[0].length);
	}
	if (markdownPath) {
		head += `<link rel="alternate" type="text/markdown" href="${markdownPath}" />`;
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

// Markdown 版にはヘッダーやボタンを含めない
const markdown = new NodeHtmlMarkdown({
	ignore: ['header', 'svg', 'button', 'script', 'style'],
});

function toMarkdown(appHtml, title) {
	const html = appHtml
		// 画像は AI に渡さない方針のため URL を出さず、alt テキストだけ残す
		.replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/g, ' $1 ')
		.replace(/<img\b[^>]*>/g, '');
	const body = markdown
		.translate(html)
		.replace(/\[[^\]]*\]\(#\)/g, '') // 「TOPへ戻る」などページ内リンク
		.replace(/\)\[/g, ')\n\n[') // 並んだリンクカードを 1 行ずつに
		.replace(/\n{3,}/g, '\n\n')
		.trim();
	return `# ${title}\n\n${body}\n`;
}

for (const [route, file] of pages) {
	const markdownPath = route && (route === '/' ? '/index.md' : `${route}.md`);
	await writeFile(
		path.join(dist, file),
		toDocument(render(route), markdownPath),
	);
	console.log(`prerendered ${route ?? '404'} -> dist/${file}`);

	if (markdownPath) {
		const appHtml = render(route);
		const title = appHtml.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '';
		await writeFile(
			path.join(dist, markdownPath.slice(1)),
			toMarkdown(appHtml.replace(HOISTABLE_ALL, ''), title),
		);
		console.log(`prerendered ${route} -> dist${markdownPath}`);
	}
}

await rm(ssrOut, { recursive: true, force: true });
