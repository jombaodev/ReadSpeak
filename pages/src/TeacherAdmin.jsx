import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import TeacherAdmin from './sidebar'; // Import your component here
import Sidebar from './sidebar';

ReactDOM.render(
  <React.StrictMode>
    <Sidebar /> {/* Render TeacherAdmin directly */}
  </React.StrictMode>,
  document.getElementById('root')
);