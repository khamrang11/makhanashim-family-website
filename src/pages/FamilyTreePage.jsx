import React, { useState } from 'react';
import { X } from 'lucide-react';

// Profile photos
import chiri from '../assets/images/chiri khamrang.jpeg';
import ngahankui from '../assets/images/Ngahankuikhamrang.jpeg';
import happy from '../assets/images/happykhamrang.jpeg';
import mayowung from '../assets/images/mayowungkhamrang.jpeg';
import thotya from '../assets/images/Thotyakhamrang.jpeg';
import thanganing from '../assets/images/Thanganingkhamrang.jpeg';
import mathun from '../assets/images/Mathunkhamrang.jpeg';

// ─── Family Data ─────────────────────────────────────────────────────────────
const gen1 = [
    { id: 'g1-1', name: 'Chiri Khamrang', initials: 'CK', role: 'Grandfather', photo: chiri },
    { id: 'g1-2', name: 'Vakhapla Khamrang', initials: 'VK', role: 'Grandmother', photo: null },
];

const gen2 = [
    { id: 'g2-1', name: 'Ngahankui Khamrang', role: 'Father', photo: ngahankui },
    { id: 'g2-2', name: 'Happy Khamrang', role: 'Mother', photo: happy },
];

const gen3 = [
    { id: 'g3-1', name: 'Mayowung Khamrang', role: 'Son', photo: mayowung },
    { id: 'g3-2', name: 'Thotya Khamrang', role: 'Son', photo: thotya },
    { id: 'g3-3', name: 'Thanganing Khamrang', role: 'Son', photo: thanganing },
    { id: 'g3-4', name: 'Mathun Khamrang', role: 'Son', photo: mathun },
];

