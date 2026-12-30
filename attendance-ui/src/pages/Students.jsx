import React, { useState, useRef, useEffect } from 'react';
import BorderGlow from '../components/BorderGlow';
import { Camera, UserPlus, Trash2 } from 'lucide-react';
import { apiUrl } from '../api';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [storageWritable, setStorageWritable] = useState(null);
  const fileInputRef = useRef(null);

  // Load students from Backend CSV
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const healthResponse = await fetch(apiUrl('/api/health'));
        let hasHealthDetails = false;
        if (healthResponse.ok) {
          const health = await healthResponse.json();
          hasHealthDetails = true;
          setStorageWritable(health.storage_writable);
          setBackendStatus(health.status === 'ok' ? 'online' : 'degraded');
        } else if (healthResponse.status !== 404) {
          throw new Error(`Backend health check failed with HTTP ${healthResponse.status}`);
        }

        const res = await fetch(apiUrl('/api/students'));
        if (!res.ok) {
          throw new Error(`Could not load members (HTTP ${res.status})`);
        }
        const data = await res.json();
        setStudents(data);
        if (!hasHealthDetails) {
          setBackendStatus('online');
        }
      } catch (err) {
        setBackendStatus('offline');
        console.error("Could not connect to backend", err);
      }
    };
    fetchStudents();
  }, []);

  const handleDelete = async (idToRemove) => {
    try {
      const res = await fetch(apiUrl(`/api/students/${idToRemove}`), { method: 'DELETE' });
      if (!res.ok) {
        throw new Error(`Delete failed with HTTP ${res.status}`);
      }
      setStudents(students.filter(student => String(student.id) !== String(idToRemove)));
    } catch (err) {
      alert(`Failed to delete member: ${err.message}`);
    }
  };

  const handleAddClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const personName = prompt("Please enter the person's name:") || "New Member";
      
      // Prepare form data for Flask upload
      const formData = new FormData();
      formData.append('image', file);
      formData.append('name', personName);

      try {
        const res = await fetch(apiUrl('/api/students'), {
          method: 'POST',
          body: formData
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `Backend returned HTTP ${res.status}`);
        }

        setStudents(currentStudents => [...currentStudents, data]);
      } catch (err) {
        alert(`Could not register member: ${err.message}. Check the backend connection status and try again.`);
        console.error(err);
      }
      
      e.target.value = '';
    }
  };

  return (
    <div className="w-full max-w-6xl">
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 sm:mb-10 mt-3 sm:mt-6 gap-5 md:gap-0">
        <div>
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-3 text-white">Member Profiles</h2>
          <p className="text-base sm:text-lg text-gray-400">Manage registered faces for the AI to recognize.</p>
          <p
            role="status"
            className={`mt-2 inline-flex items-center gap-2 text-sm ${
              backendStatus === 'online' ? 'text-green-400' :
              backendStatus === 'degraded' ? 'text-amber-300' :
              backendStatus === 'offline' ? 'text-red-400' : 'text-gray-400'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${
              backendStatus === 'online' ? 'bg-green-400' :
              backendStatus === 'degraded' ? 'bg-amber-300' :
              backendStatus === 'offline' ? 'bg-red-400' : 'bg-gray-400 animate-pulse'
            }`} />
            {backendStatus === 'online' && storageWritable === true ? 'Backend online — storage writable' :
             backendStatus === 'online' ? 'Backend online' :
             backendStatus === 'degraded' ? 'Backend online — storage unavailable' :
             backendStatus === 'offline' ? 'Backend unreachable — check API URL or server status' :
             'Checking backend connection…'}
          </p>
        </div>
        
        <button 
          onClick={handleAddClick}
          className="flex items-center gap-2 bg-gradient-to-r from-[#f472b6] to-[#c084fc] hover:from-[#f472b6] hover:to-[#e879f9] text-white px-6 py-3 rounded-full font-bold shadow-[0_0_20px_rgba(244,114,182,0.4)] hover:shadow-[0_0_30px_rgba(244,114,182,0.6)] transition-all transform hover:-translate-y-1"
        >
          <UserPlus size={20} /> Register New
        </button>
        {/* Hidden File Input */}
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange} 
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
        {students.map((student) => (
          <BorderGlow 
            key={student.id} 
            glowColor="340 100 70" 
            colors={['#f472b6', '#c084fc', '#38bdf8']} 
            borderRadius={24}
            glowRadius={30}
          >
            <div className="p-6 h-[300px] flex flex-col items-center text-center bg-[#060010] rounded-[24px]">
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white/10 mb-4 shadow-xl shrink-0 bg-gray-900">
                <img 
                  src={apiUrl(`/api/images/${encodeURIComponent(student.image_filename)}`)}
                  alt={student.name} 
                  className="w-full h-full object-cover" 
                  onError={(e) => { e.target.src = "https://i.pravatar.cc/150?u=placeholder" }}
                />
              </div>
              <h3 className="text-xl font-bold mb-1">{student.name}</h3>
              <p className="text-[#f472b6] text-sm font-medium mb-auto flex-1 flex items-center">
                ID: #{student.id.toString().slice(-4).padStart(4, '0')}
              </p>
              
              <div className="w-full border-t border-white/10 mt-3 pt-3 flex justify-between items-center">
                <span className="text-xs text-green-400 flex items-center gap-1"><Camera size={12}/> DB Synced</span>
                <button 
                  onClick={() => handleDelete(student.id)}
                  className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors rounded-lg"
                  title="Delete User"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </BorderGlow>
        ))}

        {/* Empty Add Card */}
        <BorderGlow glowColor="200 100 70" colors={['#ffffff', '#888888', '#444444']} borderRadius={24}>
           <div 
              onClick={handleAddClick}
              className="p-6 h-[300px] flex flex-col items-center justify-center text-center bg-[#060010]/50 rounded-[24px] cursor-pointer hover:bg-white/[0.05] transition-colors border-2 border-dashed border-white/10 group"
           >
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
                <UserPlus size={32} className="text-gray-400 group-hover:text-white transition-colors" />
              </div>
              <h3 className="text-lg font-semibold text-gray-300 group-hover:text-white transition-colors">Add Person</h3>
           </div>
        </BorderGlow>
      </div>
    </div>
  );
}
