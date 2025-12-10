import { TreeNode, AnimationStep, CallStackFrame } from '../types';

const NODE_Y_SPACING = 60;
const NODE_X_SPACING = 40;

const deepClone = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

const generateNodeId = () => `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const repositionTree = (root: TreeNode | null): TreeNode | null => {
    if (!root) return null;
    const clonedRoot = deepClone(root);

    const countNodes = (node: TreeNode | null): number => {
        if (!node) return 0;
        return 1 + countNodes(node.left) + countNodes(node.right);
    };
    const totalNodes = countNodes(clonedRoot);

    let index = 0;
    const setInOrderX = (node: TreeNode | null, depth: number) => {
        if (!node) return;
        setInOrderX(node.left, depth + 1);
        node.x = (++index * (1000 / (totalNodes + 1)));
        node.y = depth * NODE_Y_SPACING + NODE_Y_SPACING;
        setInOrderX(node.right, depth + 1);
    }
    
    setInOrderX(clonedRoot, 0);

    return clonedRoot;
};

const createStep = (
    tree: TreeNode | null, 
    highlightedNodeId: string | undefined, 
    visitedNodeIds: Set<string>, 
    codeLine: number, 
    message: string, 
    options: Partial<Pick<AnimationStep, 'visitedEdgeIds' | 'searchResult' | 'callStack' | 'longestPathNodeIds' | 'longestPathEdgeIds'>> = {}
): AnimationStep => {
    return {
        tree: repositionTree(tree),
        highlightedNodeId,
        visitedNodeIds: new Set(visitedNodeIds),
        visitedEdgeIds: options.visitedEdgeIds ? new Set(options.visitedEdgeIds) : undefined,
        codeLine,
        message,
        searchResult: options.searchResult,
        callStack: options.callStack ? deepClone(options.callStack) : undefined,
        longestPathNodeIds: options.longestPathNodeIds ? new Set(options.longestPathNodeIds) : undefined,
        longestPathEdgeIds: options.longestPathEdgeIds ? new Set(options.longestPathEdgeIds) : undefined,
    };
};

export const getInsertAnimation = (root: TreeNode | null, value: number): AnimationStep[] => {
    const steps: AnimationStep[] = [];
    const visitedNodeIds = new Set<string>();
    let tempRoot = deepClone(root);

    if (!tempRoot) {
        const newNode: TreeNode = { value, id: generateNodeId(), left: null, right: null, x: 0, y: 0 };
        steps.push(createStep(null, undefined, visitedNodeIds, 2, `Tree is empty. Creating new node for ${value}.`));
        steps.push(createStep(newNode, newNode.id, visitedNodeIds, 3, `Inserting ${value} as the root.`));
        return steps;
    }

    let currentClone = tempRoot;
    steps.push(createStep(tempRoot, currentClone.id, visitedNodeIds, 1, `Starting insertion of ${value}.`));

    let parent: TreeNode | null = null;
    while (currentClone) {
        parent = currentClone;
        visitedNodeIds.add(currentClone.id);
        
        if (value < currentClone.value) {
            steps.push(createStep(tempRoot, currentClone.id, visitedNodeIds, 5, `${value} is less than ${currentClone.value}. Moving left.`));
            currentClone = currentClone.left!;
        } else if (value > currentClone.value) {
            steps.push(createStep(tempRoot, currentClone.id, visitedNodeIds, 7, `${value} is greater than ${currentClone.value}. Moving right.`));
            currentClone = currentClone.right!;
        } else {
            steps.push(createStep(tempRoot, currentClone.id, visitedNodeIds, 9, `Value ${value} already exists. No changes.`));
            return steps;
        }
    }

    const newNode: TreeNode = { value, id: generateNodeId(), left: null, right: null, x: 0, y: 0 };
    if (parent) {
      if (value < parent.value) {
          steps.push(createStep(tempRoot, parent.id, visitedNodeIds, 6, `Found insertion spot. Attaching ${value} to the left of ${parent.value}.`));
          parent.left = newNode;
      } else {
          steps.push(createStep(tempRoot, parent.id, visitedNodeIds, 8, `Found insertion spot. Attaching ${value} to the right of ${parent.value}.`));
          parent.right = newNode;
      }
    }
    
    steps.push(createStep(tempRoot, newNode.id, visitedNodeIds, 10, `Insertion of ${value} complete.`));
    return steps;
};

export const getSearchAnimation = (root: TreeNode | null, value: number): AnimationStep[] => {
    const steps: AnimationStep[] = [];
    const visitedNodeIds = new Set<string>();
    const visitedEdgeIds = new Set<string>();

    if (!root) {
        steps.push(createStep(root, undefined, visitedNodeIds, 2, "Tree is empty. Value not found.", { searchResult: 'not-found' }));
        return steps;
    }

    steps.push(createStep(root, root.id, visitedNodeIds, 1, `Starting search for ${value}.`));

    let current = root;
    while (current) {
        visitedNodeIds.add(current.id);
        if (current.value === value) {
            steps.push(createStep(root, current.id, visitedNodeIds, 5, `Value ${value} found!`, { visitedEdgeIds, searchResult: 'found' }));
            return steps;
        }

        const parent = current;
        if (value < parent.value) {
            steps.push(createStep(root, parent.id, visitedNodeIds, 8, `${value} < ${parent.value}. Going left.`, { visitedEdgeIds }));
            current = parent.left;
            if (current) visitedEdgeIds.add(`${parent.id}-${current.id}`);
        } else {
            steps.push(createStep(root, parent.id, visitedNodeIds, 10, `${value} > ${parent.value}. Going right.`, { visitedEdgeIds }));
            current = parent.right;
            if (current) visitedEdgeIds.add(`${parent.id}-${current.id}`);
        }
    }
    
    steps.push(createStep(root, undefined, visitedNodeIds, 3, `Value ${value} not found in the tree.`, { visitedEdgeIds, searchResult: 'not-found' }));
    return steps;
};

export const getDeleteAnimation = (root: TreeNode | null, value: number): AnimationStep[] => {
    const steps: AnimationStep[] = [];
    const visitedNodeIds = new Set<string>();
    const callStack: CallStackFrame[] = [];
    let tempRoot = deepClone(root);
    
    function deleteRec(node: TreeNode | null, val: number): TreeNode | null {
        const frame = { id: generateNodeId(), functionName: 'deleteNode', nodeValue: node?.value ?? -1 };
        callStack.push(frame);

        if (!node) {
            steps.push(createStep(tempRoot, undefined, visitedNodeIds, 2, `Value ${val} not found.`, { callStack }));
            callStack.pop();
            return null;
        }
        visitedNodeIds.add(node.id);
        steps.push(createStep(tempRoot, node.id, visitedNodeIds, 1, `Calling delete on node ${node.value}`, { callStack }));
        
        if (val < node.value) {
            steps.push(createStep(tempRoot, node.id, visitedNodeIds, 4, `${val} < ${node.value}. Searching in left subtree.`, { callStack }));
            node.left = deleteRec(node.left, val);
        } else if (val > node.value) {
            steps.push(createStep(tempRoot, node.id, visitedNodeIds, 6, `${val} > ${node.value}. Searching in right subtree.`, { callStack }));
            node.right = deleteRec(node.right, val);
        } else {
            steps.push(createStep(tempRoot, node.id, visitedNodeIds, 8, `Found node with value ${val}.`, { callStack }));
            if (!node.left) {
                steps.push(createStep(tempRoot, node.id, visitedNodeIds, 9, `Node has no left child. Replace with right child.`, { callStack }));
                const temp = node.right;
                callStack.pop();
                steps.push(createStep(tempRoot, temp?.id, visitedNodeIds, 12, `Returning right child.`, { callStack }));
                return temp;
            } else if (!node.right) {
                steps.push(createStep(tempRoot, node.id, visitedNodeIds, 13, `Node has no right child. Replace with left child.`, { callStack }));
                const temp = node.left;
                callStack.pop();
                steps.push(createStep(tempRoot, temp?.id, visitedNodeIds, 16, `Returning left child.`, { callStack }));
                return temp;
            }
            steps.push(createStep(tempRoot, node.id, visitedNodeIds, 18, `Node has two children. Find in-order successor (smallest in right subtree).`, { callStack }));
            
            let temp = node.right;
            while (temp && temp.left) temp = temp.left;
            
            if(temp) {
                steps.push(createStep(tempRoot, temp.id, visitedNodeIds, 18, `In-order successor is ${temp.value}.`, { callStack }));
                node.value = temp.value;
                steps.push(createStep(tempRoot, node.id, visitedNodeIds, 19, `Copy successor's value to the node.`, { callStack }));
                steps.push(createStep(tempRoot, node.id, visitedNodeIds, 20, `Delete the in-order successor from the right subtree.`, { callStack }));
                node.right = deleteRec(node.right, temp.value);
            }
        }
        callStack.pop();
        steps.push(createStep(tempRoot, node.id, visitedNodeIds, 22, `Returning from delete on node ${node.value}`, { callStack }));
        return node;
    }

    steps.push(createStep(tempRoot, tempRoot?.id, visitedNodeIds, 1, `Starting deletion of ${value}.`));
    tempRoot = deleteRec(tempRoot, value);
    steps.push(createStep(tempRoot, undefined, visitedNodeIds, 22, `Deletion of ${value} complete.`));
    
    return steps;
};

