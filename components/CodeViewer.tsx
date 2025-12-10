
import React from 'react';

interface CodeViewerProps {
  code: string;
  currentLine: number;
}

const CodeViewer: React.FC<CodeViewerProps> = ({ code, currentLine }) => {
  return (
    <div className="bg-gray-800 text-white p-4 rounded-lg shadow-lg font-mono text-sm max-h-56 overflow-y-auto">
        <h3 className="text-lg font-bold mb-2 text-yellow-300 sticky top-0 bg-gray-800 z-10">C++ Implementation</h3>
        <pre>
            {code.split('\n').map((line, index) => {
                const lineNumber = index + 1;
                return (
                    <div
                        key={index}
                        className={`transition-colors duration-300 px-2 rounded-sm ${lineNumber === currentLine ? 'bg-yellow-500 bg-opacity-40' : ''}`}
                    >
                        {line}
                    </div>
                );
            })}
        </pre>
    </div>
  );
};

export default CodeViewer;