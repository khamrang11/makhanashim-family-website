import React from 'react';
import { Plus, User as UserIcon } from 'lucide-react';

const TreeNode = ({ member, onAddChild }) => {
    return (
        <div className="flex flex-col items-center">
            <div className="relative group bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg hover:border-primary-200 transition-all duration-300 w-48 z-10">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-slate-100 to-slate-200 flex items-center justify-center mb-3 shadow-sm relative overflow-hidden border-2 border-white">
                        {member.image ? (
                            <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                        ) : (
                            <UserIcon className="h-8 w-8 text-slate-400" />
                        )}
                    </div>
                    <h4 className="font-bold text-slate-800 text-center truncate w-full">{member.name}</h4>
                    <span className="text-[11px] font-semibold tracking-wider uppercase text-primary-600 mt-1.5 px-2 py-0.5 bg-primary-50 rounded-full border border-primary-100/50">
                        {member.relation}
                    </span>
                </div>

                {/* Add Child Button */}
                <button
                    onClick={() => onAddChild(member.id)}
                    className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-slate-50 text-slate-600 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all border border-slate-200 hover:bg-primary-500 hover:text-white hover:border-primary-500"
                    title="Add Family Member"
                >
                    <Plus className="h-4 w-4" />
                </button>
            </div>

            {member.children && member.children.length > 0 && (
                <div className="relative flex flex-col items-center mt-6">
                    {/* Vertical line from parent to horizontal line */}
                    <div className="w-px h-6 bg-slate-300 absolute -top-6"></div>

                    {/* Horizontal line connecting children */}
                    {member.children.length > 1 && (
                        <div className="absolute top-0 h-px bg-slate-300 w-[calc(100%-24rem)] max-w-full"></div>
                    )}

                    <div className="flex gap-12 mt-6 relative w-full justify-center">
                        {member.children.map((child) => (
                            <div key={child.id} className="relative flex flex-col items-center">
                                {/* Vertical line from horizontal line to child */}
                                <div className="w-px h-6 bg-slate-300 absolute -top-6"></div>
                                <TreeNode member={child} onAddChild={onAddChild} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TreeNode;
