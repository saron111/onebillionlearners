'use client';

import { useState } from 'react';
import { useAuth } from '@onebillionlearners/ui';
import { useRouter } from 'next/navigation';
import { container } from '@onebillionlearners/application';
import { CreatePackUseCase } from '@onebillionlearners/application';

export default function NewPackPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const createPack = container.resolve<CreatePackUseCase>('CreatePackUseCase');
      const caller = user ? { userId: user.id, role: user.role } : null;
      const pack = await createPack.execute(
        caller,
        name,
        description,
        'curriculum1', // placeholder curriculumId
        0,
        user?.id || 'unknown'
      );
      router.push(`/teacher/packs/${pack.id}/edit`);
    } catch (err) {
      setError('Failed to create pack');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Create New Pack</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Pack Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Pack'}
          </button>
        </form>
      </div>
    </div>
  );
}