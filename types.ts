export type Operation = 'insert' | 'search' | 'delete' | 'isFull' | 'isComplete' | 'inorder' | 'preorder' | 'postorder' | 'generateBalanced' | 'generateRandom' | 'height' | 'dfs' | null;

export interface TreeNode {
  value: number;
  id: string;
  left: TreeNode | null;
  right: TreeNode | null;
  x: number;
  y: number;
}

export interface CallStackFrame {
  id: string;
  functionName: string;
  nodeValue: number;
}

export interface AnimationStep {
  tree: TreeNode | null;
  highlightedNodeId?: string;
  visitedNodeIds: Set<string>;
  visitedEdgeIds?: Set<string>;
  codeLine: number;
  message: string;
  searchResult?: 'found' | 'not-found';
  callStack?: CallStackFrame[];
  longestPathNodeIds?: Set<string>;
  longestPathEdgeIds?: Set<string>;
}