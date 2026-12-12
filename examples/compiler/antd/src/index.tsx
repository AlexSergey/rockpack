import type React from 'react';

import { Button, Calendar, DatePicker } from 'antd';
import { createRoot } from 'react-dom/client';

const App: React.FC = () => (
  <div>
    <Button>Test</Button>
    <DatePicker />
    <Calendar />
  </div>
);

const container = document.getElementById('root') as HTMLElement;
const root = createRoot(container);
root.render(<App />);
