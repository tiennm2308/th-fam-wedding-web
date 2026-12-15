import {createRoot} from 'react-dom/client';
import Wedding from '../app/page';
import {captureGoogleRedirect} from '../lib/client-api';
import '../app/globals.css';

captureGoogleRedirect();
createRoot(document.getElementById('root')!).render(<Wedding/>);
