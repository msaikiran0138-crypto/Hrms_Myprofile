"use client";

import React, { useState, useEffect, useLayoutEffect } from 'react';
import {
    User,
    Bell,
    Lock,
    Monitor,
    ChevronRight,
    Camera,
    Moon,
    Sun,
    Mail,
    LogOut,
    CheckCircle
} from 'lucide-react';

import {
    getUserSettings,
    updateProfile,
    changePassword,
    updateProfileImage,
    logoutUser
} from "@/app/api/settings/settingsApi";

export default function SettingsPage() {

    const [activeTab, setActiveTab] = useState('profile');
    const [darkMode, setDarkMode] = useState(false);
    const [emailNotifs, setEmailNotifs] = useState(true);

    // Profile state mapped to backend Employee entity
    const [profileData, setProfileData] = useState({
        fullName: "",
        email: "",
        phone: "",
        designation: "",
        avatar: "" 
    });

    const [passwords, setPasswords] = useState({
        current: "",
        newPass: "",
        confirm: ""
    });

    // Load dark mode
    useEffect(() => {
        const saved = localStorage.getItem("darkMode");
        if (saved === "true") setDarkMode(true);
    }, []);

    useLayoutEffect(() => {
        if (darkMode) document.documentElement.classList.add("dark");
        else document.documentElement.classList.remove("dark");
    }, [darkMode]);

    const toggleDarkMode = (value: boolean) => {
        setDarkMode(value);
        localStorage.setItem("darkMode", value.toString());
    };

    /* ===========================================================
       LOAD USER SETTINGS FROM BACKEND
    ============================================================ */
    useEffect(() => {
        async function load() {
            try {
                const data = await getUserSettings();

                setProfileData({
                    fullName: data.name || "",
                    email: data.email || "",
                    phone: data.phone || "",
                    designation: data.designation || "",
                    avatar: data.photoUrl || ""
                });

            } catch (e) {
                console.error("Failed to load settings", e);
            }
        }
        load();
    }, []);

    /* ===========================================================
       SAVE PROFILE CHANGES
    ============================================================ */
    const handleSaveProfile = async () => {
        try {
            await updateProfile({
                name: profileData.fullName,
                email: profileData.email,
                phone: profileData.phone,
                designation: profileData.designation
            });

            alert("Profile updated!");
        } catch (error) {
            console.error(error);
            alert("Failed to update profile.");
        }
    };

    /* ===========================================================
       CHANGE PASSWORD
    ============================================================ */
    const handlePasswordUpdate = async () => {
        if (passwords.newPass !== passwords.confirm) {
            alert("Passwords do not match");
            return;
        }

        try {
            await changePassword(passwords.current, passwords.newPass);
            alert("Password updated!");
            setPasswords({ current: "", newPass: "", confirm: "" });
        } catch (error) {
            console.error(error);
            alert("Failed to update password.");
        }
    };

    /* ===========================================================
       AVATAR UPLOAD
       Backend returns a plain STRING (file path)
    ============================================================ */
    const handleAvatarUpload = async (e: any) => {
        if (!e.target.files?.[0]) return;

        try {
            const res = await updateProfileImage(e.target.files[0]);

            setProfileData(prev => ({
                ...prev,
                avatar: res  // backend returns string path
            }));

            alert("Profile picture updated!");
        } catch (error) {
            console.error("Failed to update profile image", error);
            alert("Failed to update profile image.");
        }
    };

    /* ===========================================================
       TABS
    ============================================================ */
    const tabs = [
        { id: 'profile', label: 'My Profile', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Security & Login', icon: Lock },
        { id: 'appearance', label: 'Appearance', icon: Monitor },
    ];

    return (
        <div className="min-h-screen space-y-6 animate-in fade-in zoom-in-95 duration-500 pb-20">

            <header>
                <h1 className="text-4xl font-black text-slate-800 tracking-tight">Settings</h1>
                <p className="text-slate-500 mt-2 font-medium text-lg">Manage your account preferences and personalized settings.</p>
            </header>

            <div className="flex flex-col lg:flex-row gap-8 mt-8">

                {/* Sidebar */}
                <div className="lg:w-72 flex-shrink-0 space-y-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center justify-between p-4 rounded-2xl font-bold transition-all duration-300 group ${
                                activeTab === tab.id
                                    ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/30 ring-2 ring-indigo-600/20'
                                    : 'bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 border border-slate-100'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <tab.icon size={20} className={activeTab === tab.id ? 'text-indigo-200' : 'text-slate-400 group-hover:text-indigo-500 transition-colors'} />
                                <span>{tab.label}</span>
                            </div>
                            {activeTab === tab.id && <ChevronRight size={16} className="text-indigo-200" />}
                        </button>
                    ))}

                    <div className="h-px w-full bg-slate-200 my-4"></div>

                    {/* LOGOUT */}
                    <button
                        onClick={async () => {
                            try {
                                await logoutUser();
                                window.location.href = "/login";
                            } catch (err) {
                                alert("Logout failed. Check console.");
                                console.error(err);
                            }
                        }}
                        className="w-full flex items-center gap-3 p-4 rounded-2xl font-bold text-red-500 hover:bg-red-50 transition-colors"
                    >
                        <LogOut size={20} />
                        <span>Sign Out</span>
                    </button>
                </div>

                {/* CONTENT AREA */}
                <div className="flex-1 bg-white border border-slate-100 rounded-[2.5rem] p-8 lg:p-12 shadow-sm min-h-[600px]">

                    {/* PROFILE TAB */}
                    {activeTab === 'profile' && (
                        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">

                            <div className="flex items-center gap-6">

                                {/* Avatar Upload */}
                                <div className="relative group cursor-pointer">
                                    <input
                                        type="file"
                                        className="hidden"
                                        id="avatarUpload"
                                        onChange={handleAvatarUpload}
                                    />
                                    <label htmlFor="avatarUpload">
                                        <div className="w-32 h-32 rounded-3xl bg-slate-100 overflow-hidden border-4 border-white shadow-xl flex items-center justify-center text-4xl font-black">

                                            {profileData.avatar ? (
                                                <img
                                                    src={`http://localhost:8080/${profileData.avatar}`}
                                                    className="w-full h-full object-cover"
                                                    alt="avatar"
                                                />
                                            ) : (
                                                <div className="text-white bg-gradient-to-br from-indigo-500 to-purple-600 w-full h-full flex items-center justify-center">
                                                    {profileData.fullName?.substring(0, 2).toUpperCase()}
                                                </div>
                                            )}

                                        </div>

                                        <div className="absolute inset-0 bg-black/50 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white backdrop-blur-sm">
                                            <Camera size={24} />
                                        </div>
                                    </label>
                                </div>

                                <div>
                                    <h2 className="text-2xl font-black text-slate-800">{profileData.fullName}</h2>
                                    <p className="text-slate-500 font-medium">{profileData.designation}</p>
                                </div>
                            </div>

                            {/* PROFILE FORM */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
                                    <input
                                        type="text"
                                        value={profileData.fullName}
                                        onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
                                    <input
                                        type="email"
                                        value={profileData.email}
                                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase">Phone Number</label>
                                    <input
                                        type="text"
                                        value={profileData.phone}
                                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-400 uppercase">Designation</label>
                                    <input
                                        type="text"
                                        value={profileData.designation}
                                        onChange={(e) => setProfileData({ ...profileData, designation: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700"
                                    />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 flex justify-end">
                                <button
                                    onClick={handleSaveProfile}
                                    className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    )}

                    {/* NOTIFICATIONS */}
                    {activeTab === 'notifications' && (
                        <div className="space-y-8">
                            <h2 className="text-2xl font-black text-slate-800 mb-4">Notifications</h2>

                            {/* Email Notifications */}
                            <div className="flex items-center justify-between p-5 bg-slate-50 border border-slate-200 rounded-2xl">
                                <div className="flex items-center gap-3">
                                    <Mail size={22} className="text-slate-400" />
                                    <div>
                                        <p className="font-bold text-slate-700">Email Notifications</p>
                                        <p className="text-slate-400 text-sm font-medium">Receive updates via email</p>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={emailNotifs}
                                        onChange={() => setEmailNotifs(!emailNotifs)}
                                    />
                                    <div className="w-14 h-7 bg-slate-300 rounded-full peer peer-checked:bg-indigo-600"></div>
                                    <div className="absolute left-1 top-1 h-5 w-5 bg-white rounded-full border transition-all peer-checked:translate-x-7"></div>
                                </label>
                            </div>


                            {/* Push Notifications */}
                            <div className="flex items-center justify-between p-5 bg-slate-50 border border-slate-200 rounded-2xl">
                                <div className="flex items-center gap-3">
                                    <Bell size={22} className="text-slate-400" />
                                    <div>
                                        <p className="font-bold text-slate-700">Push Notifications</p>
                                        <p className="text-slate-400 text-sm font-medium">Allow alerts inside the app</p>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" />
                                    <div className="w-14 h-7 bg-slate-300 rounded-full peer peer-checked:bg-indigo-600"></div>
                                    <div className="absolute left-1 top-1 h-5 w-5 bg-white rounded-full border transition-all peer-checked:translate-x-7"></div>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* SECURITY TAB */}
                    {activeTab === 'security' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <h2 className="text-2xl font-black text-slate-800 mb-2">Security & Login</h2>

                            <div className="space-y-4">
                                <input
                                    type="password"
                                    placeholder="Current Password"
                                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl"
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <input
                                        type="password"
                                        placeholder="New Password"
                                        onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl"
                                    />

                                    <input
                                        type="password"
                                        placeholder="Confirm Password"
                                        onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl"
                                    />
                                </div>

                                <button
                                    onClick={handlePasswordUpdate}
                                    className="mt-2 w-fit px-6 py-3 bg-slate-800 text-white font-bold rounded-xl"
                                >
                                    Update Password
                                </button>
                            </div>
                        </div>
                    )}

                    {/* APPEARANCE */}
                    {activeTab === 'appearance' && (
                        <div className="space-y-8">
                            <h2 className="text-2xl font-black text-slate-800 mb-4">Appearance</h2>

                            {/* Light Mode */}
                            <div
                                onClick={() => toggleDarkMode(false)}
                                className={`flex items-center justify-between p-6 rounded-2xl border cursor-pointer transition-all ${!darkMode ? "bg-indigo-600 text-white shadow-xl" : "bg-white border-slate-200 hover:bg-slate-50"}`}
                            >
                                <div className="flex items-center gap-3">
                                    <Sun size={24} className={!darkMode ? "text-indigo-200" : "text-slate-400"} />
                                    <div>
                                        <p className="font-bold">Light Mode</p>
                                        <p className="text-sm opacity-80">Bright and clean interface</p>
                                    </div>
                                </div>
                                {!darkMode && <CheckCircle size={22} className="text-white" />}
                            </div>

                            {/* Dark Mode */}
                            <div
                                onClick={() => toggleDarkMode(true)}
                                className={`flex items-center justify-between p-6 rounded-2xl border cursor-pointer transition-all ${darkMode ? "bg-indigo-600 text-white shadow-xl" : "bg-white border-slate-200 hover:bg-slate-50"}`}
                            >
                                <div className="flex items-center gap-3">
                                    <Moon size={24} className={darkMode ? "text-indigo-200" : "text-slate-400"} />
                                    <div>
                                        <p className="font-bold">Dark Mode</p>
                                        <p className="text-sm opacity-80">Perfect for night time</p>
                                    </div>
                                </div>
                                {darkMode && <CheckCircle size={22} className="text-white" />}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
