import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { profilesData as initialProfiles } from '../data/profileData';
import { ArrowLeft, User, Phone, Mail, Edit2, X, Upload, Facebook, Instagram, Twitter, Linkedin, Check, Loader2 } from 'lucide-react';
import { storage } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';

const Profile = () => {
    const { id } = useParams();
    // Using local state to mimic DB - since changes from People page aren't strictly persisting due to lack of Context/Redux right now,
    // we initialize the single profile natively from the ID, but allow local edits.
    const [profile, setProfile] = useState(null);

    // Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : null;
    const isAdmin = user && user.role === "Family Admin";

    useEffect(() => {
        const storedProfiles = JSON.parse(localStorage.getItem("profiles")) || initialProfiles;
        const foundProfile = storedProfiles.find(p => p.id === parseInt(id));
        if (foundProfile) {
            setProfile(foundProfile);
            setFormData(foundProfile);
        }
    }, [id]);

    const handleEditClick = () => setIsEditing(true);

    const handleCancelEdit = () => {
        setIsEditing(false);
        setFormData(profile);
    };

    const handlePhotoChange = async (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setUploadingPhoto(true);
            try {
                const compressed = await imageCompression(file, {
                    maxSizeMB: 0.5,
                    maxWidthOrHeight: 1920,
                    useWebWorker: true
                });
                const storagePath = `profileImages/${Date.now()}_${compressed.name}`;
                const storageRef = ref(storage, storagePath);
                const uploadTask = uploadBytesResumable(storageRef, compressed);

                uploadTask.on(
                    'state_changed',
                    null,
                    (error) => {
                        console.error("Upload error:", error);
                        alert("Photo upload failed: " + error.message);
                        setUploadingPhoto(false);
                    },
                    async () => {
                        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                        setFormData(prev => ({ ...prev, image: downloadURL }));
                        setUploadingPhoto(false);
                    }
                );
            } catch (error) {
                console.error("Compression/upload error:", error);
                alert("Upload failed: " + error.message);
                setUploadingPhoto(false);
            }
        }
    };

    const handleSave = (e) => {
        e.preventDefault();
        if (!formData.name) return;

        setProfile(formData);

        // Update in localStorage
        const storedProfiles = JSON.parse(localStorage.getItem("profiles")) || initialProfiles;
        const updatedProfiles = storedProfiles.map(p => p.id === formData.id ? formData : p);

        try {
            localStorage.setItem("profiles", JSON.stringify(updatedProfiles));
        } catch (error) {
            console.error("Error saving profile updates", error);
            alert("Storage limit exceeded! The profile image is too large to be saved.");
        }

        setIsEditing(false);
    };

    if (!profile && !formData.name) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-slate-500">
                <User className="h-12 w-12 mb-4 text-slate-300" />
                <p className="text-xl font-medium">Profile Not Found</p>
                <Link to="/people" className="mt-4 text-primary-600 hover:underline">Return to People Directory</Link>
            </div>
        );
    }

    // A helper component to render social icons if they exist
    const SocialLink = ({ url, icon: Icon, colorClass }) => {
        if (!url) return null;
        return (
            <a href={url} target="_blank" rel="noopener noreferrer" className={`p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100 group`}>
                <Icon className={`h-6 w-6 ${colorClass} group-hover:scale-110 transition-transform`} />
            </a>
        );
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto pb-12">

            {/* Top Navigation Bar */}
            <div className="flex justify-between items-center mb-6">
                <Link to="/people" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-primary-600 transition-colors bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to People
                </Link>

                {isAdmin && (
                    <button
                        onClick={handleEditClick}
                        className="inline-flex items-center text-sm font-medium text-white bg-slate-800 hover:bg-slate-900 transition-colors px-4 py-2 rounded-xl shadow-sm"
                    >
                        <Edit2 className="mr-2 h-4 w-4 text-slate-300" /> Edit Profile
                    </button>
                )}
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative">

                {/* Header Banner */}
                <div className="h-48 bg-gradient-to-r from-primary-500 to-primary-700 w-full relative">
                    {/* Abstract decoration */}
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
                </div>

                <div className="px-8 pb-8 flex flex-col items-center sm:items-start sm:flex-row relative">
                    {/* Profile Image container - Negative Margin bridges the banner */}
                    <div className="relative -mt-24 sm:-mt-20 flex-shrink-0 z-10 mb-4 sm:mb-0 sm:mr-8 flex flex-col items-center">
                        <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full border-8 border-white bg-slate-100 shadow-md flex items-center justify-center overflow-hidden">
                            {profile.image ? (
                                <img src={profile.image} alt={profile.name} className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-16 h-16 text-slate-300" />
                            )}
                        </div>
                    </div>

                    {/* Profile Data Layout */}
                    <div className="flex-1 mt-4 sm:mt-6 text-center sm:text-left">
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">{profile.name}</h1>

                        <div className="mt-4 text-slate-600 text-lg leading-relaxed max-w-2xl bg-slate-50 rounded-2xl p-5 border border-slate-100">
                            {profile.bio || "No biography information provided yet."}
                        </div>

                        {/* Contact Grid */}
                        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                            {(profile.phone || profile.email) ? (
                                <>
                                    {profile.phone && (
                                        <div className="flex items-center space-x-3 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                                            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                                                <Phone className="h-5 w-5" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">Phone</span>
                                                <span className="font-medium text-slate-700">{profile.phone}</span>
                                            </div>
                                        </div>
                                    )}

                                    {profile.email && (
                                        <div className="flex items-center space-x-3 p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                                            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                                                <Mail className="h-5 w-5" />
                                            </div>
                                            <div className="flex flex-col truncate">
                                                <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">Email</span>
                                                <a href={`mailto:${profile.email}`} className="font-medium text-blue-600 hover:underline truncate">
                                                    {profile.email}
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="col-span-2 text-sm text-slate-400 italic">No contact information available.</div>
                            )}
                        </div>

                        {/* Social Links Section */}
                        {(profile.facebook || profile.twitter || profile.instagram || profile.linkedin) && (
                            <div className="mt-10 pt-8 border-t border-slate-100">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">Connect on Social</h3>
                                <div className="flex flex-wrap gap-4 justify-center sm:justify-start">
                                    <SocialLink url={profile.facebook} icon={Facebook} colorClass="text-[#1877F2]" />
                                    <SocialLink url={profile.instagram} icon={Instagram} colorClass="text-[#E4405F]" />
                                    <SocialLink url={profile.twitter} icon={Twitter} colorClass="text-[#1DA1F2]" />
                                    <SocialLink url={profile.linkedin} icon={Linkedin} colorClass="text-[#0A66C2]" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {isEditing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={handleCancelEdit} />
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl relative z-10 animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col overflow-hidden">

                        <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50 flex-shrink-0">
                            <h3 className="text-xl font-bold text-slate-800">Edit Profile</h3>
                            <button onClick={handleCancelEdit} className="text-slate-400 hover:text-slate-600 bg-white p-2 rounded-full border border-slate-200 transition-colors">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto">
                            <form id="edit-profile-form" onSubmit={handleSave} className="space-y-6">

                                {/* Photo Upload Section */}
                                <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 pb-6 border-b border-slate-100">
                                    <div className="w-28 h-28 rounded-full bg-slate-100 border-4 border-white shadow-md flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
                                        {formData.image ? (
                                            <>
                                                <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Upload className="h-6 w-6 text-white" />
                                                </div>
                                            </>
                                        ) : (
                                            <User className="h-10 w-10 text-slate-300" />
                                        )}
                                    </div>
                                    <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
                                        <h4 className="font-semibold text-slate-800 mb-1">Profile Photo</h4>
                                        <p className="text-xs text-slate-500 mb-3 max-w-xs">Upload a clear square image for the best appearance.</p>
                                        <label className={`cursor-pointer inline-flex items-center space-x-2 bg-white px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-all shadow-sm ${uploadingPhoto ? 'opacity-50 pointer-events-none' : ''}`}>
                                            {uploadingPhoto ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                            <span>{uploadingPhoto ? 'Uploading...' : 'Change Photo'}</span>
                                            <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} disabled={uploadingPhoto} />
                                        </label>
                                    </div>
                                </div>

                                {/* Primary Data */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                        <input type="text" required value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800/20 focus:border-slate-800 outline-none transition-all text-slate-800 font-medium" />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                        <div className="relative">
                                            <Phone className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                                            <input type="tel" value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800/20 focus:border-slate-800 outline-none transition-all" placeholder="+91..." />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                                            <input type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full pl-10 pr-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800/20 focus:border-slate-800 outline-none transition-all" placeholder="example@email.com" />
                                        </div>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Biography</label>
                                        <textarea rows="4" value={formData.bio || ''} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} className="w-full px-4 py-3 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800/20 focus:border-slate-800 outline-none transition-all resize-none" placeholder="Tell us about this person..." />
                                    </div>

                                    {/* Social Media Section */}
                                    <div className="md:col-span-2 pt-6 border-t border-slate-100">
                                        <h4 className="font-semibold text-slate-800 mb-4 flex items-center">
                                            Social Networks <span className="ml-2 px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-slate-100 text-slate-500">Optional</span>
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <Facebook className="h-4 w-4 text-slate-400 group-focus-within:text-[#1877F2] transition-colors" />
                                                </div>
                                                <input type="url" value={formData.facebook || ''} onChange={(e) => setFormData({ ...formData, facebook: e.target.value })} className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#1877F2]/50 focus:ring-2 focus:ring-[#1877F2]/20 text-sm transition-all" placeholder="Facebook Profile URL" />
                                            </div>

                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <Instagram className="h-4 w-4 text-slate-400 group-focus-within:text-[#E4405F] transition-colors" />
                                                </div>
                                                <input type="url" value={formData.instagram || ''} onChange={(e) => setFormData({ ...formData, instagram: e.target.value })} className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#E4405F]/50 focus:ring-2 focus:ring-[#E4405F]/20 text-sm transition-all" placeholder="Instagram Profile URL" />
                                            </div>

                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <Twitter className="h-4 w-4 text-slate-400 group-focus-within:text-[#1DA1F2] transition-colors" />
                                                </div>
                                                <input type="url" value={formData.twitter || ''} onChange={(e) => setFormData({ ...formData, twitter: e.target.value })} className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#1DA1F2]/50 focus:ring-2 focus:ring-[#1DA1F2]/20 text-sm transition-all" placeholder="Twitter Profile URL" />
                                            </div>

                                            <div className="relative group">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <Linkedin className="h-4 w-4 text-slate-400 group-focus-within:text-[#0A66C2] transition-colors" />
                                                </div>
                                                <input type="url" value={formData.linkedin || ''} onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })} className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:border-[#0A66C2]/50 focus:ring-2 focus:ring-[#0A66C2]/20 text-sm transition-all" placeholder="LinkedIn Profile URL" />
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </form>
                        </div>

                        <div className="flex justify-end gap-3 p-6 border-t border-slate-100 bg-slate-50/50 flex-shrink-0">
                            <button type="button" onClick={handleCancelEdit} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors">
                                Cancel
                            </button>
                            <button type="submit" form="edit-profile-form" className="flex items-center space-x-2 px-6 py-2.5 bg-slate-800 text-white font-medium rounded-xl hover:bg-slate-900 shadow-sm transition-all focus:ring-2 focus:ring-offset-2 focus:ring-slate-800">
                                <Check className="h-4 w-4" />
                                <span>Save Profile</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;