// ─── Avatar ───────────────────────────────────────────────────────────────────
const Avatar = ({ member, size = 'md' }) => {
    const dim = size === 'lg' ? 'w-28 h-28' : 'w-24 h-24';
    const text = size === 'lg' ? 'text-2xl' : 'text-lg';

    if (member.photo) {
        return (
            <div className={`${dim} rounded-full overflow-hidden border-4 border-white shadow-xl flex-shrink-0`}>
                <img
                    src={member.photo}
                    alt={member.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
            </div>
        );
    }
    return (
        <div className={`${dim} rounded-full bg-gradient-to-br from-slate-200 to-slate-300 border-4 border-white shadow-xl flex items-center justify-center flex-shrink-0`}>
            <span className={`text-slate-600 font-bold ${text} tracking-wide`}>{member.initials}</span>
        </div>
    );
};

// ─── Member Card ──────────────────────────────────────────────────────────────
const MemberCard = ({ member, onClick }) => (
    <button
        className="flex flex-col items-center gap-2.5 group hover:scale-105 transition-transform duration-300 focus:outline-none"
        onClick={() => onClick(member)}
        title={`View ${member.name}`}
    >
        <Avatar member={member} />
        <div className="text-center bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-xl shadow-sm border border-slate-100 group-hover:shadow-md group-hover:border-primary-100 transition-all">
            <p className="font-bold text-slate-800 text-xs sm:text-sm leading-tight group-hover:text-primary-600 transition-colors whitespace-nowrap">
                {member.name}
            </p>
            <p className="text-[10px] sm:text-xs text-slate-400 font-medium mt-0.5">{member.role}</p>
        </div>
    </button>
);

// ─── Connector pieces ─────────────────────────────────────────────────────────
const VLine = ({ className = 'h-10' }) => (
    <div className={`w-px bg-slate-300 mx-auto ${className}`} />
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const FamilyTreePage = () => {
    const [selected, setSelected] = useState(null);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 p-6 sm:p-10 animate-in fade-in duration-500">

            {/* ── Header ── */}
            <div className="max-w-5xl mx-auto mb-10">
                <h1 className="text-3xl font-bold text-slate-800">Makhanashim Family Tree</h1>
                <p className="text-slate-400 mt-1 text-sm">
                    Three generations of the Khamrang family · Click any member to view details
                </p>
            </div>

            {/* ── Tree Card ── */}
            <div className="max-w-5xl mx-auto">
                <div className="bg-white/80 backdrop-blur rounded-3xl shadow-lg border border-slate-100 py-12 px-6 sm:px-12 overflow-x-auto">
                    <div className="flex flex-col items-center" style={{ minWidth: '560px' }}>

                        {/* ── GEN 1 ── */}
                        <div className="flex items-start justify-center gap-20 sm:gap-32 relative">
                            {gen1.map(m => <MemberCard key={m.id} member={m} onClick={setSelected} />)}
                            {/* couple bridge */}
                            <div className="absolute top-12 left-1/2 -translate-x-1/2 h-px bg-slate-300" style={{ width: '9rem' }} />
                        </div>

                        {/* Gen1 → Gen2 */}
                        <VLine className="h-8" />
                        <div className="w-40 h-px bg-slate-300" />
                        <VLine className="h-6" />

                        {/* ── GEN 2 ── */}
                        <div className="flex items-start justify-center gap-20 sm:gap-32 relative">
                            {gen2.map(m => <MemberCard key={m.id} member={m} onClick={setSelected} />)}
                            {/* couple bridge */}
                            <div className="absolute top-12 left-1/2 -translate-x-1/2 h-px bg-slate-300" style={{ width: '9rem' }} />
                        </div>

                        {/* Gen2 → Gen3 */}
                        <VLine className="h-8" />

                        {/* Horizontal span bar */}
                        <div className="relative flex items-start w-full justify-center">
                            {/* The horizontal bar stretches across the 4 children */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px bg-slate-300 w-3/4" />

                            {/* ── GEN 3 ── */}
                            <div className="flex items-start justify-center gap-6 sm:gap-10 w-full">
                                {gen3.map(m => (
                                    <div key={m.id} className="flex flex-col items-center">
                                        <VLine className="h-8" />
                                        <MemberCard member={m} onClick={setSelected} />
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>

                {/* ── Legend ── */}
                <div className="mt-5 flex flex-wrap justify-center gap-6 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 border-2 border-white shadow-sm flex items-center justify-center">
                            <span className="text-[7px] font-bold text-slate-500">VK</span>
                        </div>
                        <span>No photo — initials avatar</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full overflow-hidden border-2 border-white shadow-sm">
                            <img src={chiri} alt="" className="w-full h-full object-cover" />
                        </div>
                        <span>Profile photo available</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-px bg-slate-300 inline-block" />
                        <span>Family connection</span>
                    </div>
                </div>
            </div>

            {/* ── Profile Modal ── */}
            {selected && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={() => setSelected(null)}
                >
                    <div
                        className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Gradient banner */}
                        <div className="h-32 bg-gradient-to-r from-primary-500 to-primary-700 relative flex-shrink-0">
                            <button
                                onClick={() => setSelected(null)}
                                className="absolute top-4 right-4 text-white/70 hover:text-white bg-black/20 hover:bg-black/40 p-1.5 rounded-full transition"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Avatar overlapping banner */}
                        <div className="flex justify-center -mt-16 px-6">
                            <Avatar member={selected} size="lg" />
                        </div>

                        {/* Info */}
                        <div className="px-6 pb-8 pt-3 text-center">
                            <h2 className="text-xl font-bold text-slate-800">{selected.name}</h2>
                            <span className="inline-block mt-2 px-4 py-1 bg-primary-50 text-primary-700 text-sm font-semibold rounded-full">
                                {selected.role}
                            </span>
                            <p className="text-slate-400 text-sm mt-3">Khamrang Family</p>

                            <button
                                onClick={() => setSelected(null)}
                                className="mt-6 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors text-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FamilyTreePage;
