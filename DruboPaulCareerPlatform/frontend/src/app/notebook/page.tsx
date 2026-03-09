'use client';

import { useEffect, useState } from 'react';
import { Note, NoteCreate } from '../../types';
import { NoteService } from '../../services/universityService';
import { Lock, Unlock, Trash } from 'lucide-react';

export default function NotebookPage() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [newNote, setNewNote] = useState<NoteCreate>({ title: '', content: '', is_sensitive: false, tags: '' });
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        NoteService.getAll().then(setNotes);
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        const created = await NoteService.create(newNote);
        setNotes([created, ...notes]);
        setShowForm(false);
        setNewNote({ title: '', content: '', is_sensitive: false, tags: '' });
    };

    const handleDelete = async (id: number) => {
        if (confirm('Delete note?')) {
            await NoteService.delete(id);
            setNotes(notes.filter(n => n.id !== id));
        }
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Notebook</h1>
                <button onClick={() => setShowForm(!showForm)} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
                    Write Note
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleCreate} className="bg-white p-6 rounded shadow mb-6 space-y-4">
                    <input required placeholder="Note Title" className="w-full p-2 border rounded" value={newNote.title} onChange={e => setNewNote({ ...newNote, title: e.target.value })} />
                    <textarea required rows={4} placeholder="Content..." className="w-full p-2 border rounded" value={newNote.content} onChange={e => setNewNote({ ...newNote, content: e.target.value })} />
                    <input placeholder="Tags (comma separated)" className="w-full p-2 border rounded" value={newNote.tags} onChange={e => setNewNote({ ...newNote, tags: e.target.value })} />
                    <div className="flex items-center">
                        <input type="checkbox" id="sensitive" checked={newNote.is_sensitive} onChange={e => setNewNote({ ...newNote, is_sensitive: e.target.checked })} className="mr-2" />
                        <label htmlFor="sensitive" className="text-sm text-gray-700 flex items-center">
                            {newNote.is_sensitive ? <Lock className="h-4 w-4 mr-1 text-red-500" /> : <Unlock className="h-4 w-4 mr-1" />}
                            Contains Sensitive Info (Password/PIN)
                        </label>
                    </div>
                    <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded">Save Note</button>
                </form>
            )}

            <div className="space-y-4">
                {notes.map(note => (
                    <div key={note.id} className={`p-4 rounded-lg border ${note.is_sensitive ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'}`}>
                        <div className="flex justify-between items-start">
                            <h3 className="font-bold text-lg flex items-center">
                                {note.is_sensitive && <Lock className="h-4 w-4 mr-2 text-red-500" />}
                                {note.title}
                            </h3>
                            <button onClick={() => handleDelete(note.id)} className="text-[var(--text-secondary)] hover:text-red-500"><Trash className="h-4 w-4" /></button>
                        </div>
                        <div className="mt-2 text-gray-700 whitespace-pre-wrap">{note.content}</div>
                        {note.tags && (
                            <div className="mt-3 flex gap-2">
                                {note.tags.split(',').map(tag => (
                                    <span key={tag} className="bg-gray-200 px-2 py-0.5 rounded text-xs text-gray-700">{tag.trim()}</span>
                                ))}
                            </div>
                        )}
                        <div className="mt-2 text-xs text-[var(--text-secondary)] text-right">
                            {new Date(note.created_at).toLocaleDateString()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
