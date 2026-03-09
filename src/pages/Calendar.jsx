import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { X, Trash2, Edit2, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { events as initialEvents } from '../data/eventsData';

const Calendar = () => {
    const [eventsData, setEventsData] = useState(() => {
        const stored = localStorage.getItem("calendarEvents");
        if (stored) {
            return JSON.parse(stored);
        }
        // Ensure all initial events have an ID
        return initialEvents.map((ev, index) => ({
            ...ev,
            id: ev.id || `init-${index}`
        }));
    });

    // Modal states for Calendar Events
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // Modal states for Family Members
    const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
    const [editingMemberId, setEditingMemberId] = useState(null);

    const [membersData, setMembersData] = useState(() => {
        const stored = localStorage.getItem("familyMembers");
        if (stored) {
            return JSON.parse(stored);
        }
        return initialEvents.filter(e => e.type === 'birthday' || e.type === 'anniversary').map((ev, index) => ({
            id: ev.id || `mem-${index}`,
            name: ev.name,
            birthday: ev.type === 'birthday' ? ev.date : null,
            anniversary: ev.type === 'anniversary' ? ev.date : null
        }));
    });

    const [memberFormData, setMemberFormData] = useState({
        name: '',
        birthday: '',
        anniversary: ''
    });

    const [formData, setFormData] = useState({
        name: '',
        type: 'birthday',
        date: ''
    });

    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : null;
    const isAdmin = user && user.role === "Family Admin";

    useEffect(() => {
        localStorage.setItem("calendarEvents", JSON.stringify(eventsData));
    }, [eventsData]);

    useEffect(() => {
        localStorage.setItem("familyMembers", JSON.stringify(membersData));
    }, [membersData]);

    const handleDateClick = (arg) => {
        if (!isAdmin) return; // Only admin can add events
        setEditingId(null);
        setFormData({
            name: '',
            type: 'event',
            date: arg.dateStr
        });
        setIsModalOpen(true);
    };

    const handleEventClick = (clickInfo) => {
        if (!isAdmin) return; // Only admin can edit events
        const eventId = clickInfo.event.extendedProps.originalId;
        const targetEvent = eventsData.find(e => e.id === eventId);

        if (targetEvent) {
            setEditingId(eventId);
            setFormData({
                name: targetEvent.name,
                type: targetEvent.type,
                date: targetEvent.date
            });
            setIsModalOpen(true);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.date) return;

        if (editingId) {
            setEventsData(eventsData.map(ev =>
                ev.id === editingId ? { ...ev, ...formData } : ev
            ));
        } else {
            const newEvent = {
                id: `evt-${Date.now()}`,
                ...formData
            };
            setEventsData([...eventsData, newEvent]);
        }
        handleCloseModal();
    };

    const handleDelete = () => {
        if (editingId && window.confirm("Are you sure you want to delete this event?")) {
            setEventsData(eventsData.filter(ev => ev.id !== editingId));
            handleCloseModal();
        }
    };

    // --- Member Functions ---
    const handleOpenMemberModal = (memberToEdit = null) => {
        if (memberToEdit) {
            setEditingMemberId(memberToEdit.id);
            setMemberFormData({
                name: memberToEdit.name,
                birthday: memberToEdit.birthday || '',
                anniversary: memberToEdit.anniversary || ''
            });
        } else {
            setEditingMemberId(null);
            setMemberFormData({
                name: '',
                birthday: '',
                anniversary: ''
            });
        }
        setIsMemberModalOpen(true);
    };

    const handleCloseMemberModal = () => {
        setIsMemberModalOpen(false);
        setEditingMemberId(null);
    };

    const handleMemberSubmit = (e) => {
        e.preventDefault();
        if (!memberFormData.name || !memberFormData.birthday) return;

        if (editingMemberId) {
            setMembersData(membersData.map(m =>
                m.id === editingMemberId ? { ...m, ...memberFormData } : m
            ));
        } else {
            const newMember = {
                id: `mem-${Date.now()}`,
                ...memberFormData
            };
            setMembersData([...membersData, newMember]);
        }
        handleCloseMemberModal();
    };

    const handleMemberDelete = (id) => {
        if (window.confirm("Are you sure you want to delete this family member?")) {
            setMembersData(membersData.filter(m => m.id !== id));
        }
    };

    const getEventColor = (type) => {
        switch (type) {
            case 'birthday': return '#10b981'; // Green (emerald-500)
            case 'anniversary': return '#ec4899'; // Pink (pink-500)
            default: return '#3b82f6'; // Blue (blue-500)
        }
    };

    const formatDateDisplay = (dateString, showYear = true) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return showYear
            ? `${date.toLocaleString('default', { month: 'long' })} ${date.getDate().toString().padStart(2, '0')}, ${date.getFullYear()}`
            : `${date.toLocaleString('default', { month: 'long' })} ${date.getDate().toString().padStart(2, '0')}`;
    };

    // Separate members that have anniversaries and birthdays for display
    const membersWithAnniversary = membersData.filter(m => m.anniversary);
    const membersWithBirthday = membersData.filter(m => m.birthday);

    // Compute Next Birthday
    const getNextMemberBirthdayId = (members) => {
        if (!members || members.length === 0) return null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const currentYear = today.getFullYear();

        const upcoming = members.map(m => {
            let nextDate = new Date(m.birthday);
            nextDate.setFullYear(currentYear);
            if (nextDate < today) {
                nextDate.setFullYear(currentYear + 1);
            }
            return { id: m.id, nextDate };
        }).sort((a, b) => a.nextDate.getTime() - b.nextDate.getTime());

        return upcoming[0]?.id;
    };
    const nextBirthdayId = getNextMemberBirthdayId(membersWithBirthday);

    // Transform eventsData for FullCalendar
    const calendarEvents = eventsData.map(ev => {
        // We match FullCalendar's recurring logic roughly if we wanted to, 
        // but for now, since they might be specific dates, we just map them directly.
        // The previous implementation showed birthdays every year if we wanted, 
        // but with dayGridMonth standard events we typically just provide the explicit date strings.
        // For birthdays/anniversaries from 1960s, they wouldn't show on 2026.
        // Let's create recurring entries for the current year, next year, and previous year so they render properly.

        let mappedEvents = [];
        const baseDate = new Date(ev.date);
        const isRecurring = ev.type === 'birthday' || ev.type === 'anniversary';

        if (isRecurring) {
            const currentYear = new Date().getFullYear();
            // Generate for previous, current, and next year to ensure visibility on calendar
            [currentYear - 1, currentYear, currentYear + 1].forEach(year => {
                const recurrenceDate = new Date(ev.date);
                recurrenceDate.setFullYear(year);

                // Format directly to YYYY-MM-DD
                const formattedDate = recurrenceDate.toISOString().split('T')[0];

                mappedEvents.push({
                    id: `${ev.id}-${year}`,
                    title: ev.name,
                    date: formattedDate,
                    backgroundColor: getEventColor(ev.type),
                    borderColor: getEventColor(ev.type),
                    extendedProps: {
                        originalId: ev.id,
                        type: ev.type
                    }
                });
            });
        } else {
            // One-off event
            mappedEvents.push({
                id: ev.id,
                title: ev.name,
                date: ev.date,
                backgroundColor: getEventColor(ev.type),
                borderColor: getEventColor(ev.type),
                extendedProps: {
                    originalId: ev.id,
                    type: ev.type
                }
            });
        }

        return mappedEvents;
    }).flat();

    return (
        <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto pb-12">

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Makhanashim Calendar</h1>
                    <p className="text-slate-500">View and manage family birthdays, anniversaries, and events.</p>
                </div>
            </div>

            {/* Dashboard Container Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* LEFT SIDE: Interactive Calendar */}
                <div className="lg:col-span-2 bg-white shadow-lg rounded-xl p-4 sm:p-6 border border-slate-100">
                    <div className="calendar-container">
                        <style suppressHydrationWarning>
                            {`
                        .fc-theme-standard .fc-scrollgrid { border-color: #f1f5f9; border-radius: 0.5rem; overflow: hidden; }
                        .fc-theme-standard td, .fc-theme-standard th { border-color: #f1f5f9; }
                        .fc-col-header-cell { padding: 0.75rem 0 !important; background-color: #f8fafc; color: #64748b; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; border-bottom-width: 2px !important;}
                        .fc-daygrid-day { transition: background-color 0.2s; }
                        .fc-daygrid-day:hover { background-color: #f8fafc; cursor: ${isAdmin ? 'pointer' : 'default'}; }
                        .fc-daygrid-day-number { color: #475569; font-weight: 500; padding: 0.5rem !important; }
                        .fc-event { border-radius: 4px; padding: 2px 4px; margin-bottom: 2px; border: none; font-weight: 600; font-size: 0.75rem; cursor: ${isAdmin ? 'pointer' : 'default'}; opacity: 0.95; transition: opacity 0.2s, transform 0.2s; }
                        .fc-event:hover { opacity: 1; transform: scale(1.02); }
                        .fc-button-primary { background-color: #1e293b !important; border-color: #1e293b !important; text-transform: capitalize; font-weight: 500; border-radius: 0.5rem !important; }
                        .fc-button-primary:hover { background-color: #0f172a !important; border-color: #0f172a !important; }
                        .fc-button-active { background-color: #0f172a !important; border-color: #0f172a !important; }
                        .fc-toolbar-title { font-weight: 700 !important; color: #1e293b; font-size: 1.5rem !important; }
                        .fc-today-button { opacity: 0.9; }
                        .fc-day-today { background-color: #f0f9ff !important; }
                        @media (max-width: 640px) {
                            .fc-toolbar { flex-direction: column; gap: 1rem; }
                            .fc-toolbar-title { font-size: 1.25rem !important; }
                        }
                        `}
                        </style>
                        <FullCalendar
                            plugins={[dayGridPlugin, interactionPlugin]}
                            initialView="dayGridMonth"
                            events={calendarEvents}
                            dateClick={handleDateClick}
                            eventClick={handleEventClick}
                            headerToolbar={{
                                left: 'prev,next today',
                                center: 'title',
                                right: 'dayGridMonth'
                            }}
                            height="auto"
                            dayMaxEvents={true}
                        />
                    </div>
                </div>

                {/* RIGHT SIDE: Birthday/Anniversary Sidebar */}
                <div className="lg:col-span-1 bg-white rounded-xl shadow-lg p-6 flex flex-col max-h-[500px] border border-slate-100 relative">

                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-slate-800">Family Members</h2>
                        {isAdmin && (
                            <button
                                onClick={() => handleOpenMemberModal()}
                                className="flex items-center space-x-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Add Member</span>
                            </button>
                        )}
                    </div>

                    <div className="overflow-y-auto pr-2 flex-1 space-y-6">

                        {/* Anniversaries Section */}
                        {membersWithAnniversary.length > 0 && (
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 border-b border-slate-100 pb-1">Anniversaries</h3>
                                <div className="space-y-1">
                                    {membersWithAnniversary.map(m => (
                                        <div key={`ann-${m.id}`} className="group flex items-center justify-between py-2.5 px-2 hover:bg-slate-50 rounded-lg transition-colors border-b border-slate-100/50 last:border-b-0">
                                            <div>
                                                <p className="font-bold text-slate-800 flex items-center text-sm">
                                                    <span className="mr-2">💍</span> {m.name}
                                                </p>
                                                <p className="text-xs font-semibold text-slate-500 mt-0.5 ml-6">{formatDateDisplay(m.anniversary)}</p>
                                            </div>
                                            {isAdmin && (
                                                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1">
                                                    <button onClick={() => handleOpenMemberModal(m)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-md">
                                                        <Edit2 className="h-3 w-3" />
                                                    </button>
                                                    <button onClick={() => handleMemberDelete(m.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md">
                                                        <Trash2 className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Birthdays Section */}
                        <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 border-b border-slate-100 pb-1">Birthdays</h3>
                            <div className="space-y-1">
                                {membersWithBirthday.length > 0 ? (
                                    membersWithBirthday.map(m => {
                                        const isNext = m.id === nextBirthdayId;
                                        return (
                                            <div
                                                key={`bday-${m.id}`}
                                                className={`group flex items-center justify-between py-2.5 px-2 transition-colors border-b border-slate-100/50 last:border-b-0 ${isNext ? 'bg-green-50 border-l-4 border-green-500 rounded-r-lg' : 'hover:bg-slate-50 rounded-lg'}`}
                                            >
                                                <div>
                                                    <p className="font-bold text-slate-800 flex items-center text-sm">
                                                        <span className="mr-2">🎂</span> {m.name}
                                                    </p>
                                                    <p className="text-xs font-semibold text-slate-500 mt-0.5 ml-6">{formatDateDisplay(m.birthday)}</p>
                                                </div>
                                                {isAdmin && (
                                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1">
                                                        <button onClick={() => handleOpenMemberModal(m)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-md">
                                                            <Edit2 className="h-3 w-3" />
                                                        </button>
                                                        <button onClick={() => handleMemberDelete(m.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md">
                                                            <Trash2 className="h-3 w-3" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="text-slate-400 text-sm py-2">No birthdays found.</p>
                                )}
                            </div>
                        </div>

                    </div>
                </div>

            </div>

            {/* Unified Add/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={handleCloseModal} />
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50 rounded-t-3xl">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center">
                                {editingId ? <Edit2 className="h-5 w-5 mr-2 text-primary-600" /> : <Plus className="h-5 w-5 mr-2 text-primary-600" />}
                                {editingId ? 'Edit Event' : 'New Event'}
                            </h3>
                            <button onClick={handleCloseModal} className="text-slate-400 bg-white p-2 rounded-full border border-slate-200 hover:text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Event Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-colors"
                                    placeholder="e.g. Family Gathering"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Event Type</label>
                                <select
                                    value={formData.type}
                                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-colors appearance-none cursor-pointer"
                                >
                                    <option value="birthday">🎂 Birthday</option>
                                    <option value="anniversary">💍 Anniversary</option>
                                    <option value="event">📅 Event</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date</label>
                                <input
                                    type="date"
                                    required
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-colors"
                                />
                            </div>

                            <div className="flex justify-between items-center pt-4 mt-6 border-t border-slate-100">
                                {editingId ? (
                                    <button
                                        type="button"
                                        onClick={handleDelete}
                                        className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition-colors font-semibold flex items-center space-x-1"
                                    >
                                        <Trash2 className="h-4 w-4 mr-1" />
                                        Delete
                                    </button>
                                ) : (
                                    <div />
                                )}

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="px-5 py-2.5 text-slate-600 font-semibold bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl shadow-sm transition-all"
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Family Member Add/Edit Modal */}
            {isMemberModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={handleCloseMemberModal} />
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm relative z-10 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50/50 rounded-t-3xl">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center">
                                {editingMemberId ? <Edit2 className="h-5 w-5 mr-2 text-green-600" /> : <Plus className="h-5 w-5 mr-2 text-green-600" />}
                                {editingMemberId ? 'Edit Member' : 'Add Member'}
                            </h3>
                            <button onClick={handleCloseMemberModal} className="text-slate-400 bg-white p-2 rounded-full border border-slate-200 hover:text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleMemberSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Name</label>
                                <input
                                    type="text"
                                    required
                                    value={memberFormData.name}
                                    onChange={(e) => setMemberFormData({ ...memberFormData, name: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-colors"
                                    placeholder="e.g. John Doe"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Birthday Date</label>
                                <input
                                    type="date"
                                    required
                                    value={memberFormData.birthday}
                                    onChange={(e) => setMemberFormData({ ...memberFormData, birthday: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-colors"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                    Anniversary Date <span className="text-slate-400 font-normal ml-1">(Optional)</span>
                                </label>
                                <input
                                    type="date"
                                    value={memberFormData.anniversary}
                                    onChange={(e) => setMemberFormData({ ...memberFormData, anniversary: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-colors"
                                />
                            </div>

                            <div className="flex justify-end items-center pt-4 mt-6 border-t border-slate-100 gap-2">
                                <button
                                    type="button"
                                    onClick={handleCloseMemberModal}
                                    className="px-5 py-2.5 text-slate-600 font-semibold bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl shadow-sm transition-all shadow-green-600/20"
                                >
                                    Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Calendar;
