import ReactDOM from 'react-dom/client';

import './styles/style.css';

import { routes, NotFound } from './routes';

const pathname = window.location.pathname.replace(/(.)\/$/, '$1');

const Component = routes[pathname] || NotFound;

// ビルド時に <head> へ書き出した title / meta 等は、React が改めて head に描画するので取り除く
document.querySelectorAll('[data-prerender]').forEach((el) => el.remove());

const root = document.getElementById('root');
root.replaceChildren();
ReactDOM.createRoot(root).render(<Component />);
