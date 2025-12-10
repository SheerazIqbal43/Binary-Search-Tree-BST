
import React, { useState, useCallback, useEffect } from 'react';
import { Operation, AnimationStep, TreeNode } from './types';
import Controls from './components/Controls';
import TreeView from './components/TreeView';
import CodeViewer from './components/CodeViewer';
import CallStackViewer from './components/CallStackViewer';
import { getInsertAnimation, getSearchAnimation, getDeleteAnimation, getIsFullAnimation, getIsCompleteAnimation, getInorderAnimation, getPreorderAnimation, getPostorderAnimation, generateBalancedTree, generateRandomTree, getHeightAnimation, getDFSAnimation } from './services/bstService';
import { CODE_SNIPPETS } from './constants';

const App: React.FC = () => {
    const [tree, setTree] = useState<TreeNode | null>(null);
    const [animationSteps, setAnimationSteps] = useState<AnimationStep[]>([]);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [operation, setOperation] = useState<Operation>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    const [lastOperation, setLastOperation] = useState<{ op: Operation; value?: number } | null>(null);
    const [searchResult, setSearchResult] = useState<{ value: number; found: boolean } | null>(null);

    const clearAnimation = useCallback(() => {
        setIsAnimating(false);
        setAnimationSteps([]);
        setCurrentStepIndex(0);
        setOperation(null);
        setLastOperation(null);
    }, []);

    const runAnimation = (steps: AnimationStep[], finalTree: TreeNode | null, op: Operation) => {
        if (steps.length > 0) {
            setAnimationSteps(steps);
            setCurrentStepIndex(0);
            setOperation(op);
            setIsAnimating(true);
            setTree(steps[0].tree);
        } else {
            setTree(finalTree);
            clearAnimation();
        }
    };
    
    const handleNext = useCallback(() => {
        if (currentStepIndex < animationSteps.length - 1) {
            const nextStep = currentStepIndex + 1;
            setCurrentStepIndex(nextStep);
            setTree(animationSteps[nextStep].tree);
        } else {
            if (animationSteps.length > 0) {
              const finalStep = animationSteps[animationSteps.length - 1];
              setTree(finalStep.tree);
              if (lastOperation?.op === 'search' && lastOperation.value !== undefined && finalStep.searchResult) {
                setSearchResult({ value: lastOperation.value, found: finalStep.searchResult === 'found' });
              }
            }
            clearAnimation();
        }
    }, [currentStepIndex, animationSteps, lastOperation, clearAnimation]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (isAnimating && event.key === 'Enter') {
                event.preventDefault();
                handleNext();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isAnimating, handleNext]);

    const handleOperation = useCallback((op: Operation, value?: number) => {
        clearAnimation();
        setSearchResult(null);
        setLastOperation({ op, value });

        if (op === 'generateBalanced') {
            if (value !== undefined && !isNaN(value)) {
                const newTree = generateBalancedTree(value);
                setTree(newTree);
            }
            return;
        }
        if (op === 'generateRandom') {
            if (value !== undefined && !isNaN(value)) {
                const newTree = generateRandomTree(value);
                setTree(newTree);
            }
            return;
        }

        let steps: AnimationStep[] = [];
        let finalTree = tree;

        switch (op) {
            case 'insert':
                if (value === undefined || isNaN(value)) return;
                steps = getInsertAnimation(tree, value);
                if (steps.length > 0) finalTree = steps[steps.length - 1].tree;
                break;
            case 'search':
                if (value === undefined || isNaN(value)) return;
                steps = getSearchAnimation(tree, value);
                finalTree = tree; // Search doesn't change the tree
                break;
            case 'delete':
                if (value === undefined || isNaN(value)) return;
                steps = getDeleteAnimation(tree, value);
                if (steps.length > 0) finalTree = steps[steps.length - 1].tree;
                break;
            case 'isFull':
                steps = getIsFullAnimation(tree);
                finalTree = tree;
                break;
            case 'isComplete':
                steps = getIsCompleteAnimation(tree);
                finalTree = tree;
                break;
            case 'height':
                steps = getHeightAnimation(tree);
                finalTree = tree;
                break;
            case 'dfs':
                steps = getDFSAnimation(tree);
                finalTree = tree;
                break;
            case 'inorder':
                steps = getInorderAnimation(tree);
                finalTree = tree;
                break;
            case 'preorder':
                steps = getPreorderAnimation(tree);
                finalTree = tree;
                break;
            case 'postorder':
                steps = getPostorderAnimation(tree);
                finalTree = tree;
                break;
        }
        runAnimation(steps, finalTree, op);
    }, [tree, clearAnimation]);

    const handleResetTree = () => {
        setTree(null);
        setSearchResult(null);
        clearAnimation();
    };

    const currentStep = animationSteps[currentStepIndex];
    const code = operation ? CODE_SNIPPETS[operation] : '';

    return (
        <div className="h-screen bg-orange-50 text-gray-800 flex flex-col font-sans">
            <header className="bg-white shadow-md p-4 text-center shrink-0">
                <h1 className="text-3xl font-bold text-orange-600">Binary Search Tree Master</h1>
                <p className="text-sm text-gray-500 mt-1">Created by: Sheeraz Iqbal</p>
            </header>
            
            <main className="flex-grow flex flex-col lg:flex-row p-4 gap-4 overflow-hidden">
                <div className="lg:w-1/3 flex flex-col gap-4 overflow-y-auto pr-2">
                    <Controls onOperation={handleOperation} onReset={handleResetTree} isAnimating={isAnimating} />
                    {operation && code && (
                        <div className="flex flex-col gap-4">
                            <CodeViewer code={code} currentLine={currentStep?.codeLine || 0} />
                            {currentStep?.callStack && <CallStackViewer callStack={currentStep.callStack} />}
                        </div>
                    )}
                </div>

                <div className="flex-grow lg:w-2/3 bg-white rounded-lg shadow-lg p-4 flex flex-col">
                    <div className="flex-grow relative border-2 border-orange-200 rounded-md">
                        <TreeView 
                            tree={tree} 
                            highlightedNodeId={currentStep?.highlightedNodeId} 
                            visitedNodeIds={currentStep?.visitedNodeIds || new Set()} 
                            visitedEdgeIds={currentStep?.visitedEdgeIds} 
                            searchResult={searchResult}
                            longestPathNodeIds={currentStep?.longestPathNodeIds}
                            longestPathEdgeIds={currentStep?.longestPathEdgeIds}
                        />
                    </div>
                    {isAnimating && (
                        <div className="mt-4 p-4 bg-yellow-100 border border-yellow-300 rounded-lg text-center shrink-0">
                            <p className="font-semibold text-orange-800 mb-2">{currentStep?.message}</p>
                            <button
                                onClick={handleNext}
                                className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 transition-colors duration-200 shadow-md font-bold"
                            >
                                {currentStepIndex === animationSteps.length - 1 ? 'Finish' : 'Next'}
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default App;
