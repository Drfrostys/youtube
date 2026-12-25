import './styles.css';
import { ExplainerStudioApp } from './app';

const root = document.getElementById('app');
if (root) {
  new ExplainerStudioApp(root);
}
