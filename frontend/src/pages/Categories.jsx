// src/pages/Categories.jsx
import React, { useState, useEffect } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

const Categories = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // State Modal Tambah / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // State Modal Konfirmasi Hapus
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // State Toast
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, type, message });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3500);
  };

  const fetchCategories = async () => {
    setLoading(true);
    setFetchError('');
    try {
      const response = await API.get('/categories');
      const rows = Array.isArray(response.data?.data)
        ? response.data.data
        : Array.isArray(response.data)
        ? response.data
        : [];
      setCategories(rows);
    } catch (err) {
      setFetchError(err.response?.data?.message || 'Gagal memuat daftar kategori.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role?.toLowerCase() === 'admin') {
      fetchCategories();
    }
  }, [user?.role]);

  // Proteksi tambahan di level komponen jika diakses oleh non-admin
  if (user && user.role?.toLowerCase() !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || '',
      description: category.description || ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setEditingCategory(null);
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanName = formData.name.trim();
    const cleanDesc = formData.description.trim();

    if (!cleanName) {
      setFormError('Nama kategori wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCategory) {
        await API.put(`/categories/${editingCategory.id}`, {
          name: cleanName,
          description: cleanDesc || null
        });
        showToast('Kategori berhasil diperbarui.');
      } else {
        await API.post('/categories', {
          name: cleanName,
          description: cleanDesc || null
        });
        showToast('Kategori baru berhasil ditambahkan.');
      }

      setIsModalOpen(false);
      setEditingCategory(null);
      await fetchCategories();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Gagal menyimpan kategori.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;
    setDeleting(true);
    try {
      await API.delete(`/categories/${deletingCategory.id}`);
      showToast(`Kategori "${deletingCategory.name}" berhasil dihapus.`);
      setDeletingCategory(null);
      await fetchCategories();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Kategori gagal dihapus karena masih digunakan oleh tiket.',
        'error'
      );
      setDeletingCategory(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredCategories = categories.filter(
    (item) =>
      item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          title="Manajemen Kategori"
          subtitle="Kelola kategori kendala teknis untuk pengelompokan tiket"
        />

        {/* Toast Feedback */}
        {toast.show && (
          <div
            className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold text-white transition-all ${
              toast.type === 'error' ? 'bg-[#E52E42]' : 'bg-emerald-600'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        <main className="p-4 md:p-8 max-w-6xl w-full mx-auto flex-1">
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-[#0256B3]" />
                Daftar Kategori Layanan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Total <strong className="text-slate-700">{filteredCategories.length}</strong> kategori terdaftar
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 bg-[#0256B3] hover:bg-blue-700 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-md transition active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kategori</span>
            </button>
          </div>

          {/* Card Utama */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Search Bar */}
            <div className="p-4 md:p-5 border-b border-slate-100 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama atau deskripsi kategori..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0256B3]/30 focus:border-[#0256B3]"
                />
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((skeleton) => (
                  <div key={skeleton} className="h-12 bg-slate-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && fetchError && (
              <div className="p-12 text-center">
                <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E52E42] flex items-center justify-center mx-auto mb-3">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-slate-800">{fetchError}</p>
                <button
                  onClick={fetchCategories}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0256B3] text-white text-xs font-bold hover:bg-blue-700 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Coba Lagi
                </button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !fetchError && filteredCategories.length === 0 && (
              <div className="p-12 text-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0256B3] flex items-center justify-center mx-auto mb-3">
                  <FolderKanban className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  {searchQuery ? 'Kategori tidak ditemukan' : 'Belum ada kategori'}
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  {searchQuery
                    ? 'Tidak ada kategori yang cocok dengan kata kunci pencarian Anda.'
                    : 'Tambahkan kategori pertama agar employee dapat memilih jenis kendala saat membuat tiket.'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={openCreateModal}
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0256B3] text-white text-xs font-bold hover:bg-blue-700 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Kategori Pertama
                  </button>
                )}
              </div>
            )}

            {/* Data Table */}
            {!loading && !fetchError && filteredCategories.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5 w-16">#</th>
                      <th className="py-3.5 px-5">Nama Kategori</th>
                      <th className="py-3.5 px-5">Deskripsi</th>
                      <th className="py-3.5 px-5 text-right w-40">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredCategories.map((category, index) => (
                      <tr key={category.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="py-4 px-5 font-extrabold text-[#0256B3]">{index + 1}</td>
                        <td className="py-4 px-5 font-bold text-slate-800">{category.name}</td>
                        <td className="py-4 px-5 text-slate-600">
                          {category.description || (
                            <span className="italic text-slate-400">Tidak ada deskripsi</span>
                          )}
                        </td>
                        <td className="py-4 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => openEditModal(category)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold transition cursor-pointer"
                              title="Edit Kategori"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={() => setDeletingCategory(category)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-[#E52E42] font-bold transition cursor-pointer"
                              title="Hapus Kategori"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal Tambah / Edit Kategori */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-slate-800">
                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              </h3>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-[#E52E42] text-white text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Nama Kategori <span className="text-[#E52E42]">*</span>
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Contoh: Jaringan & Wi-Fi"
                  required
                  disabled={submitting}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0256B3]/30 focus:border-[#0256B3] disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Deskripsi <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <textarea
                  rows={3}
                  maxLength={255}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Keterangan singkat jenis kendala pada kategori ini..."
                  disabled={submitting}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0256B3]/30 focus:border-[#0256B3] disabled:bg-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#0256B3] hover:bg-blue-700 text-white font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? 'Menyimpan...'
                    : editingCategory
                    ? 'Simpan Perubahan'
                    : 'Simpan Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-sm w-full p-6">
            <h3 className="text-base font-extrabold text-slate-800">Hapus Kategori?</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Anda yakin ingin menghapus kategori{' '}
              <strong className="text-slate-800">"{deletingCategory.name}"</strong>? Tindakan ini
              tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6 text-xs">
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                disabled={deleting}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2.5 rounded-xl bg-[#E52E42] hover:bg-red-600 text-white font-bold shadow-md transition disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;