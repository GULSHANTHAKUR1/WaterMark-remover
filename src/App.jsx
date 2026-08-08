import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { EditorProvider, useEditor } from './context/EditorContext';
import Navbar from './components/Navbar';
import Dropzone from './components/Dropzone';
import CanvasEditor from './components/CanvasEditor';
import Toolbar from './components/Toolbar';
import PageFilmstrip from './components/PageFilmstrip';
import AuthModal from './components/AuthModal';
import UserDashboard from './components/UserDashboard';
import ExportModal from './components/ExportModal';

function EditorLayout() {
  const { pages, resetWorkspace } = useEditor();

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#f8fafc] text-slate-800">
      {/* Top Navbar */}
      <Navbar onOpenNewFile={resetWorkspace} />

      {/* Main View Area */}
      {pages.length === 0 ? (
        <main className="flex-1 overflow-y-auto">
          <Dropzone />
        </main>
      ) : (
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {/* Floating Left Toolbar */}
          <div className="absolute left-4 top-4 z-30">
            <Toolbar />
          </div>

          {/* Center Interactive Canvas Viewport (Auto-fitted Full Image) */}
          <div className="flex-1 flex flex-col h-full min-w-0 relative">
            <CanvasEditor />
            <PageFilmstrip />
          </div>
        </main>
      )}

      {/* Global Modals */}
      <AuthModal />
      <UserDashboard />
      <ExportModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <EditorProvider>
        <EditorLayout />
      </EditorProvider>
    </AuthProvider>
  );
}
