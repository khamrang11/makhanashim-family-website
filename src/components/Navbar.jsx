import React from 'react';
import { Menu, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import adminPhoto from "../assets/images/familyadmin.jpeg";

const Navbar = ({ toggleSidebar }) => {
    const navigate = useNavigate();

    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : { name: "Guest", role: "Unknown" };

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("isLoggedIn");
        navigate('/login');
    };

    return (
        <nav className="bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-200 sticky top-0 z-30 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <button
                            onClick={toggleSidebar}
                            className="p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 lg:hidden"
                        >
                            <Menu className="h-6 w-6" />
                        </button>
                        <div className="flex-shrink-0 flex items-center ml-4 lg:ml-0">
                            <span className="font-bold text-xl text-slate-800 tracking-tight">
                                Makhanashim
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center gap-3 mr-4">
                            <img
                                src={adminPhoto}
                                alt="Family Admin"
                                className="w-10 h-10 rounded-full border border-slate-200 shadow-sm object-cover"
                            />
                            <div className="hidden md:block text-right">
                                <p className="font-semibold text-slate-800 leading-tight">{user.name}</p>
                                <p className="text-sm text-slate-500">{user.role}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors duration-200"
                            title="Logout"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
