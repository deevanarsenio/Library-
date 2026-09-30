'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

const DEFAULT_GURU_PIN = 'guru123';

const AuthContext = createContext({
  role: 'GURU', // 'GURU' | 'MURID'
  currentStudent: null,
  isRoleModalOpen: false,
  isAuthenticated: false,
  openRoleModal: () => {},
  closeRoleModal: () => {},
  loginAsGuru: (password) => ({ success: false }),
  loginAsStudent: async (student, password) => ({ success: false }),
  changeGuruPassword: (oldPin, newPin) => ({ success: false }),
  changeStudentPassword: async (oldPin, newPin) => ({ success: false }),
  logout: () => {},
  isGuru: true,
  isMurid: false,
  isLoaded: false,
});

export function AuthProvider({ children }) {
  const [role, setRole] = useState('GURU');
  const [currentStudent, setCurrentStudent] = useState(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [guruPin, setGuruPin] = useState(DEFAULT_GURU_PIN);

  useEffect(() => {
    try {
      // sessionStorage: otomatis terhapus saat browser/tab ditutup
      const savedRole = sessionStorage.getItem('librasync_role');
      const savedStudent = sessionStorage.getItem('librasync_student');
      // localStorage: hanya untuk PIN Guru (pengaturan permanen)
      const savedPin = localStorage.getItem('librasync_guru_pin');

      if (savedPin) {
        setGuruPin(savedPin);
      }

      if (savedRole === 'MURID' && savedStudent) {
        setRole('MURID');
        setCurrentStudent(JSON.parse(savedStudent));
        setIsAuthenticated(true);
      } else if (savedRole === 'GURU') {
        setRole('GURU');
        setCurrentStudent(null);
        setIsAuthenticated(true);
      } else {
        // No saved session → show role selection screen
        setIsAuthenticated(false);
      }
    } catch (e) {
      console.error('Error loading auth from sessionStorage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const loginAsGuru = (password) => {
    const currentValidPin = localStorage.getItem('librasync_guru_pin') || DEFAULT_GURU_PIN;
    if (password === currentValidPin) {
      setRole('GURU');
      setCurrentStudent(null);
      setIsAuthenticated(true);
      sessionStorage.setItem('librasync_role', 'GURU');
      sessionStorage.removeItem('librasync_student');
      setIsRoleModalOpen(false);
      return { success: true };
    } else {
      return { success: false, message: 'Password / PIN Guru salah!' };
    }
  };

  const logout = () => {
    setRole('GURU');
    setCurrentStudent(null);
    setIsAuthenticated(false);
    setIsRoleModalOpen(false);
    sessionStorage.removeItem('librasync_role');
    sessionStorage.removeItem('librasync_student');
  };

  const changeGuruPassword = (oldPassword, newPassword) => {
    const currentValidPin = localStorage.getItem('librasync_guru_pin') || DEFAULT_GURU_PIN;
    if (oldPassword !== currentValidPin) {
      return { success: false, message: 'Password lama tidak cocok!' };
    }
    if (!newPassword || newPassword.length < 4) {
      return { success: false, message: 'Password baru minimal 4 karakter!' };
    }
    localStorage.setItem('librasync_guru_pin', newPassword);
    setGuruPin(newPassword);
    return { success: true, message: 'Password Guru berhasil diperbarui!' };
  };

  const loginAsStudent = async (student, password) => {
    if (!student) {
      return { success: false, message: 'Pilih siswa terlebih dahulu' };
    }
    if (!password) {
      return { success: false, message: 'Masukkan password akun siswa' };
    }

    try {
      // Verifikasi password via backend API (Supabase)
      const res = await api.loginStudent(student.id || student.kode_unik, password);
      if (res.success && res.data) {
        setRole('MURID');
        setCurrentStudent(res.data);
        setIsAuthenticated(true);
        sessionStorage.setItem('librasync_role', 'MURID');
        sessionStorage.setItem('librasync_student', JSON.stringify(res.data));
        setIsRoleModalOpen(false);
        return { success: true, student: res.data };
      }
      return { success: false, message: 'Password siswa salah!' };
    } catch (err) {
      return { success: false, message: err.message || 'Gagal menghubungi server. Pastikan server berjalan.' };
    }
  };

  const changeStudentPassword = async (oldPassword, newPassword) => {
    if (!currentStudent) return { success: false, message: 'Belum ada siswa aktif' };
    try {
      const res = await api.changeStudentPassword(currentStudent.id || currentStudent.kode_unik, oldPassword, newPassword);
      if (res.success) {
        if (res.data) {
          setCurrentStudent(res.data);
          sessionStorage.setItem('librasync_student', JSON.stringify(res.data));
        }
        return { success: true, message: 'Password siswa berhasil diubah!' };
      }
    } catch (err) {
      return { success: false, message: err.message || 'Gagal mengubah password siswa' };
    }
  };

  const openRoleModal = () => setIsRoleModalOpen(true);
  const closeRoleModal = () => setIsRoleModalOpen(false);

  return (
    <AuthContext.Provider
      value={{
        role,
        currentStudent,
        isRoleModalOpen,
        isAuthenticated,
        openRoleModal,
        closeRoleModal,
        loginAsGuru,
        loginAsStudent,
        changeGuruPassword,
        changeStudentPassword,
        logout,
        guruPin,
        isGuru: role === 'GURU',
        isMurid: role === 'MURID',
        isLoaded,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
