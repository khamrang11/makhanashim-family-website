import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import loginBg from "../assets/images/loginbg.jpeg";

const users = [
    { username: "mayo", password: "admin123", name: "Mayo Khamrang", role: "Family Admin" },
    { username: "ngahankui", password: "family01", name: "Ngahankui Khamrang", role: "Family Member" },
    { username: "happy", password: "family02", name: "Happy Khamrang", role: "Family Member" },
    { username: "mayowung", password: "family03", name: "Mayowung Khamrang", role: "Family Member" },
    { username: "thotya", password: "family04", name: "Thotya Khamrang", role: "Family Member" },
    { username: "thanganing", password: "family05", name: "Thanganing Khamrang", role: "Family Member" },
    { username: "mathun", password: "family07", name: "Mathun Khamrang", role: "Family Member" },
];

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Already logged in → skip straight to dashboard
    if (localStorage.getItem('isLoggedIn') === 'true') {
        return <Navigate to="/dashboard" replace />;
    }

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');

        const user = users.find(
            u => u.username === username && u.password === password
        );

        if (user) {
            localStorage.setItem("user", JSON.stringify(user));
            localStorage.setItem("isLoggedIn", "true");
            navigate('/dashboard');
        } else {
            setError('Invalid username or password');
        }
    };

    return (
        <div
            className="min-h-screen w-full flex items-center justify-center bg-cover bg-center bg-no-repeat relative px-4"
            style={{ backgroundImage: `url(${loginBg})` }}
        >
            <div className="absolute inset-0 bg-black/40"></div>

            <div className="relative z-10 w-full max-w-md bg-white/20 backdrop-blur-md border border-white/30 shadow-2xl rounded-xl p-8 sm:p-10">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white tracking-tight">Makhanashim</h2>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm text-center">
                            {error}
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-white/90 mb-2">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-white/50 focus:border-white/50 outline-none transition-all placeholder:text-white/60 text-white"
                            placeholder="Enter your username"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-white/90 mb-2">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-white/50 focus:border-white/50 outline-none transition-all placeholder:text-white/60 text-white"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-sm transition duration-300 focus:outline-none focus:ring-2 focus:ring-green-500/50 mt-4 active:scale-[0.98]"
                    >
                        Login
                    </button>

                    <div className="flex justify-between mt-6 text-sm">
                        <a href="#" className="text-white/80 hover:text-white hover:underline transition-colors">
                            Forgot Password
                        </a>
                        <a href="#" className="text-white/80 hover:text-white hover:underline transition-colors">
                            Sign Up
                        </a>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
