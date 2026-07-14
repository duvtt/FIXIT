import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient'; //PENYAMBUNG KE DATA BASE (SUPABASE)/
import gambarLogo from './assets/FIXIT LOGO.png.png';

function App() {
  const [halamanAktif, setHalamanAktif] = useState('beranda');
  const [currentUser, setCurrentUser] = useState(null);
  const [daftarLaporan, setDaftarLaporan] = useState([]);
  const [daftarPengguna, setDaftarPengguna] = useState([]);

  const [inputNama, setInputNama] = useState('');
  const [inputRole, setInputRole] = useState('User');
  const [loginDropdownBuka, setLoginDropdownBuka] = useState(false);

  const [judulLaporan, setJudulLaporan] = useState('');
  const [deskripsiLaporan, setDeskripsiLaporan] = useState('');

  const [namaAnggotaBaru, setNamaAnggotaBaru] = useState('');
  const [roleAnggotaBaru, setRoleAnggotaBaru] = useState('User');
  const [adminDropdownBuka, setAdminDropdownBuka] = useState(false);

  // ambil data database
  const fetchLaporan = async () => {
    const { data, error } = await supabase.from('daftar_laporan').select('*').order('created_at', { ascending: false }); 
    if (!error && data) setDaftarLaporan(data);
  };

  const fetchPengguna = async () => {
    const { data, error } = await supabase.from('profil_pengguna').select('*').order('role', { ascending: true }).order('nama', { ascending: true });
    if (!error && data) setDaftarPengguna(data);
  };

  useEffect(() => {
    if (halamanAktif === 'dashboard') {
      fetchLaporan();
      if (currentUser?.is_super_admin) fetchPengguna();
    }
  }, [halamanAktif, currentUser]);

  
  const handleLogin = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase.from('profil_pengguna').select('*').ilike('nama', inputNama.trim()).eq('role', inputRole).single();
    if (error || !data) return alert("Akses Ditolak: Nama atau role tidak sesuai.");
    setCurrentUser(data); 
    setHalamanAktif('dashboard'); 
    setInputNama(''); 
  };

  const handleLogout = () => {
    setCurrentUser(null); 
    setHalamanAktif('beranda'); 
    setDaftarPengguna([]); 
  };

  const handleTambahAnggota = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('profil_pengguna').insert([{ nama: namaAnggotaBaru.trim().toLowerCase(), role: roleAnggotaBaru, is_super_admin: false }]);
    if (!error) { 
      alert(`${namaAnggotaBaru} berhasil didaftarkan.`); 
      setNamaAnggotaBaru(''); 
      fetchPengguna(); 
    } else {
      alert("Gagal: Nama sudah ada di sistem.");
    }
  };

  const handleHapusPengguna = async (id, namaTarget) => {
    if (namaTarget.toLowerCase() === 'master') return alert("Akun MASTER tidak bisa dihapus.");
    if (window.confirm(`Yakin ingin menghapus ${namaTarget}?`)) {
      const { error } = await supabase.from('profil_pengguna').delete().eq('id', id);
      if (!error) fetchPengguna(); 
    }
  };

  // manajemen laporan
  const handleKirimLaporan = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('daftar_laporan').insert([{ judul: judulLaporan, deskripsi: deskripsiLaporan, pelapor: currentUser.nama }]);
    if (!error) { 
      setJudulLaporan(''); 
      setDeskripsiLaporan(''); 
      setHalamanAktif('dashboard'); 
      fetchLaporan(); 
    }
  };

  const ubahStatus = async (id, statusBaru) => { 
    await supabase.from('daftar_laporan').update({ status: statusBaru }).eq('id', id); 
    fetchLaporan(); 
  };

  const hapusLaporan = async (id) => { 
    if (window.confirm("Hapus laporan ini?")) { 
      await supabase.from('daftar_laporan').delete().eq('id', id); 
      fetchLaporan(); 
    } 
  };

  const tiketTampil = currentUser?.role === 'Admin' ? daftarLaporan : daftarLaporan.filter(l => l.pelapor === currentUser?.nama);

  return (
    <div className="relative min-h-screen bg-[#050505] text-slate-300 font-sans selection:bg-cyan-500/30 overflow-hidden">
      
     
      <style>{`
        /* Gaya scrollbar untuk kotak data anggota */
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.08);
          border-radius: 9999px;
          border: 1px solid transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(6, 182, 212, 0.3);
        }

        /* Gaya scrollbar utama untuk browser */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #050505;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 9999px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(6, 182, 212, 0.4);
        }
      `}</style>

      
      <div className="fixed top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-600/20 filter blur-[120px] pointer-events-none mix-blend-screen"></div>
      <div className="fixed bottom-[-20%] right-[-10%] w-[700px] h-[700px] rounded-full bg-blue-700/20 filter blur-[150px] pointer-events-none mix-blend-screen"></div>
      <div className="fixed top-[40%] left-[40%] w-[400px] h-[400px] rounded-full bg-purple-600/10 filter blur-[100px] pointer-events-none mix-blend-screen"></div>

      
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/40 backdrop-blur-2xl border-b border-white/5 px-8 py-5 flex justify-between items-center shadow-2xl">
        <div className="font-extrabold text-3xl tracking-tighter cursor-pointer text-white" onClick={() => setHalamanAktif('beranda')}>
          FIXIT.
        </div>
        {currentUser && (
          <div className="flex items-center gap-6">
            <div className="text-right hidden md:block">
              <p className="text-sm font-bold text-white capitalize">{currentUser.nama} {currentUser.is_super_admin && " (Super)"}</p>
              <p className="text-xs text-cyan-400 font-medium">{currentUser.role === 'Admin' ? 'Administrator' : 'Mahasiswa'}</p>
            </div>
            <button onClick={handleLogout} className="bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 text-white px-6 py-2 rounded-full text-sm font-bold transition-all hover:border-white/30 active:scale-95">
              Logout
            </button>
          </div>
        )}
      </nav>

      <div className="relative z-10">
        
        {/* beranda  */}
        {halamanAktif === 'beranda' && (
          <div className="flex flex-col justify-center items-center p-6 mt-24">
            <div className="max-w-4xl w-full flex flex-col items-center text-center">
             <div className="w-48 h-48 bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] flex items-center justify-center mb-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] overflow-hidden p-4">
              <img src={gambarLogo} alt="Logo FixIt" className="w-full h-full object-contain" />
              </div>
              
              <h1 className="text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500 mb-6 tracking-tighter pb-2">
                Sistem Terpadu.
              </h1>
              <p className="text-slate-400 mb-12 text-xl max-w-2xl leading-relaxed font-light">
                Manajemen pelaporan kendala fasilitas dengan mudahan dan cepat.
              </p>
              <button onClick={() => setHalamanAktif('login')} className="bg-white text-black font-extrabold py-4 px-12 rounded-full text-lg hover:scale-105 active:scale-95 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all duration-300">
                Masuk
              </button>
            </div>
          </div>
        )}

        {/* Halaman login */}
        {halamanAktif === 'login' && (
          <div className="flex flex-col justify-center items-center p-6 mt-16">
            <div className="max-w-md w-full bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/10 p-10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
              
              <h2 className="text-3xl font-extrabold text-white mb-2 text-center tracking-tight">PENGGUNA</h2>
              <p className="text-slate-400 mb-8 text-center text-sm">Sistem terenkripsi. Silakan masuk.</p>
              
              <form onSubmit={handleLogin} className="space-y-6 relative">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Identitas</label>
                  <input type="text" required value={inputNama} onChange={(e) => setInputNama(e.target.value)} placeholder="Nama pengguna" className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:bg-white/10 focus:border-cyan-400 outline-none transition-all text-white placeholder-slate-600 font-medium shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]" />
                </div>
                
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">jABATAN</label>
                  <button type="button" onClick={() => setLoginDropdownBuka(!loginDropdownBuka)} className="w-full text-left bg-[#111] border border-white/10 p-4 rounded-2xl outline-none transition-all text-white font-medium shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] hover:border-cyan-400 flex justify-between items-center active:scale-[0.98]">
                    {inputRole === 'User' ? 'Mahasiswa' : 'Admin'}
                    <span className="text-slate-500 transition-transform duration-300" style={{ transform: loginDropdownBuka ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                  </button>
                  
                  <div className={`absolute left-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-2xl overflow-hidden shadow-xl z-50 transition-all duration-300 ${loginDropdownBuka ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}`}>
                    <div onClick={() => { setInputRole('User'); setLoginDropdownBuka(false); }} className="p-4 cursor-pointer hover:bg-cyan-500/20 text-slate-300 hover:text-white transition-colors">
                      Mahasiswa
                    </div>
                    <div onClick={() => { setInputRole('Admin'); setLoginDropdownBuka(false); }} className="p-4 cursor-pointer hover:bg-cyan-500/20 text-slate-300 hover:text-white transition-colors">
                      Admini
                    </div>
                  </div>
                </div>

                <button type="submit" className="w-full bg-white text-black font-extrabold py-4 rounded-full hover:scale-105 active:scale-95 mt-4 shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all">
                  Masuk
                </button>
                <button type="button" onClick={() => setHalamanAktif('beranda')} className="w-full text-slate-500 font-semibold py-3 hover:text-white active:scale-95 transition-all">
                  Kembali
                </button>
              </form>
            </div>
          </div>
        )}

        {/* buat laporan baru */}
        {halamanAktif === 'form' && (
          <div className="flex flex-col items-center p-6 mt-10">
            <div className="max-w-2xl w-full bg-[#0a0a0a]/60 backdrop-blur-3xl border border-white/10 p-10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <h2 className="text-3xl font-extrabold text-white mb-8 tracking-tight">Pengajuan laporan</h2>
              <form onSubmit={handleKirimLaporan} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Subjek Masalah</label>
                  <input type="text" required value={judulLaporan} onChange={(e) => setJudulLaporan(e.target.value)} placeholder="Deskripsi singkat kendala" className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:bg-white/10 focus:border-cyan-400 outline-none transition-all text-white placeholder-slate-600 font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 ml-1">Detail Rincian</label>
                  <textarea required value={deskripsiLaporan} onChange={(e) => setDeskripsiLaporan(e.target.value)} placeholder="Jabarkan lokasi dan detail lainnya..." className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl h-32 focus:bg-white/10 focus:border-cyan-400 outline-none transition-all text-white placeholder-slate-600 font-medium resize-none"></textarea>
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setHalamanAktif('dashboard')} className="flex-1 bg-white/5 border border-white/10 text-white font-bold py-4 rounded-full hover:bg-white/10 active:scale-95 transition-all">Batal</button>
                  <button type="submit" className="flex-[2] bg-cyan-500 text-black font-extrabold py-4 rounded-full hover:bg-cyan-400 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all">Kirim Laporan</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Halaman utama dashboard */}
        {halamanAktif === 'dashboard' && (
          <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-10">
            
            {/* Panel untuk admin utama */}
            {currentUser?.is_super_admin && (
              <div className="bg-[#0a0a0a]/50 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-3 gap-10 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/50 to-transparent"></div>
                
                <div className="lg:col-span-1 flex flex-col justify-center">
                  <h3 className="text-2xl font-extrabold text-white mb-2 tracking-tight">Kontrol Akses</h3>
                  <p className="text-sm text-slate-400 mb-8 font-light">Tambahkan anggota baru.</p>
                  
                  <form onSubmit={handleTambahAnggota} className="space-y-5">
                    <input type="text" required value={namaAnggotaBaru} onChange={(e) => setNamaAnggotaBaru(e.target.value)} placeholder="Nama pengguna" className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-sm outline-none focus:border-purple-500 transition-all text-white placeholder-slate-600" />
                    
                    <div className="relative">
                      <button type="button" onClick={() => setAdminDropdownBuka(!adminDropdownBuka)} className="w-full text-left bg-[#111] border border-white/10 p-4 rounded-2xl text-sm outline-none transition-all text-white hover:border-purple-500 flex justify-between items-center active:scale-[0.98]">
                        {roleAnggotaBaru === 'User' ? 'Mahasiswa' : 'Admin'}
                        <span className="text-slate-500 transition-transform duration-300" style={{ transform: adminDropdownBuka ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                      </button>
                      
                      <div className={`absolute left-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-2xl overflow-hidden shadow-xl z-50 transition-all duration-300 ${adminDropdownBuka ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}`}>
                        <div onClick={() => { setRoleAnggotaBaru('User'); setAdminDropdownBuka(false); }} className="p-4 cursor-pointer hover:bg-purple-500/20 text-slate-300 hover:text-white transition-colors text-sm">
                          Mahasiswa
                        </div>
                        <div onClick={() => { setRoleAnggotaBaru('Admin'); setAdminDropdownBuka(false); }} className="p-4 cursor-pointer hover:bg-purple-500/20 text-slate-300 hover:text-white transition-colors text-sm">
                          Admin
                        </div>
                      </div>
                    </div>

                    <button type="submit" className="w-full bg-white text-black font-extrabold py-4 rounded-full text-sm hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]">Daftar anggota</button>
                  </form>
                </div>

                {/* Daftar anggota */}
                <div className="lg:col-span-2 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 ml-1">Database Node ({daftarPengguna.length})</h3>
                  <div className="space-y-3">
                    {daftarPengguna.map((pengguna) => (
                      <div key={pengguna.id} className="flex justify-between items-center bg-white/[0.03] border border-white/5 p-4 rounded-3xl hover:bg-white/[0.06] hover:border-white/10 transition-all">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center border text-lg ${pengguna.is_super_admin ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' : 'bg-white/5 border-white/10 text-slate-300'}`}>
                            {pengguna.is_super_admin ? 'K' : (pengguna.role === 'Admin' ? 'A' : 'M')}
                          </div>
                          <div>
                            <p className="text-base font-bold text-white capitalize flex items-center gap-2">
                              {pengguna.nama}
                            </p>
                            <p className="text-xs font-medium text-slate-400 mt-1">{pengguna.is_super_admin ? 'Super Admin' : pengguna.role}</p>
                          </div>
                        </div>
                        {pengguna.nama.toLowerCase() === 'master' ? (
                          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold bg-white/5 px-4 py-2 rounded-full border border-white/10">Protected</span>
                        ) : (
                          <button onClick={() => handleHapusPengguna(pengguna.id, pengguna.nama)} className="bg-transparent hover:bg-red-500/10 text-red-400 border border-red-500/30 hover:border-red-500 text-xs font-bold px-5 py-2 rounded-full transition-all active:scale-95">Remove</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Bagian utama daftar laporan */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pt-4">
              <div>
                <h2 className="text-4xl font-extrabold text-white tracking-tight">Pusat Kendali</h2>
                <p className="text-slate-400 mt-2 font-light">{currentUser?.role === 'Admin' ? 'Otoritas Admin: Mengelola seluruh laporan masuk.' : 'Memantau status laporan Anda.'}</p>
              </div>
              {currentUser?.role === 'User' && (
                <button onClick={() => setHalamanAktif('form')} className="bg-white text-black px-8 py-4 rounded-full font-extrabold hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all whitespace-nowrap">
                  Buat Laporan Baru
                </button>
              )}
            </div>
            
            {tiketTampil.length === 0 ? (
              <div className="bg-[#0a0a0a]/40 backdrop-blur-xl p-16 rounded-[2.5rem] border border-white/5 text-center shadow-2xl">
                <div className="text-6xl mb-6 opacity-40">T</div>
                <p className="text-slate-500 font-medium text-lg">Tidak ada data laporan saat ini.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {tiketTampil.map((laporan) => (
                  <div key={laporan.id} className="bg-[#0a0a0a]/60 backdrop-blur-2xl border border-white/10 p-8 rounded-[2rem] hover:border-white/20 transition-all flex flex-col justify-between h-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
                    
                    <div>
                      <div className="flex justify-between items-start mb-6 gap-4">
                        <h3 className="font-extrabold text-2xl text-white leading-tight">{laporan.judul}</h3>
                        <span className={`px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest font-bold whitespace-nowrap border ${
                          laporan.status === 'Selesai' ? 'bg-green-500/10 text-green-400 border-green-500/30' : 
                          laporan.status === 'Sedang Diproses' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' : 
                          'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        }`}>
                          {laporan.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-sm mb-8 leading-relaxed font-light">{laporan.deskripsi}</p>
                    </div>

                    <div className="mt-auto">
                      <div className="flex items-center justify-between text-xs text-slate-500 font-medium mb-6">
                        <span className="capitalize">Pelapor: <span className="text-slate-300 font-bold">{laporan.pelapor}</span></span>
                        <span>{new Date(laporan.created_at).toLocaleDateString('id-ID', {day: 'numeric', month: 'short'})}</span>
                      </div>
                      
                      {currentUser?.role === 'Admin' && (
                        <div className="flex gap-3 pt-6 border-t border-white/10">
                          <button onClick={() => ubahStatus(laporan.id, 'Sedang Diproses')} className="flex-1 bg-transparent hover:bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 hover:border-cyan-500 text-xs font-bold py-3 rounded-full transition-all active:scale-95">Proses</button>
                          <button onClick={() => ubahStatus(laporan.id, 'Selesai')} className="flex-1 bg-transparent hover:bg-green-500/10 text-green-400 border border-green-500/30 hover:border-green-500 text-xs font-bold py-3 rounded-full transition-all active:scale-95">Selesai</button>
                          <button onClick={() => hapusLaporan(laporan.id)} className="flex-1 bg-transparent hover:bg-red-500/10 text-red-400 border border-red-500/30 hover:border-red-500 text-xs font-bold py-3 rounded-full transition-all active:scale-95">Hapus</button>
                        </div>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;