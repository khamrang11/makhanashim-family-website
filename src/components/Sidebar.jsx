import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Image as ImageIcon, Calendar as CalendarIcon, X } from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const location = useLocation();

    const navItems = [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Family Tree', path: '/family-tree', icon: Users },
        { name: 'Gallery', path: '/gallery', icon: ImageIcon },
        { name: 'Calendar', path: '/calendar', icon: CalendarIcon },
        { name: 'People', path: '/people', icon: Users },
    ];

    return (
        <>
            {/* Mobile Sidebar Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
                    onClick={toggleSidebar}
                ></div>
            )}

            {/* Sidebar Component */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="h-full flex flex-col pt-5 pb-4 overflow-y-auto">
                    <div className="flex items-center justify-between px-4 lg:hidden">
                        <span className="font-semibold text-lg text-slate-800">Menu</span>
                        <button
                            onClick={toggleSidebar}
                            className="p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100"
                        >
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="mt-8 flex-1 px-3 space-y-2">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            // Check exact path match to avoid highlighting Dashboard on all routes 
                            // (since Dashboard is root '/dashboard' or '/')
                            const isActive = location.pathname === item.path ||
                                (item.path === '/people' && location.pathname.startsWith('/profile'));

                            return (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    className={`group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${isActive
                                        ? 'bg-primary-50 text-primary-600 shadow-sm shadow-primary-500/10'
                                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                        }`}
                                    onClick={() => {
                                        if (window.innerWidth < 1024) toggleSidebar();
                                    }}
                                >
                                    <Icon
                                        className={`flex-shrink-0 -ml-1 mr-3 h-5 w-5 transition-colors duration-200 ${isActive ? 'text-primary-500' : 'text-slate-400 group-hover:text-slate-500'
                                            }`}
                                    />
                                    <span className="truncate">{item.name}</span>
                                    {isActive && (
                                        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500 blur-[1px]"></div>
                                    )}
                                </NavLink>
                            );
                        })}
                    </div>

                    <div className="px-4 mt-auto pb-4">
                        <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200 text-center">
                            <p className="text-xs text-slate-500 font-medium">Makhanashim App</p>
                            <p className="text-[10px] text-slate-400 mt-1">Version 1.0.0</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
