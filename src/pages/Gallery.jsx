import React, { useState, useEffect, useRef } from 'react';
import {
    Upload, Trash2, X, ChevronLeft, ChevronRight,
    Download, Loader2, Camera, Filter, Plus
} from 'lucide-react';
import { storage } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import imageCompression from 'browser-image-compression';

import gallery1 from "../assets/images/gallery1.jpeg";
import gallery2 from "../assets/images/gallery2.jpeg";
import gallery3 from "../assets/images/gallery3.jpeg";

// Local family photos from src/assets/gallery/
import familyPhoto1 from "../assets/gallery/WhatsApp Image 2026-03-07 at 15.05.37.jpeg";
import familyPhoto2 from "../assets/gallery/WhatsApp Image 2026-03-07 at 15.05.37 (1).jpeg";
import familyPhoto3 from "../assets/gallery/WhatsApp Image 2026-03-07 at 13.53.07.jpeg";
import familyPhoto4 from "../assets/gallery/0FF7BD6C-3BD8-4016-91AA-F950EDF81EFF.jpeg";

const CATEGORIES = ['All', 'Family', 'Outing', 'Events', 'Festivals', 'Memories'];

// Bump this number whenever initialPhotos change — forces localStorage to refresh automatically
const GALLERY_VERSION = 3;

const initialPhotos = [
    { id: 1, url: gallery1, category: 'Family', date: '2024-06-12T10:00:00.000Z', path: null },
    { id: 2, url: gallery2, category: 'Family', date: '2024-09-27T10:00:00.000Z', path: null },
    { id: 3, url: gallery3, category: 'Family', date: '2024-12-21T10:00:00.000Z', path: null },
    // Local family photos from src/assets/gallery/
    { id: 'f1', url: familyPhoto1, category: 'Family', date: '2026-03-07T15:05:37.000Z', path: null },
    { id: 'f2', url: familyPhoto2, category: 'Family', date: '2026-03-07T15:05:38.000Z', path: null },
    { id: 'f3', url: familyPhoto3, category: 'Family', date: '2026-03-07T13:53:07.000Z', path: null },
    { id: 'f4', url: familyPhoto4, category: 'Family', date: '2026-03-07T12:00:00.000Z', path: null },
];

// Group photos by relative date label
const groupByDate = (photos) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const groups = {};
    [...photos].sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(photo => {
        const d = new Date(photo.date);
        d.setHours(0, 0, 0, 0);
        let label;
        if (d.getTime() === today.getTime()) label = 'Today';
        else if (d.getTime() === yesterday.getTime()) label = 'Yesterday';
        else label = new Date(photo.date).toLocaleString('default', { month: 'long', year: 'numeric' });

        if (!groups[label]) groups[label] = [];
        groups[label].push(photo);
    });
    return groups;
};

