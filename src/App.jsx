import React from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import FileUpload from './components/FileUpload';

function App() {
  return (
    <div className="App">
      <FileUpload />
      <ToastContainer />
    </div>
  );
}

export default App;
