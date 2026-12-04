// ビルド時のプリレンダリング専用エントリ（scripts/prerender.mjs から使用）
import { renderToString } from 'react-dom/server';

import { routes, NotFound } from './routes';

export const paths = Object.keys(routes);

export function render(pathname) {
	const Component = pathname === null ? NotFound : routes[pathname];
	return renderToString(<Component />);
}
