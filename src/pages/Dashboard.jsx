import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Image as ImageIcon, Calendar as CalendarIcon, ArrowUpRight, UserCircle } from 'lucide-react';

const Dashboard = () => {
    const navigationCards = [
        {
            title: 'Family Tree',
            description: 'View and manage our family hierarchy and connections.',
            path: '/family-tree',
            icon: Users,
            color: 'bg-blue-500',
            bgGradient: 'from-blue-500 to-blue-600',
        },
        {
            title: 'Gallery',
            description: 'Explore memories, events, and photos of Makhanashim.',
            path: '/gallery',
            icon: ImageIcon,
            color: 'bg-emerald-500',
            bgGradient: 'from-emerald-500 to-emerald-600',
        },
        {
            title: 'Calendar',
            description: 'Keep track of upcoming family events and festivals.',
            path: '/calendar',
            icon: CalendarIcon,
            color: 'bg-amber-500',
            bgGradient: 'from-amber-500 to-amber-600',
        },
        {
            title: 'People',
            description: 'View and manage family member profiles.',
            path: '/people',
            icon: UserCircle,
            color: 'bg-violet-500',
            bgGradient: 'from-violet-500 to-violet-600',
        },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Welcome Header */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-50" />
                <div className="relative z-10">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">
                        Welcome to Makhanashim
                    </h1>
                    <p className="text-slate-600 text-lg max-w-2xl italic">
                        “Kha rimeikapta, nathumna Varewui wungram kala
                        awui khamashung khangarong chi pharifalu,
                        chithäkha saikora hi nathumli ngarumsangmira.”
                    </p>
                </div>
            </div>

            {/* Navigation Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {navigationCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={index}
                            to={card.path}
                            className="group bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-200 transition-all duration-300 flex flex-col relative overflow-hidden"
                        >
                            {/* Card Decoration */}
                            <div className="absolute -right-4 -top-4 w-24 h-24 bg-slate-50 rounded-full group-hover:bg-slate-100 transition-colors duration-500 -z-0" />

                            <div className="relative z-10">
                                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.bgGradient} flex items-center justify-center text-white mb-6 shadow-md shadow-${card.color.split('-')[1]}-500/20 group-hover:scale-110 transition-transform duration-300`}>
                                    <Icon className="h-7 w-7" />
                                </div>

                                <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-primary-600 transition-colors">
                                    {card.title}
                                </h3>

                                <p className="text-slate-500 text-sm flex-1 mb-6">
                                    {card.description}
                                </p>

                                <div className="mt-auto flex items-center text-sm font-semibold text-primary-600">
                                    <span>Explore</span>
                                    <ArrowUpRight className="ml-1 h-4 w-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 -group-hover:translate-y-1 transition-all" />
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default Dashboard;
