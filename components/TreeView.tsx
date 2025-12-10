import React from 'react';
import { TreeNode } from '../types';

interface TreeViewProps {
  tree: TreeNode | null;
  highlightedNodeId?: string;
  visitedNodeIds: Set<string>;
  visitedEdgeIds?: Set<string>;
  searchResult: { value: number; found: boolean } | null;
  longestPathNodeIds?: Set<string>;
  longestPathEdgeIds?: Set<string>;
}

interface SvgNode extends TreeNode {
  isHighlighted: boolean;
  isVisited: boolean;
}

interface SvgEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const TreeView: React.FC<TreeViewProps> = ({ tree, highlightedNodeId, visitedNodeIds, visitedEdgeIds = new Set(), searchResult, longestPathNodeIds = new Set(), longestPathEdgeIds = new Set() }) => {
  const nodes: SvgNode[] = [];
  const edges: SvgEdge[] = [];

  const traverse = (node: TreeNode | null) => {
    if (!node) return;

    nodes.push({
        ...node,
        isHighlighted: node.id === highlightedNodeId,
        isVisited: visitedNodeIds.has(node.id) && node.id !== highlightedNodeId
    });

    if (node.left) {
      edges.push({ id: `${node.id}-${node.left.id}`, x1: node.x, y1: node.y, x2: node.left.x, y2: node.left.y });
      traverse(node.left);
    }
    if (node.right) {
      edges.push({ id: `${node.id}-${node.right.id}`, x1: node.x, y1: node.y, x2: node.right.x, y2: node.right.y });
      traverse(node.right);
    }
  };

  traverse(tree);

  return (
    <svg width="100%" height="100%" className="transition-all duration-500 ease-in-out">
      <defs>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="2" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.3" />
        </filter>
      </defs>
      <g>
        {edges.map(edge => {
            const isLongestPathEdge = longestPathEdgeIds.has(edge.id);
            const isVisitedEdge = visitedEdgeIds.has(edge.id);
            const isHighlightedEdge = isLongestPathEdge || isVisitedEdge;
            return (
              <line
                key={edge.id}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                className={isLongestPathEdge ? "stroke-emerald-500" : isVisitedEdge ? "stroke-fuchsia-500" : "stroke-orange-300"}
                strokeWidth={isHighlightedEdge ? "4" : "2"}
                style={{ transition: 'all 0.5s ease-in-out' }}
                filter={isHighlightedEdge ? "url(#shadow)" : "none"}
              />
            )
        })}
        {nodes.map(node => {
          const isSearchResultNode = searchResult?.found && node.value === searchResult.value;
          const isSearchNotFoundRoot = searchResult && !searchResult.found && tree && node.id === tree.id;
          const isLongestPathNode = longestPathNodeIds.has(node.id);
          
          return (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`} style={{ transition: 'transform 0.5s ease-in-out' }}>
              {node.isHighlighted && (
                <circle r="25" className="fill-orange-400 opacity-75 animate-pulse" />
              )}
              <circle
                r="20"
                className={`stroke-2 ${
                  node.isHighlighted
                    ? 'fill-orange-500 stroke-orange-700'
                    : isSearchResultNode
                    ? 'fill-green-400 stroke-green-600'
                    : isSearchNotFoundRoot
                    ? 'fill-red-300 stroke-red-500'
                    : isLongestPathNode
                    ? 'fill-blue-400 stroke-blue-600'
                    : node.isVisited
                    ? 'fill-yellow-400 stroke-yellow-600'
                    : 'fill-yellow-300 stroke-yellow-500'
                }`}
                style={{ transition: 'fill 0.3s, stroke 0.3s' }}
                filter="url(#shadow)"
              />
              <text
                textAnchor="middle"
                dy=".3em"
                className={`font-bold text-sm ${
                  node.isHighlighted || isSearchResultNode || isSearchNotFoundRoot || isLongestPathNode ? 'fill-white' : 'fill-gray-800'
                }`}
              >
                {node.value ?? 'N/A'}
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  );
};

export default TreeView;