export const getIsFullAnimation = (root: TreeNode | null): AnimationStep[] => {
    const steps: AnimationStep[] = [];
    const visitedNodeIds = new Set<string>();
    const callStack: CallStackFrame[] = [];
    let isFull = true;

    function check(node: TreeNode | null): boolean {
        const frame = { id: generateNodeId(), functionName: 'isFull', nodeValue: node?.value ?? -1 };
        callStack.push(frame);

        if (!node) {
            steps.push(createStep(root, undefined, visitedNodeIds, 2, "Node is NULL, which is full. Returning true.", { callStack }));
            callStack.pop();
            return true;
        }
        visitedNodeIds.add(node.id);
        steps.push(createStep(root, node.id, visitedNodeIds, 1, `Checking node ${node.value}.`, { callStack }));

        if (!node.left && !node.right) {
            steps.push(createStep(root, node.id, visitedNodeIds, 4, `Node ${node.value} is a leaf node. Returning true.`, { callStack }));
            callStack.pop();
            return true;
        }

        if (node.left && node.right) {
            steps.push(createStep(root, node.id, visitedNodeIds, 6, `Node ${node.value} has two children. Checking subtrees.`, { callStack }));
            const result = check(node.left) && check(node.right);
            callStack.pop();
            steps.push(createStep(root, node.id, visitedNodeIds, 7, `Returning from node ${node.value}.`, { callStack }));
            return result;
        }
        
        isFull = false;
        steps.push(createStep(root, node.id, visitedNodeIds, 8, `Node ${node.value} has only one child. Not full. Returning false.`, { callStack }));
        callStack.pop();
        return false;
    }

    isFull = check(root);
    steps.push(createStep(root, undefined, visitedNodeIds, 9, `Result: The tree is ${isFull ? 'a full' : 'not a full'} binary tree.`));
    return steps;
};

