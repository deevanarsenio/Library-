'use client';
import { useState, useEffect } from 'react';
import {
  BookCopy,
  Plus,
  Search,
  Edit2,
  Trash2,
  BookOpen,
  Filter,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  X,
  BookmarkPlus,
  GraduationCap,
  Upload,
  Image as ImageIcon,
  Link as LinkIcon,
  Trash
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { showToast } from '../../components/Toast';
import BorrowModal from '../../components/BorrowModal';

export default function BukuPage() {
  const { role, isGuru, isMurid, currentStudent } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Add/Edit Modal (Guru only)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [formData, setFormData] = useState({
    nama_buku: '',
    penulis: '',
    penerbit: '',
    tahun_terbit: new Date().getFullYear(),
    kategori: 'Fiksi & Sastra',
    jumlah_stok: 5,
    deskripsi_buku: '',
    kode_buku: '',
    kode_unik: '',
    cover_url: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
      }
    };
    if (isModalOpen) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isModalOpen]);

  // Handle local image file upload (FileReader -> Base64 Data URL)
  const handleImageFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('File yang dipilih harus berupa gambar (JPG, PNG, WebP)', 'error');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('Ukuran file maksimal 10 MB', 'error');
      return;
    }

    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      setFormData((prev) => ({
        ...prev,
        cover_url: event.target.result
      }));
      showToast('Foto berhasil dimuat dari file', 'success');
    };
    reader.onerror = () => {
      showToast('Gagal membaca file gambar', 'error');
    };
    reader.readAsDataURL(file);
  };

  // Borrow Modal (for Murid or quick loan)
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState(false);
  const [selectedBookForBorrow, setSelectedBookForBorrow] = useState('');

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const booksRes = await api.getBooks({ search, kategori: categoryFilter });
      if (booksRes.success) setBooks(booksRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [search, categoryFilter]);

  const openAddModal = () => {
    setEditingBook(null);
    setImageMode('upload');
    setUploadedFileName('');
    setFormData({
      nama_buku: '',
      penulis: '',
      penerbit: '',
      tahun_terbit: new Date().getFullYear(),
      kategori: 'Fiksi & Sastra',
      jumlah_stok: 5,
      deskripsi_buku: '',
      kode_buku: '',
      kode_unik: '',
      cover_url: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setImageMode(book.cover_url && book.cover_url.startsWith('http') ? 'url' : 'upload');
    setUploadedFileName(book.cover_url && !book.cover_url.startsWith('http') ? 'Foto Tersimpan' : '');
    setFormData({
      nama_buku: book.nama_buku,
      penulis: book.penulis,
      penerbit: book.penerbit,
      tahun_terbit: book.tahun_terbit,
      kategori: book.kategori,
      jumlah_stok: book.jumlah_stok,
      deskripsi_buku: book.deskripsi_buku || '',
      kode_buku: book.kode_buku,
      kode_unik: book.kode_unik,
      cover_url: book.cover_url || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Yakin ingin menghapus buku "${book.nama_buku}"?`)) return;
    try {
      const res = await api.deleteBook(book.id || book.kode_unik);
      if (res.success) {
        showToast(`Buku "${book.nama_buku}" berhasil dihapus`, 'success');
        fetchBooks();
      }
    } catch (err) {
      showToast(err.message || 'Gagal menghapus buku', 'error');
    }
  };

  const handleBorrowBook = (book) => {
    setSelectedBookForBorrow(book.kode_unik || book.kode_buku);
    setIsBorrowModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingBook) {
        const res = await api.updateBook(editingBook.id || editingBook.kode_unik, formData);
        if (res.success) {
          showToast(`Buku "${formData.nama_buku}" berhasil diperbarui`, 'success');
          setIsModalOpen(false);
          fetchBooksAndShelves();
        }
      } else {
        const res = await api.createBook(formData);
        if (res.success) {
          showToast(`Buku baru "${formData.nama_buku}" berhasil ditambahkan`, 'success');
          setIsModalOpen(false);
          fetchBooksAndShelves();
        }
      }
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan buku', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    'Semua Kategori',
    'Fiksi & Sastra',
    'Teknologi & Komputer',
    'Pengembangan Diri',
    'Sains & Alam',
    'Sejarah & Sosial',
    'Bisnis & Ekonomi',
    'Komik & Manga'
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <BookCopy className="w-6 h-6 text-red-600" />
              Katalog Koleksi Buku
            </h1>
            {isMurid && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                Mode Murid (Lihat & Pinjam)
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isMurid
              ? 'Temukan buku yang Anda minati dan klik Pinjam Buku untuk mengajukan peminjaman'
              : 'Daftar lengkap seluruh buku, pengarang, penerbit, nomor ISBN, dan manajemen stok'}
          </p>
        </div>

        {isGuru && (
          <button
            onClick={openAddModal}
            className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-2 self-start sm:self-auto transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Buku Baru</span>
          </button>
        )}
      </div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari judul, pengarang, penerbit, ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input rounded-xl pl-10 pr-4 py-2.5 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value === 'Semua Kategori' ? '' : e.target.value)}
            className="glass-input rounded-xl px-4 py-2 text-xs text-slate-800"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Book Grid */}
      {loading ? (
        <div className="py-24 text-center text-slate-500 text-sm animate-pulse">
          Memuat katalog buku...
        </div>
      ) : books.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center space-y-3 shadow-sm">
          <BookOpen className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">Tidak ada buku ditemukan</h3>
          <p className="text-xs text-slate-500">
            Coba ganti kata kunci pencarian atau filter kategori.
          </p>
          {isGuru && (
            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              Tambah Buku Sekarang
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {books.map((book) => {
            const inStock = book.jumlah_stok > 0;

            return (
              <div
                key={book.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-red-300 hover:shadow-md flex flex-col justify-between group space-y-4 transition-all"
              >
                <div className="flex gap-4">
                  {book.cover_url ? (
                    <img
                      src={book.cover_url}
                      alt={book.nama_buku}
                      className="w-20 h-28 object-cover rounded-xl border border-slate-200 shadow-sm flex-shrink-0 group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-20 h-28 rounded-xl bg-red-50 border border-red-200 flex flex-col items-center justify-center text-red-600 flex-shrink-0">
                      <BookOpen className="w-6 h-6 text-red-600 mb-1" />
                      <span className="text-[10px] font-mono text-red-700 font-bold">COVER</span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                      {book.kode_unik}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-2 mt-1">
                      {book.nama_buku}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">
                      Penulis: <span className="text-slate-800 font-medium">{book.penulis}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      Penerbit: <span className="text-slate-700">{book.penerbit} ({book.tahun_terbit})</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Kategori: <span className="text-red-700 font-semibold">{book.kategori}</span>
                    </p>
                  </div>
                </div>

                {book.deskripsi_buku && (
                  <p className="text-xs text-slate-600 line-clamp-2 italic">
                    "{book.deskripsi_buku}"
                  </p>
                )}

                {/* Details Footer & Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs gap-2">
                  <div>
                    <span
                      className={`font-bold block ${
                        inStock ? 'text-emerald-700' : 'text-rose-600 font-extrabold'
                      }`}
                    >
                      {inStock ? `Stok: ${book.jumlah_stok} buku` : 'Stok Habis'}
                    </span>
                    <p className="text-[11px] text-slate-500">Rak: {book.shelf_name || '-'}</p>
                  </div>

                  {isMurid ? (
                    // Murid Mode Action: Pinjam Buku Ini
                    <button
                      onClick={() => handleBorrowBook(book)}
                      disabled={!inStock}
                      className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                        inStock
                          ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                      }`}
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      <span>{inStock ? 'Pinjam Buku Ini' : 'Habis'}</span>
                    </button>
                  ) : (
                    // Guru Mode Actions: Pinjam, Edit, Hapus
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleBorrowBook(book)}
                        disabled={!inStock}
                        className="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold border border-red-200 transition-colors flex items-center gap-1 disabled:opacity-40"
                        title="Pinjamkan Buku"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        <span>Pinjam</span>
                      </button>

                      <button
                        onClick={() => openEditModal(book)}
                        className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
                        title="Edit Buku"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(book)}
                        className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors"
                        title="Hapus Buku"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Book Modal (Guru Only) */}
      {isGuru && isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-white sticky top-0 z-20">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-red-600" />
                {editingBook ? 'Edit Data Buku' : 'Tambah Buku Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Judul Buku *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Laskar Pelangi"
                  value={formData.nama_buku}
                  onChange={(e) => setFormData({ ...formData, nama_buku: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Penulis / Pengarang *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Andrea Hirata"
                    value={formData.penulis}
                    onChange={(e) => setFormData({ ...formData, penulis: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Penerbit *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Bentang Pustaka"
                    value={formData.penerbit}
                    onChange={(e) => setFormData({ ...formData, penerbit: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Tahun Terbit</label>
                  <input
                    type="number"
                    value={formData.tahun_terbit}
                    onChange={(e) => setFormData({ ...formData, tahun_terbit: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Kategori *</label>
                  <select
                    value={formData.kategori}
                    onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
                    className="w-full glass-input rounded-xl px-3 py-2.5 text-slate-800"
                  >
                    {categories.filter((c) => c !== 'Semua Kategori').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Jumlah Stok *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.jumlah_stok}
                    onChange={(e) => setFormData({ ...formData, jumlah_stok: e.target.value })}
                    className="w-full glass-input rounded-xl px-4 py-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Kode Buku / ISBN</label>
                <input
                  type="text"
                  placeholder="Contoh: 978-979-3062-79-2"
                  value={formData.kode_buku}
                  onChange={(e) => setFormData({ ...formData, kode_buku: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-2.5"
                />
              </div>

              {/* Cover Image Uploader & Link Picker */}
              <div className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-700 font-semibold">Foto / Cover Buku</label>
                  <div className="flex items-center bg-slate-200 rounded-lg p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setImageMode('upload')}
                      className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium transition-all ${
                        imageMode === 'upload'
                          ? 'bg-white text-slate-900 shadow-sm font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode('url')}
                      className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium transition-all ${
                        imageMode === 'url'
                          ? 'bg-white text-slate-900 shadow-sm font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <LinkIcon className="w-3 h-3" />
                      URL Link
                    </button>
                  </div>
                </div>

                {imageMode === 'upload' ? (
                  <div>
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-red-400 rounded-xl p-4 cursor-pointer bg-white hover:bg-red-50/40 transition-all group">
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg, image/webp, image/gif"
                        className="hidden"
                        onChange={handleImageFileChange}
                      />
                      <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600 group-hover:scale-110 transition-all mb-2">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="font-semibold text-slate-700 text-xs group-hover:text-red-700">
                        Klik untuk pilih foto dari galeri / file
                      </span>
                      <span className="text-[10px] text-slate-400 mt-0.5">
                        PNG, JPG, JPEG, WEBP (Otomatis tersimpan)
                      </span>
                    </label>
                  </div>
                ) : (
                  <div>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={formData.cover_url}
                      onChange={(e) => {
                        setFormData({ ...formData, cover_url: e.target.value });
                        setUploadedFileName('');
                      }}
                      className="w-full glass-input rounded-xl px-4 py-2.5 text-xs"
                    />
                  </div>
                )}

                {/* Preview Thumbnail */}
                {formData.cover_url && (
                  <div className="mt-2 flex items-center gap-3 p-2.5 bg-white rounded-xl border border-slate-200 shadow-sm">
                    <div className="w-12 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                      <img
                        src={formData.cover_url}
                        alt="Preview Cover"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Foto Siap Digunakan</span>
                      </div>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5 font-mono">
                        {uploadedFileName || formData.cover_url.substring(0, 40) + '...'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, cover_url: '' });
                        setUploadedFileName('');
                      }}
                      className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Hapus Cover"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Deskripsi / Sinopsis Buku</label>
                <textarea
                  rows="2"
                  placeholder="Ringkasan isi buku..."
                  value={formData.deskripsi_buku}
                  onChange={(e) => setFormData({ ...formData, deskripsi_buku: e.target.value })}
                  className="w-full glass-input rounded-xl px-4 py-2.5"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2 sticky bottom-0 bg-white py-2 -mx-6 px-6 -mb-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:text-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50"
                >
                  {submitting ? 'Menyimpan...' : editingBook ? 'Simpan Perubahan' : 'Tambah Buku'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Borrow Modal for quick loan from catalog */}
      <BorrowModal
        isOpen={isBorrowModalOpen}
        onClose={() => setIsBorrowModalOpen(false)}
        onSuccess={() => fetchBooks()}
        initialBookCode={selectedBookForBorrow}
      />
    </div>
  );
}