const Gallery = () => {
    const [photos, setPhotos] = useState(() => {
        // Auto-refresh if gallery version has changed
        const storedVersion = parseInt(localStorage.getItem('galleryVersion') || '0', 10);
        if (storedVersion < GALLERY_VERSION) {
            // Merge: keep any user-uploaded photos (those with a Firebase path), prepend new initial photos
            const stored = localStorage.getItem('galleryPhotos');
            const uploaded = stored
                ? JSON.parse(stored).filter(p => p.path !== null)
                : [];
            const merged = [...initialPhotos, ...uploaded];
            localStorage.setItem('galleryPhotos', JSON.stringify(merged));
            localStorage.setItem('galleryVersion', String(GALLERY_VERSION));
            return merged;
        }
        const stored = localStorage.getItem('galleryPhotos');
        if (stored) {
            try { return JSON.parse(stored); } catch { return initialPhotos; }
        }
        return initialPhotos;
    });

    const [activeCategory, setActiveCategory] = useState('All');
    const [selectedPhoto, setSelectedPhoto] = useState(null); // full photo object
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadCategory, setUploadCategory] = useState('Family');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const fileInputRef = useRef(null);

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;
    const isAdmin = user && user.role === 'Family Admin';

    const savePhotos = (newPhotos) => {
        setPhotos(newPhotos);
        localStorage.setItem('galleryPhotos', JSON.stringify(newPhotos));
    };

    // Filtered photos
    const filtered = activeCategory === 'All'
        ? photos
        : photos.filter(p => p.category === activeCategory);

    const grouped = groupByDate(filtered);

    // Flat ordered list for prev/next navigation
    const flatFiltered = Object.values(grouped).flat();

    // Upload
    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        setUploadProgress(0);

        try {
            const compressed = await imageCompression(file, {
                maxSizeMB: 0.5,
                maxWidthOrHeight: 1920,
                useWebWorker: true,
                onProgress: (p) => setUploadProgress(Math.round(p / 2))
            });

            const timestamp = Date.now();
            const storagePath = `gallery/${uploadCategory}/${timestamp}_${compressed.name}`;
            const storageRef = ref(storage, storagePath);
            const uploadTask = uploadBytesResumable(storageRef, compressed);

            uploadTask.on(
                'state_changed',
                (snapshot) => {
                    const progress = 50 + Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 50);
                    setUploadProgress(progress);
                },
                (error) => {
                    alert('Upload failed: ' + error.message);
                    setUploading(false);
                },
                async () => {
                    const url = await getDownloadURL(uploadTask.snapshot.ref);
                    const newPhoto = {
                        id: timestamp,
                        url,
                        category: uploadCategory,
                        date: new Date().toISOString(),
                        path: storagePath
                    };
                    savePhotos([newPhoto, ...photos]);
                    setUploading(false);
                    setUploadProgress(0);
                    setShowUploadModal(false);
                    e.target.value = '';
                }
            );
        } catch (err) {
            alert('Upload failed: ' + err.message);
            setUploading(false);
        }
    };

    // Delete
    const confirmDelete = async () => {
        if (!deleteTarget) return;
        if (deleteTarget.path) {
            try { await deleteObject(ref(storage, deleteTarget.path)); } catch { }
        }
        const updated = photos.filter(p => p.id !== deleteTarget.id);
        savePhotos(updated);
        if (selectedPhoto?.id === deleteTarget.id) setSelectedPhoto(null);
        setDeleteTarget(null);
    };

    // Navigation in fullscreen viewer
    const navigate = (dir) => {
        const idx = flatFiltered.findIndex(p => p.id === selectedPhoto.id);
        const next = flatFiltered[(idx + dir + flatFiltered.length) % flatFiltered.length];
        setSelectedPhoto(next);
    };

    // Keyboard navigation
    useEffect(() => {
        const onKey = (e) => {
            if (!selectedPhoto) return;
            if (e.key === 'ArrowRight') navigate(1);
            if (e.key === 'ArrowLeft') navigate(-1);
            if (e.key === 'Escape') setSelectedPhoto(null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [selectedPhoto, flatFiltered]);

    return (
        <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6 animate-in fade-in duration-500">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
                        <Camera className="h-8 w-8 text-primary-500" />
                        Makhanashim Gallery
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        {photos.length} photo{photos.length !== 1 ? 's' : ''} · {CATEGORIES.length - 1} categories
                    </p>
                </div>

                {isAdmin && (
                    <button
                        onClick={() => setShowUploadModal(true)}
                        className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-sm shadow-primary-500/20 transition-all hover:scale-[1.02]"
                    >
                        <Plus className="h-5 w-5" />
                        Upload Photo
                    </button>
                )}
            </div>

            {/* ── Category Filter Bar ── */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {CATEGORIES.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${activeCategory === cat
                            ? 'bg-primary-600 text-white shadow-sm shadow-primary-500/30'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* ── Upload Progress Banner ── */}
            {uploading && (
                <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 flex items-center gap-4">
                    <Loader2 className="h-5 w-5 text-primary-600 animate-spin flex-shrink-0" />
                    <div className="flex-1">
                        <p className="text-primary-800 font-semibold text-sm">
                            {uploadProgress < 50 ? 'Compressing image…' : 'Uploading to Firebase…'}
                        </p>
                        <div className="w-full bg-primary-100 rounded-full h-1.5 mt-2">
                            <div
                                className="bg-primary-600 h-1.5 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                            />
                        </div>
                    </div>
                    <span className="text-primary-700 font-bold text-sm">{uploadProgress}%</span>
                </div>
            )}

            {/* ── Timeline + Photo Grid ── */}
            {Object.keys(grouped).length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                    <Camera className="h-12 w-12 text-slate-300 mb-4" />
                    <p className="text-lg font-medium text-slate-500">No photos here yet.</p>
                    {isAdmin && <p className="text-sm mt-1">Click "Upload Photo" to add the first one.</p>}
                </div>
            ) : (
                Object.entries(grouped).map(([dateLabel, groupPhotos]) => (
                    <div key={dateLabel}>
                        {/* Date Header */}
                        <h2 className="text-base font-bold text-slate-500 uppercase tracking-wider mb-3 pb-2 border-b border-slate-100">
                            {dateLabel}
                        </h2>

                        {/* Photo Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-8">
                            {groupPhotos.map(photo => (
                                <div
                                    key={photo.id}
                                    className="group aspect-square relative overflow-hidden rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer bg-slate-100"
                                    onClick={() => setSelectedPhoto(photo)}
                                >
                                    <img
                                        src={photo.url}
                                        alt={photo.category}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        loading="lazy"
                                    />

                                    {/* Category Badge */}
                                    <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span className="bg-black/50 backdrop-blur text-white text-xs font-semibold px-2 py-1 rounded-full">
                                            {photo.category}
                                        </span>
                                    </div>

                                    {/* Action Overlay */}
                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-end p-3 gap-2">
                                        {isAdmin && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setDeleteTarget(photo); }}
                                                className="p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-full backdrop-blur-sm transition shadow-lg"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}

            {/* ── Fullscreen Viewer ── */}
            {selectedPhoto && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm"
                    onClick={() => setSelectedPhoto(null)}
                >
                    {/* Top Bar */}
                    <div className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex justify-between items-center z-[60] bg-gradient-to-b from-black/70 to-transparent">
                        <div className="flex items-center gap-3">
                            <span className="bg-white/10 text-white text-sm font-semibold px-3 py-1 rounded-full">
                                {selectedPhoto.category}
                            </span>
                            <span className="text-white/50 text-sm">
                                {flatFiltered.findIndex(p => p.id === selectedPhoto.id) + 1} / {flatFiltered.length}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <a
                                href={selectedPhoto.url}
                                download={`Makhanashim-${selectedPhoto.category}-${selectedPhoto.id}.jpg`}
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition text-sm font-medium"
                            >
                                <Download className="h-4 w-4" />
                                Download
                            </a>
                            <button
                                onClick={() => setSelectedPhoto(null)}
                                className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-lg transition"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    {/* Prev */}
                    {flatFiltered.length > 1 && (
                        <button
                            onClick={(e) => { e.stopPropagation(); navigate(-1); }}
                            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 text-white/50 hover:text-white hover:scale-110 p-2 transition z-[60]"
                        >
                            <ChevronLeft className="h-10 w-10 sm:h-14 sm:w-14" />
                        </button>
                    )}

                    {/* Next */}
                    {flatFiltered.length > 1 && (
                        <button
                            onClick={(e) => { e.stopPropagation(); navigate(1); }}
                            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 text-white/50 hover:text-white hover:scale-110 p-2 transition z-[60]"
                        >
                            <ChevronRight className="h-10 w-10 sm:h-14 sm:w-14" />
                        </button>
                    )}

                    {/* Image */}
                    <div
                        className="max-w-[90vw] max-h-[85vh] group overflow-hidden rounded-lg"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <img
                            src={selectedPhoto.url}
                            alt={selectedPhoto.category}
                            className="max-w-[90vw] max-h-[85vh] object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                    </div>

                    {/* Bottom Date */}
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center pointer-events-none">
                        <span className="bg-black/50 backdrop-blur text-white/70 text-xs font-medium px-4 py-1.5 rounded-full">
                            {new Date(selectedPhoto.date).toLocaleDateString('default', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                    </div>
                </div>
            )}

            {/* ── Upload Modal ── */}
            {showUploadModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => !uploading && setShowUploadModal(false)} />
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 animate-in zoom-in-95 duration-200 overflow-hidden">
                        <div className="flex justify-between items-center p-6 border-b border-slate-100">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <Upload className="h-5 w-5 text-primary-500" />
                                Upload Photo
                            </h3>
                            {!uploading && (
                                <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition">
                                    <X className="h-5 w-5" />
                                </button>
                            )}
                        </div>

                        <div className="p-6 space-y-5">
                            {/* Category Picker */}
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
                                <div className="flex flex-wrap gap-2">
                                    {CATEGORIES.filter(c => c !== 'All').map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setUploadCategory(cat)}
                                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${uploadCategory === cat
                                                ? 'bg-primary-600 text-white shadow-sm'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Upload Area */}
                            {!uploading ? (
                                <label className="flex flex-col items-center justify-center p-8 bg-slate-50 hover:bg-slate-100 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer transition group">
                                    <div className="p-4 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform mb-3">
                                        <Upload className="h-8 w-8 text-primary-500" />
                                    </div>
                                    <span className="font-semibold text-slate-700">Click to choose a photo</span>
                                    <span className="text-sm text-slate-400 mt-1">Auto-compressed before upload</span>
                                    <input type="file" className="hidden" accept="image/*" onChange={handleUpload} ref={fileInputRef} />
                                </label>
                            ) : (
                                <div className="p-8 flex flex-col items-center gap-4">
                                    <Loader2 className="h-8 w-8 text-primary-500 animate-spin" />
                                    <div className="w-full">
                                        <p className="text-center text-sm font-semibold text-slate-700 mb-2">
                                            {uploadProgress < 50 ? `Compressing… ${uploadProgress}%` : `Uploading… ${uploadProgress}%`}
                                        </p>
                                        <div className="w-full bg-slate-100 rounded-full h-2">
                                            <div
                                                className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                                                style={{ width: `${uploadProgress}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Delete Confirmation Modal ── */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteTarget(null)} />
                    <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm relative z-10 animate-in zoom-in-95 duration-200 p-8 text-center">
                        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 className="h-7 w-7" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Delete Photo</h3>
                        <p className="text-slate-500 mb-8">This will permanently remove the photo. This cannot be undone.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteTarget(null)} className="flex-1 py-3 font-semibold bg-slate-100 hover:bg-slate-200 rounded-xl transition text-slate-700">
                                Cancel
                            </button>
                            <button onClick={confirmDelete} className="flex-1 py-3 font-semibold bg-red-500 hover:bg-red-600 text-white rounded-xl transition shadow-sm">
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Gallery;