export const getIsCompleteAnimation = (root: TreeNode | null): AnimationStep[] => {
    const steps: AnimationStep[] = [];
    const visitedNodeIds = new Set<string>();

    if (!root) {
        steps.push(createStep(root, undefined, visitedNodeIds, 2, "Tree is empty, which is a complete tree."));
        return steps;
    }

    const queue: (TreeNode | null)[] = [root];
    steps.push(createStep(root, root.id, visitedNodeIds, 4, `Pushed root ${root.value} to the queue.`));
    let endFound = false;

    while (queue.length > 0) {
        const node = queue.shift()!;
        steps.push(createStep(root, node?.id, visitedNodeIds, 7, `Popped ${node ? node.value : 'NULL'} from queue.`));
        
        if (node) {
            visitedNodeIds.add(node.id);
            if (endFound && (node.left || node.right)) {
                steps.push(createStep(root, node.id, visitedNodeIds, 10, `Found a non-null node after a null node. Tree is not complete.`));
                return steps;
            }
            if (!node.left || !node.right) endFound = true;

            steps.push(createStep(root, node.id, visitedNodeIds, 11, `Pushing left child of ${node.value} to queue.`));
            queue.push(node.left);
            steps.push(createStep(root, node.id, visitedNodeIds, 15, `Pushing right child of ${node.value} to queue.`));
            queue.push(node.right);
        } else {
            endFound = true;
            steps.push(createStep(root, undefined, visitedNodeIds, 12, "Found a null node. All subsequent nodes must be null."));
        }
    }

    steps.push(createStep(root, undefined, visitedNodeIds, 18, "Finished traversal. The tree is a complete binary tree."));
    return steps;
};


