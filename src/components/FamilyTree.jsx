import React from 'react';
import TreeNode from './TreeNode';

const FamilyTree = ({ data, onAddChild }) => {
    return (
        <div className="min-h-[600px] w-full bg-slate-50/50 rounded-3xl p-12 overflow-x-auto flex justify-center items-start border border-slate-200/60 shadow-inner">
            <TreeNode member={data} onAddChild={onAddChild} />
        </div>
    );
};

export default FamilyTree;
