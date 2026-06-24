import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Circle } from 'lucide-react';

/**
 * TreeView - Renders tree hierarchies recursively.
 * Supports expanding/collapsing nodes.
 */
export default function TreeView({ nodeName, childrenObj, depth = 0 }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const childKeys = Object.keys(childrenObj || {});
  const hasChildren = childKeys.length > 0;

  return (
    <div className={`pl-4 border-l border-white/10 ml-2 relative ${depth === 0 ? 'ml-0 pl-0 border-l-0' : ''}`}>
      {/* Node Row */}
      <div 
        className={`flex items-center gap-2 py-1.5 px-2.5 rounded-lg transition-all duration-200 select-none ${
          hasChildren 
            ? 'cursor-pointer hover:bg-white/5 active:scale-[0.98]' 
            : 'hover:bg-white/3'
        }`}
        onClick={() => hasChildren && setIsExpanded(!isExpanded)}
      >
        {/* Toggle Icon */}
        {hasChildren ? (
          <span className="w-5 h-5 flex items-center justify-center rounded-md bg-white/5 text-purple-400">
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </span>
        ) : (
          <span className="w-5 h-5 flex items-center justify-center">
            <Circle className="w-2 h-2 text-slate-500 fill-slate-500" />
          </span>
        )}

        {/* Node Badge */}
        <span className={`font-mono font-bold text-sm px-2.5 py-0.5 rounded border shadow-sm transition-all duration-300 ${
          depth === 0 
            ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' 
            : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
        }`}>
          {nodeName}
        </span>

        {/* Metadata */}
        {hasChildren && (
          <span className="text-xs text-slate-500 select-none">
            {childKeys.length} {childKeys.length === 1 ? 'child' : 'children'}
          </span>
        )}
      </div>

      {/* Children Nodes */}
      {hasChildren && isExpanded && (
        <div className="mt-1 pl-1.5 animate-fadeIn">
          {childKeys.map((childKey) => (
            <TreeView 
              key={childKey} 
              nodeName={childKey} 
              childrenObj={childrenObj[childKey]} 
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