const createTraversalAnimation = (
    root: TreeNode | null,
    traversalType: 'inorder' | 'preorder' | 'postorder' | 'dfs',
    order: ('visit' | 'left' | 'right')[]
): AnimationStep[] => {
    const steps: AnimationStep[] = [];
    const visitedNodeIds = new Set<string>();
    const result: number[] = [];
    const callStack: CallStackFrame[] = [];

    const lineMapping = {
        inorder: { start: 1, left: 3, visit: 4, right: 5, end: 6, null: 2 },
        preorder: { start: 1, visit: 3, left: 4, right: 5, end: 6, null: 2 },
        postorder: { start: 1, left: 3, right: 4, visit: 5, end: 6, null: 2 },
        dfs: { start: 1, visit: 4, left: 6, right: 7, end: 8, null: 2 },
    };
    const lines = lineMapping[traversalType];

    function traverse(node: TreeNode | null) {
        if (!node) {
            steps.push(createStep(root, undefined, visitedNodeIds, lines.null, "Reached a null node, returning.", { callStack }));
            return;
        }

        const frame = { id: generateNodeId(), functionName: traversalType, nodeValue: node.value };
        callStack.push(frame);
        steps.push(createStep(root, node.id, visitedNodeIds, lines.start, `Calling ${traversalType} on node ${node.value}.`, { callStack }));

        for (const action of order) {
            if (action === 'visit') {
                visitedNodeIds.add(node.id);
                result.push(node.value);
                steps.push(createStep(root, node.id, visitedNodeIds, lines.visit, `Visiting node ${node.value}. Result: [${result.join(', ')}]`, { callStack }));
            } else if (action === 'left') {
                steps.push(createStep(root, node.id, visitedNodeIds, lines.left, `Traversing left from ${node.value}.`, { callStack }));
                traverse(node.left);
                steps.push(createStep(root, node.id, visitedNodeIds, lines.left, `Returned from left of ${node.value}.`, { callStack }));
            } else if (action === 'right') {
                steps.push(createStep(root, node.id, visitedNodeIds, lines.right, `Traversing right from ${node.value}.`, { callStack }));
                traverse(node.right);
                steps.push(createStep(root, node.id, visitedNodeIds, lines.right, `Returned from right of ${node.value}.`, { callStack }));
            }
        }
        
        callStack.pop();
        steps.push(createStep(root, node.id, visitedNodeIds, lines.end, `Returning from ${traversalType} on node ${node.value}.`, { callStack }));
    }
    
    steps.push(createStep(root, undefined, visitedNodeIds, lines.start, `Starting ${traversalType} Traversal.`));
    if (root) {
        traverse(root);
    }
    steps.push(createStep(root, undefined, visitedNodeIds, lines.end, `${traversalType} Traversal Complete. Final Result: [${result.join(', ')}]`));
    return steps;
};

export const getInorderAnimation = (root: TreeNode | null): AnimationStep[] => createTraversalAnimation(root, 'inorder', ['left', 'visit', 'right']);
export const getPreorderAnimation = (root: TreeNode | null): AnimationStep[] => createTraversalAnimation(root, 'preorder', ['visit', 'left', 'right']);
export const getPostorderAnimation = (root: TreeNode | null): AnimationStep[] => createTraversalAnimation(root, 'postorder', ['left', 'right', 'visit']);
export const getDFSAnimation = (root: TreeNode | null): AnimationStep[] => createTraversalAnimation(root, 'dfs', ['visit', 'left', 'right']);

