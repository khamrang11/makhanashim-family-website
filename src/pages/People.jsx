import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, User as UserIcon, X, Upload, Edit, Trash2, Loader2 } from 'lucide-react';
import { profilesData as initialProfiles } from '../data/profileData';
import { storage } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';

const People = () => {
    const [profiles, setProfiles] = useState(() => {
        const stored = localStorage.getItem("profiles");
        let allProfiles = initialProfiles;

        if (stored) {
            try {
                const saved = JSON.parse(stored);
                // Merge initial profiles with saved changes by name or id
                allProfiles = initialProfiles.map(def => {
                    const match = saved.find(s => s.name === def.name || s.id === def.id);
                    // Prioritize def for field structure, match for content
                    return match ? { ...def, ...match, photo: match.photo || match.image || def.photo } : def;
                });
                // Add any additional user-created profiles
                const initialNames = initialProfiles.map(p => p.name);
                const extraProfiles = saved.filter(s => !initialNames.includes(s.name));
                allProfiles = [...allProfiles, ...extraProfiles];
            } catch (err) {
                console.error("Error parsing stored profiles", err);
            }
        }

        // Apply name-based deduplication
        const uniqueProfiles = allProfiles.filter(
            (profile, index, self) => index === self.findIndex(p => p.name === profile.name)
        );

        return uniqueProfiles;
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '', photo: null, phone: '', email: '', bio: '',
        facebook: '', instagram: '', twitter: '', linkedin: ''
    });

    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : null;
    const isAdmin = user && user.role === "Family Admin";

    const handleOpenModal = (profileToEdit = null) => {
        if (profileToEdit) {
            setEditingId(profileToEdit.id);
            setFormData(profileToEdit);
        } else {
            setEditingId(null);
            setFormData({
                name: '', image: null, phone: '', email: '', bio: '',
                facebook: '', instagram: '', twitter: '', linkedin: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
        setFormData({
            name: '', image: null, phone: '', email: '', bio: '',
            facebook: '', instagram: '', twitter: '', linkedin: ''
        });
    };

    const handleDelete = (e, id) => {
        e.preventDefault();
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this profile?")) {
            const updatedProfiles = profiles.filter(p => p.id !== id);
            setProfiles(updatedProfiles);
            localStorage.setItem("profiles", JSON.stringify(updatedProfiles));
        }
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
                        setFormData(prev => ({ ...prev, photo: downloadURL }));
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

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name) return;

        let newProfiles;
        if (editingId) {
            newProfiles = profiles.map(p => p.id === editingId ? { ...formData, id: editingId } : p);
        } else {
            // Prevent future duplicates by name
            if (profiles.some(p => p.name.trim().toLowerCase() === formData.name.trim().toLowerCase())) {
                alert("A profile with this name already exists.");
                return;
            }
            const newProfile = { id: Date.now(), ...formData };
            newProfiles = [...profiles, newProfile];
        }

        const uniqueProfiles = newProfiles.filter(
            (profile, index, self) => index === self.findIndex(p => p.name === profile.name)
        );

        setProfiles(uniqueProfiles);
        try {
            localStorage.setItem("profiles", JSON.stringify(uniqueProfiles));
        } catch (error) {
            console.error("Error saving profile", error);
            alert("Storage limit exceeded! The profile image is too large. Please upload smaller images.");
        }
        handleCloseModal();
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">People</h1>
                    <p className="text-slate-500">Directory of all family members and known people.</p>
                </div>

                {/* Admin strict functionality - simulated */}
                {isAdmin && (
                    <button
                        onClick={() => handleOpenModal()}
                        className="flex items-center space-x-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-primary-700 transition-colors shadow-sm shadow-primary-500/20"
                    >
                        <UserPlus className="h-5 w-5" />
                        <span>Add Profile</span>
                    </button>
                )}
            </div>

            {/* Grid Layout of Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {profiles.map(profile => {
                    // Get initials for fallback (e.g., "John Doe" -> "JD")
                    const initials = profile.name
                        .split(' ')
                        .map(n => n[0])
                        .join('')
                        .toUpperCase();

                    return (
                        <div key={profile.id} className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center hover:shadow-xl transition-shadow duration-300">

                            {/* Profile Photo */}
                            <div className="w-24 h-24 rounded-full overflow-hidden shadow-sm bg-slate-100 flex items-center justify-center">
                                {profile.photo ? (
                                    <img src={profile.photo} alt={profile.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-xl">
                                        {initials}
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <h3 className="mt-4 font-semibold text-lg text-slate-800">{profile.name}</h3>

                            <p className="text-gray-500 text-center text-sm mt-1 line-clamp-2 min-h-[2.5rem]">
                                {profile.bio || "Family member profile"}
                            </p>

                            <div className="mt-3 text-sm text-slate-600 text-center space-y-1">
                                {profile.phone && <p>{profile.phone}</p>}
                                {profile.email && <p className="truncate">{profile.email}</p>}
                            </div>

                            {/* Social Links as requested */}
                            <div className="mt-4 flex gap-4 text-sm">
                                {profile.instagram && (
                                    <a href={profile.instagram} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">
                                        Instagram
                                    </a>
                                )}
                                {profile.facebook && (
                                    <a href={profile.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">
                                        Facebook
                                    </a>
                                )}
                            </div>

                            <Link
                                to={`/profile/${profile.id}`}
                                className="mt-5 w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 font-medium rounded-lg transition-colors text-center text-xs border border-slate-100"
                            >
                                View Detailed Profile
                            </Link>

                            {/* Admin Controls */}
                            {isAdmin && (
                                <div className="flex w-full space-x-2 mt-3 pt-3 border-t border-slate-100">
                                    <button
                                        onClick={(e) => { e.preventDefault(); handleOpenModal(profile); }}
                                        className="flex-1 flex justify-center items-center py-1.5 bg-white text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg text-xs border border-slate-200"
                                    >
                                        <Edit className="w-3.5 h-3.5 mr-1" /> Edit
                                    </button>
                                    <button
                                        onClick={(e) => { e.preventDefault(); handleDelete(e, profile.id); }}
                                        className="px-2 py-1.5 bg-white text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-200"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
                {profiles.length === 0 && (
                    <div className="col-span-full py-12 flex flex-col items-center justify-center text-slate-500 bg-white rounded-3xl border border-dashed border-slate-200">
                        <UserIcon className="h-12 w-12 text-slate-300 mb-3" />
                        <p className="text-lg font-medium">No profiles found</p>
                        <p className="text-sm">Click "Add Profile" to create one.</p>
                    </div>
                )}
            </div>

            {/* Add Profile Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={handleCloseModal} />
                    <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl relative z-10 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="flex justify-between items-center p-6 border-b border-slate-100 flex-shrink-0">
                            <h3 className="text-xl font-bold text-slate-800">{editingId ? 'Edit Profile' : 'Add New Profile'}</h3>
                            <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto w-full">
                            <form id="add-profile-form" onSubmit={handleSubmit} className="space-y-6">

                                {/* Photo Upload */}
                                <div className="flex flex-col items-center pb-4">
                                    <div className="w-24 h-24 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden mb-3">
                                        {formData.photo ? (
                                            <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <UserIcon className="h-8 w-8 text-slate-300" />
                                        )}
                                    </div>
                                    <label className={`cursor-pointer flex items-center space-x-2 bg-white px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm ${uploadingPhoto ? 'opacity-50 pointer-events-none' : ''}`}>
                                        {uploadingPhoto ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                        <span>{uploadingPhoto ? 'Uploading...' : 'Upload Image'}</span>
                                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} disabled={uploadingPhoto} />
                                    </label>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                        <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 outline-none" placeholder="e.g. John Doe" />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                                        <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 outline-none" placeholder="+91..." />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                        <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 outline-none" placeholder="example@email.com" />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Short Bio</label>
                                        <textarea rows="3" value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 outline-none resize-none" placeholder="Tell us about this person..." />
                                    </div>

                                    {/* Social Media Section */}
                                    <div className="md:col-span-2 pt-4 border-t border-slate-100">
                                        <h4 className="font-semibold text-slate-800 mb-4">Social Media Links (Optional)</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-slate-500 mb-1">Facebook URL</label>
                                                <input type="url" value={formData.facebook} onChange={(e) => setFormData({ ...formData, facebook: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none" placeholder="https://facebook.com/..." />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-slate-500 mb-1">Instagram URL</label>
                                                <input type="url" value={formData.instagram} onChange={(e) => setFormData({ ...formData, instagram: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none" placeholder="https://instagram.com/..." />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-slate-500 mb-1">Twitter URL</label>
                                                <input type="url" value={formData.twitter} onChange={(e) => setFormData({ ...formData, twitter: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none" placeholder="https://twitter.com/..." />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium text-slate-500 mb-1">LinkedIn URL</label>
                                                <input type="url" value={formData.linkedin} onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none" placeholder="https://linkedin.com/in/..." />
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </form>
                        </div>

                        <div className="flex justify-end gap-3 p-6 border-t border-slate-100 flex-shrink-0 bg-slate-50/50">
                            <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors">
                                Cancel
                            </button>
                            <button type="submit" form="add-profile-form" className="px-5 py-2 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 shadow-sm transition-all focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                                {editingId ? 'Save Changes' : 'Add Profile'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default People;
