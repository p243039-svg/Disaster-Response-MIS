import { useState, useEffect } from 'react';
import API from '../../services/api';

const HospitalList = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = () => {
    setLoading(true);
    API.get('/hospital').then(res => { setHospitals(res.data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdmit = async (hospitalId) => {
    const patientName = prompt('Enter patient name:');
    const condition = prompt('Enter condition (Stable/Critical/Severe):');
    if (!patientName || !condition) return;
    try {
      await API.post('/hospital/admit', { hospital_id: hospitalId, patient_name: patientName, condition });
      fetchData();
    } catch { alert('Admission failed'); }
  };

  const handleDischarge = async (hospitalId) => {
    const patientId = prompt('Enter Patient ID to discharge:');
    if (!patientId) return;
    try {
      await API.put(`/hospital/patients/${patientId}/discharge`);
      fetchData();
    } catch { alert('Discharge failed'); }
  };

  const handleUpdateBeds = async (hospitalId) => {
    const total = prompt('Enter new total beds:');
    if (!total) return;
    try {
      await API.put(`/hospital/${hospitalId}/beds`, { total_beds: parseInt(total) });
      fetchData();
    } catch { alert('Update failed'); }
  };

  const totalBeds = hospitals.reduce((s, h) => s + (h.total_beds || 0), 0);
  const availableBeds = hospitals.reduce((s, h) => s + (h.available_beds || 0), 0);
  const occupiedBeds = totalBeds - availableBeds;
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
  const filtered = hospitals.filter(h => h.name?.toLowerCase().includes(searchTerm.toLowerCase()) || h.location?.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return <div className="flex items-center justify-center h-96"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary"></div></div>;

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto w-full">
      {/* KPI Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-surface p-6 group">
          <div className="accent-bar-left bg-surface-variant"></div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-data-label text-on-surface-variant uppercase tracking-widest">Total Beds (System)</h3>
            <span className="material-symbols-outlined text-outline">bed</span>
          </div>
          <div className="text-display-lg text-on-surface">{totalBeds.toLocaleString()}</div>
          <div className="mt-2 text-on-surface-variant text-body-sm flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-primary-fixed inline-block"></span>
            Across {hospitals.length} Facilities
          </div>
        </div>
        <div className="card-surface p-6">
          <div className="accent-bar-left bg-secondary-container"></div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-data-label text-on-surface-variant uppercase tracking-widest">Available Beds</h3>
            <span className="material-symbols-outlined text-secondary">check_circle</span>
          </div>
          <div className="text-display-lg text-on-surface flex items-baseline gap-2">
            {availableBeds.toLocaleString()} <span className="text-headline-md text-on-surface-variant text-[20px] font-normal">/ {totalBeds.toLocaleString()}</span>
          </div>
          <div className="mt-2 text-on-surface-variant text-body-sm"><span className="text-secondary font-bold">{totalBeds > 0 ? Math.round(availableBeds/totalBeds*100) : 0}%</span> System Availability</div>
        </div>
        <div className="card-surface p-6">
          <div className="accent-bar-left bg-error"></div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-data-label text-on-surface-variant uppercase tracking-widest">Occupied Beds</h3>
            <span className="material-symbols-outlined text-error">warning</span>
          </div>
          <div className="text-display-lg text-on-surface">{occupiedBeds.toLocaleString()}</div>
          <div className="mt-2 w-full bg-surface-variant rounded-full h-1.5 overflow-hidden">
            <div className="bg-error h-full rounded-full" style={{ width: `${occupancyRate}%` }}></div>
          </div>
          <div className="mt-1 text-right text-on-surface-variant text-status-badge">{occupancyRate}% OCCUPANCY RATE</div>
        </div>
      </section>

      {/* Search & Filter */}
      <section className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-surface-container-low p-4 rounded-sm border border-surface-variant">
        <div className="relative w-full sm:w-96">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
          <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline rounded-sm text-body-base text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-secondary transition-shadow"
            placeholder="Search facility by name..." />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button className="btn-outlined flex-1 sm:flex-none uppercase tracking-widest text-data-label"><span className="material-symbols-outlined text-[18px]">add</span> NEW FACILITY</button>
        </div>
      </section>

      {/* Hospital Cards */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {filtered.map((h) => {
          const occ = h.total_beds > 0 ? Math.round((h.total_beds - h.available_beds) / h.total_beds * 100) : 0;
          const isCritical = occ > 90;
          return (
            <article key={h.hospital_id} className="card-surface p-0 flex flex-col hover:shadow-md transition-shadow duration-200">
              <div className="p-6 flex-1 flex flex-col gap-4">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="text-headline-md text-on-surface leading-tight mb-1">{h.name}</h3>
                    <div className="flex items-center gap-1 text-on-surface-variant text-body-sm">
                      <span className="material-symbols-outlined text-[16px]">location_on</span>
                      {h.location}
                    </div>
                  </div>
                  <span className={`text-status-badge px-2 py-1 rounded-sm whitespace-nowrap uppercase tracking-wider ${
                    isCritical ? 'bg-error-container text-on-error-container' : 'bg-primary-fixed text-on-primary-fixed-variant'
                  }`}>{isCritical ? 'Critical Load' : 'Accepting'}</span>
                </div>
                <hr className="border-surface-variant border-t" />
                <div className="space-y-1">
                  <div className="flex justify-between items-end">
                    <span className="text-data-label text-on-surface-variant uppercase">Bed Availability</span>
                    <span className="text-body-base text-on-surface font-bold">{h.available_beds} <span className="font-normal text-on-surface-variant">/ {h.total_beds}</span></span>
                  </div>
                  <div className="w-full h-2 bg-surface-variant rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-500 ${isCritical ? 'bg-error' : 'bg-secondary'}`} style={{ width: `${occ}%` }}></div>
                  </div>
                  <div className={`text-right text-status-badge ${isCritical ? 'text-error' : 'text-on-surface-variant'}`}>{occ}% OCCUPIED</div>
                </div>
              </div>
              <div className="p-4 bg-surface-container-low border-t border-surface-variant flex gap-2">
                <button 
                  onClick={() => handleAdmit(h.hospital_id)}
                  className="flex-1 flex items-center justify-center gap-2 border border-secondary text-secondary text-data-label py-3 rounded-sm hover:bg-secondary-container/5 transition-colors uppercase tracking-widest">
                  <span className="material-symbols-outlined text-[18px]">person_add</span> Admit
                </button>
                <button 
                  onClick={() => handleDischarge(h.hospital_id)}
                  className="flex-1 flex items-center justify-center gap-2 border border-outline text-on-surface-variant text-data-label py-3 rounded-sm hover:bg-surface-container transition-colors uppercase tracking-widest">
                  <span className="material-symbols-outlined text-[18px]">logout</span> Discharge
                </button>
                <button 
                  onClick={() => handleUpdateBeds(h.hospital_id)}
                  className="flex-none px-4 flex items-center justify-center bg-surface-variant text-on-surface text-data-label py-3 rounded-sm hover:bg-surface-dim transition-colors">
                  <span className="material-symbols-outlined text-[18px]">edit</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};

export default HospitalList;
