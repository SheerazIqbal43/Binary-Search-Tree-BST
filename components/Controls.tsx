import React, { useState } from 'react';
import { Operation } from '../types';

interface ControlsProps {
  onOperation: (operation: Operation, value?: number) => void;
  onReset: () => void;
  isAnimating: boolean;
}

const Controls: React.FC<ControlsProps> = ({ onOperation, onReset, isAnimating }) => {
  const [inputValue, setInputValue] = useState('');
  const [generationNodeCount, setGenerationNodeCount] = useState('10');

  const handleOp = (op: Operation) => {
    const value = parseInt(inputValue, 10);
    if ((op === 'insert' || op === 'search' || op === 'delete') && isNaN(value)) {
      alert('Please enter a valid number.');
      return;
    }
    onOperation(op, value);
    setInputValue('');
  };

  const handleGenOp = (op: Operation) => {
    const value = parseInt(generationNodeCount, 10);
    if (isNaN(value) || value <= 0 || value > 50) {
      alert('Please enter a number of nodes between 1 and 50.');
      return;
    }
    onOperation(op, value);
  };

  return (
    <div className="bg-white p-3 rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-2 text-orange-600">Controls</h2>
      <div className="space-y-2">
        <input
          type="number"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter a number"
          className="w-full px-2 py-1 text-sm border border-yellow-400 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
          disabled={isAnimating}
        />
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => handleOp('insert')} disabled={isAnimating} className="btn-primary">Insert</button>
          <button onClick={() => handleOp('search')} disabled={isAnimating} className="btn-primary">Search</button>
          <button onClick={() => handleOp('delete')} disabled={isAnimating} className="btn-primary">Delete</button>
          <button onClick={onReset} disabled={isAnimating} className="btn-secondary">Reset Tree</button>
        </div>
        
        <div className="pt-2 border-t mt-2">
           <h3 className="text-lg font-semibold mb-1 text-orange-500">Generate Tree</h3>
           <input
              type="number"
              value={generationNodeCount}
              onChange={(e) => setGenerationNodeCount(e.target.value)}
              placeholder="Nodes (1-50)"
              className="w-full px-2 py-1 text-sm border border-yellow-400 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 mb-1"
              disabled={isAnimating}
            />
           <div className="grid grid-cols-2 gap-2">
            <button onClick={() => handleGenOp('generateBalanced')} disabled={isAnimating} className="btn-secondary">Balanced</button>
            <button onClick={() => handleGenOp('generateRandom')} disabled={isAnimating} className="btn-secondary">Random</button>
           </div>
        </div>

        <div className="pt-2 border-t mt-2">
          <h3 className="text-lg font-semibold mb-1 text-orange-500">Analysis</h3>
          <div className="grid grid-cols-1 gap-2">
            <button onClick={() => handleOp('height')} disabled={isAnimating} className="btn-secondary">Height</button>
            <button onClick={() => handleOp('isFull')} disabled={isAnimating} className="btn-secondary">Is Full Tree?</button>
            <button onClick={() => handleOp('isComplete')} disabled={isAnimating} className="btn-secondary">Is Complete Tree?</button>
          </div>
        </div>

        <div className="pt-2 border-t mt-2">
           <h3 className="text-lg font-semibold mb-1 text-orange-500">Traversals</h3>
           <div className="grid grid-cols-1 gap-2">
            <button onClick={() => handleOp('inorder')} disabled={isAnimating} className="btn-secondary">In-order</button>
            <button onClick={() => handleOp('preorder')} disabled={isAnimating} className="btn-secondary">Pre-order</button>
            <button onClick={() => handleOp('postorder')} disabled={isAnimating} className="btn-secondary">Post-order</button>
            <button onClick={() => handleOp('dfs')} disabled={isAnimating} className="btn-secondary">DFS Traversal</button>
           </div>
        </div>
      </div>
      <style>{`
        .btn-primary, .btn-secondary {
          padding: 0.25rem 0.75rem; /* py-1 px-3 */
          font-size: 0.875rem; /* text-sm */
        }
        .btn-primary {
          background-color: #f97316; /* orange-500 */
          color: white;
          border-radius: 0.375rem;
          font-weight: 600;
          transition: background-color 0.2s;
        }
        .btn-primary:hover:not(:disabled) {
          background-color: #ea580c; /* orange-600 */
        }
        .btn-primary:disabled {
          background-color: #fdba74; /* orange-300 */
          cursor: not-allowed;
        }
        .btn-secondary {
            background-color: #fbbf24; /* yellow-400 */
            color: #4b5563; /* gray-600 */
            border-radius: 0.375rem;
            font-weight: 600;
            transition: background-color 0.2s;
        }
        .btn-secondary:hover:not(:disabled) {
          background-color: #f59e0b; /* yellow-500 */
        }
        .btn-secondary:disabled {
            background-color: #fde68a; /* yellow-200 */
            cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default Controls;