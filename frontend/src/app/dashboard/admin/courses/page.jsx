"use client";

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { BookOpen, Plus, Pencil, Trash2, Search, X } from 'lucide-react';

export default function ManageCourses() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    
    // Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        code: ''
    });

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const res = await api.get('/admin/courses');
            setCourses(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        setQuery(e.target.value);
    };

    const filteredCourses = courses.filter(course => 
        course.name.toLowerCase().includes(query.toLowerCase()) || 
        course.code.toLowerCase().includes(query.toLowerCase())
    );

    // CRUD
    const handleAddClick = () => {
        setEditingCourse(null);
        setFormData({ name: '', code: '' });
        setIsModalOpen(true);
    };

    const handleEditClick = (course) => {
        setEditingCourse(course);
        setFormData({ 
            name: course.name, 
            code: course.code
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this course?')) return;
        try {
            await api.delete(`/admin/courses/${id}`);
            fetchCourses();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to delete");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCourse) {
                await api.put(`/admin/courses/${editingCourse.id}`, formData);
            } else {
                await api.post('/admin/courses', formData);
            }
            setIsModalOpen(false);
            fetchCourses();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save");
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <Breadcrumb />
            
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                        <BookOpen className="w-8 h-8 text-teal-600" />
                        Manage Courses
                    </h1>
                    <p className="text-gray-500 mt-1">Update the academic curriculum catalog.</p>
                </div>
                <Button onClick={handleAddClick} className="bg-teal-600 hover:bg-teal-700 flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add Course
                </Button>
            </div>

            <Card className="p-4 mb-8 bg-white/50 backdrop-blur border border-teal-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                        type="text" 
                        placeholder="Search courses..." 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                        value={query}
                        onChange={handleSearch}
                    />
                </div>
            </Card>

            <Card className="overflow-hidden border-0 shadow-lg">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="p-4 font-semibold text-gray-600">Course Code</th>
                                <th className="p-4 font-semibold text-gray-600">Course Name</th>
                                <th className="p-4 font-semibold text-gray-600 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="3" className="p-8 text-center text-gray-500">Loading...</td></tr>
                            ) : filteredCourses.map((course) => (
                                <tr key={course.id} className="border-b border-gray-50 hover:bg-teal-50/20 transition-colors">
                                    <td className="p-4 font-mono text-teal-700 font-medium">{course.code}</td>
                                    <td className="p-4 text-gray-900 font-medium">{course.name}</td>
                                    <td className="p-4 text-right space-x-2">
                                        <button onClick={() => handleEditClick(course)} className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg">
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => handleDelete(course.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingCourse ? 'Edit Course' : 'Add Course'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course Code</label>
                                <input 
                                    required 
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none font-mono"
                                    value={formData.code}
                                    placeholder="e.g. CS101"
                                    onChange={e => setFormData({...formData, code: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
                                <input 
                                    required 
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
                                    {editingCourse ? 'Save Changes' : 'Create Course'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
