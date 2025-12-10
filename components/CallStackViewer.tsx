import React from 'react';
import { CallStackFrame } from '../types';

interface CallStackViewerProps {
  callStack: CallStackFrame[];
}

const CallStackViewer: React.FC<CallStackViewerProps> = ({ callStack = [] }) => {
  return (
    <div className="bg-gray-800 text-white p-4 rounded-lg shadow-lg font-mono text-sm max-h-48 overflow-y-auto">
      <h3 className="text-lg font-bold mb-2 text-cyan-300 sticky top-0 bg-gray-800 z-10">Call Stack</h3>
      <div className="space-y-1 flex flex-col-reverse min-h-[1em]">
        {callStack.length === 0 && <p className="text-gray-400 text-center">empty</p>}
        {callStack.map((frame) => (
          <div key={frame.id} className="bg-gray-700 p-2 rounded-md animate-fade-in whitespace-nowrap">
            <span className="text-yellow-300">{frame.functionName}</span>
            <span className="text-white">(</span>
            <span className="text-orange-300">node: {frame.nodeValue === -1 ? 'NULL' : frame.nodeValue}</span>
            <span className="text-white">)</span>
          </div>
        ))}
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default CallStackViewer;