export const getHeightAnimation = (root: TreeNode | null): AnimationStep[] => {
    const steps: AnimationStep[] = [];
    const visitedNodeIds = new Set<string>();
    const callStack: CallStackFrame[] = [];
    let finalPath: { nodes: Set<string>, edges: Set<string> } | null = null;
    
    function getHeightRec(node: TreeNode | null): { height: number; pathNodes: Set<string>; pathEdges: Set<string> } {
        if (!node) {
            steps.push(createStep(root, undefined, visitedNodeIds, 2, "Node is NULL. Height is -1.", { callStack }));
            return { height: -1, pathNodes: new Set(), pathEdges: new Set() };
        }

        const frame = { id: generateNodeId(), functionName: 'height', nodeValue: node.value };
        callStack.push(frame);
        visitedNodeIds.add(node.id);
        steps.push(createStep(root, node.id, visitedNodeIds, 1, `Calculating height of node ${node.value}.`, { callStack }));

        steps.push(createStep(root, node.id, visitedNodeIds, 5, `Find height of left subtree of ${node.value}.`, { callStack }));
        const leftResult = getHeightRec(node.left);
        steps.push(createStep(root, node.id, visitedNodeIds, 5, `Left subtree height of ${node.value} is ${leftResult.height}.`, { callStack }));
        
        steps.push(createStep(root, node.id, visitedNodeIds, 6, `Find height of right subtree of ${node.value}.`, { callStack }));
        const rightResult = getHeightRec(node.right);
        steps.push(createStep(root, node.id, visitedNodeIds, 6, `Right subtree height of ${node.value} is ${rightResult.height}.`, { callStack }));
        
        const height = Math.max(leftResult.height, rightResult.height) + 1;
        
        const newPathNodes = new Set([node.id]);
        let newPathEdges = new Set<string>();

        if (leftResult.height > rightResult.height) {
            leftResult.pathNodes.forEach(id => newPathNodes.add(id));
            newPathEdges = leftResult.pathEdges;
            if(node.left) newPathEdges.add(`${node.id}-${node.left.id}`);
        } else {
            rightResult.pathNodes.forEach(id => newPathNodes.add(id));
            newPathEdges = rightResult.pathEdges;
            if(node.right) newPathEdges.add(`${node.id}-${node.right.id}`);
        }
        
        steps.push(createStep(root, node.id, visitedNodeIds, 7, `Height of node ${node.value} is max(${leftResult.height}, ${rightResult.height}) + 1 = ${height}.`, { callStack }));
        
        callStack.pop();
        steps.push(createStep(root, node.id, visitedNodeIds, 8, `Returning height ${height} from node ${node.value}.`, { callStack }));
        
        return { height, pathNodes: newPathNodes, pathEdges: newPathEdges };
    }

    if (!root) {
        steps.push(createStep(root, undefined, visitedNodeIds, 2, "Tree is empty, height is -1."));
        return steps;
    }

    const result = getHeightRec(root);
    finalPath = { nodes: result.pathNodes, edges: result.pathEdges };
    
    steps.push(createStep(root, undefined, visitedNodeIds, 8, `Final tree height is ${result.height}. Highlighting the longest path.`, { 
        longestPathNodeIds: finalPath.nodes, 
        longestPathEdgeIds: finalPath.edges 
    }));
    return steps;
};


const insertNode = (root: TreeNode | null, value: number): TreeNode => {
    if (!root) {
        return { value, id: generateNodeId(), left: null, right: null, x: 0, y: 0 };
    }
    if (value < root.value) {
        root.left = insertNode(root.left, value);
    } else if (value > root.value) {
        root.right = insertNode(root.right, value);
    }
    return root;
};

export const generateBalancedTree = (nodeCount: number): TreeNode | null => {
    if (nodeCount <= 0) return null;
    const values = Array.from({ length: nodeCount }, (_, i) => i + 1);

    const buildTreeFromArray = (arr: number[]): TreeNode | null => {
        if (!arr.length) return null;
        const mid = Math.floor(arr.length / 2);
        return {
            value: arr[mid],
            id: generateNodeId(),
            left: buildTreeFromArray(arr.slice(0, mid)),
            right: buildTreeFromArray(arr.slice(mid + 1)),
            x: 0,
            y: 0,
        };
    };

    return repositionTree(buildTreeFromArray(values));
};

export const generateRandomTree = (nodeCount: number): TreeNode | null => {
    if (nodeCount <= 0) return null;
    const values = new Set<number>();
    const maxVal = nodeCount * 3;
    while (values.size < nodeCount) {
        values.add(Math.floor(Math.random() * maxVal) + 1);
    }
    
    let root: TreeNode | null = null;
    for (const value of values) {
        root = insertNode(root, value);
    }
    return repositionTree(root);
};