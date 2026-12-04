import Home from './pages/Home';
import Activity from './pages/Activity';
import Research from './pages/Research';
import NotFound from './pages/404';

// パス → ページコンポーネント
export const routes = {
	'/': Home,
	'/activity': Activity,
	'/research': Research,
};

export { NotFound };
