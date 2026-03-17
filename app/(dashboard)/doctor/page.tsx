"use client";

import { useEffect, useState } from "react";
import { getDoctorQueue, addPrescription, addReport } from "@/services/doctor.service";
import { updateQueueStatus } from "@/services/receptionist.service";

export default function DoctorPage() {
  const [queue, setQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);

  // Forms state
  const [presForm, setPresForm] = useState({ medicines: "", notes: "" });
  const [reportForm, setReportForm] = useState({ diagnosis: "", tests: "", remarks: "" });

  const fetchQueue = async () => {
    try {
      const data = await getDoctorQueue();
      setQueue(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleAction = async (id: string, newStatus: string) => {
    try {
      await updateQueueStatus(id, newStatus);
      fetchQueue();
    } catch (err) {
      alert("Error updating status");
    }
  };

  const handleAddPrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { 
      appointmentId: selectedPatient.appointmentId || selectedPatient.appointment?.id || selectedPatient.id, 
      ...presForm 
    };
    console.log("Adding prescription with payload:", payload);
    try {
      await addPrescription(payload);
      alert("Prescription added!");
      setPresForm({ medicines: "", notes: "" });
    } catch (err: any) {
      console.error("Prescription Error:", err.response?.data);
      alert(err.response?.data?.message || err.response?.data?.error || "Error adding prescription. Check console for details.");
    }
  };

  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { 
      appointmentId: selectedPatient.appointmentId || selectedPatient.appointment?.id || selectedPatient.id, 
      ...reportForm 
    };
    console.log("Adding report with payload:", payload);
    try {
      await addReport(payload);
      alert("Medical report added!");
      setReportForm({ diagnosis: "", tests: "", remarks: "" });
    } catch (err: any) {
      console.error("Report Error:", err.response?.data);
      alert(err.response?.data?.message || err.response?.data?.error || "Error adding report. Check console for details.");
    }
  };

  if (loading) return <div className="p-4">Loading today's patients...</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Doctor Dashboard - Today's Queue</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Queue List */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold">Patients Queue</h2>
          {queue.filter(q => ['in-progress', 'in_progress', 'IN_PROGRESS'].includes(q.status)).length > 0 ? (
            queue
              .filter(q => ['in-progress', 'in_progress', 'IN_PROGRESS'].includes(q.status))
              .map((q: any) => (
                <div 
                  key={q.id} 
                  className={`p-4 border rounded bg-white flex justify-between items-center shadow-sm cursor-pointer transition-colors ${selectedPatient?.id === q.id ? 'border-blue-500 ring-1 ring-blue-500' : 'hover:border-gray-400'}`}
                  onClick={() => setSelectedPatient(q)}
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="bg-blue-600 text-white px-2 py-1 rounded text-sm font-bold">#{q.tokenNumber}</span>
                      <p className="font-bold">{q.patient?.name || q.appointment?.patient?.name || q.patientName || "Unknown"}</p>
                    </div>
                    <p className="text-sm text-gray-500 mt-1 capitalize">Status: {q.status}</p>
                  </div>
                  
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => setSelectedPatient(q)}
                      className={`px-3 py-1.5 rounded text-xs font-medium border ${selectedPatient?.id === q.id ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white text-gray-700'}`}
                    >
                      View Records
                    </button>
                  </div>
                </div>
              ))
          ) : (
            <p className="text-gray-500 italic p-10 text-center border border-dashed rounded">No patients for today.</p>
          )}
        </div>

        {/* Selected Patient Data Entry */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold">Medical Records Entry</h2>
          {selectedPatient ? (
            <div className="bg-gray-50 p-6 rounded border space-y-8">
              <div className="border-b pb-4">
                <h3 className="font-bold text-lg">Patient: {selectedPatient.patient?.name || selectedPatient.patientName}</h3>
                <p className="text-sm text-gray-500">Token: #{selectedPatient.tokenNumber} | Slot: {selectedPatient.timeSlot}</p>
              </div>

              {/* Prescription Form */}
              <form onSubmit={handleAddPrescription} className="space-y-4">
                <h4 className="font-bold text-blue-600 uppercase text-xs tracking-wider">Add Prescription</h4>
                <div>
                  <label className="block text-xs font-bold mb-1">Medicines</label>
                  <textarea 
                    className="w-full border p-2 rounded h-20 text-sm"
                    placeholder="E.g. Paracetamol 500mg (1-0-1)"
                    value={presForm.medicines}
                    onChange={(e) => setPresForm({...presForm, medicines: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Notes</label>
                  <input 
                    type="text"
                    className="w-full border p-2 rounded text-sm"
                    placeholder="E.g. Take after meals"
                    value={presForm.notes}
                    onChange={(e) => setPresForm({...presForm, notes: e.target.value})}
                  />
                </div>
                <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium">Save Prescription</button>
              </form>

              {/* Report Form */}
              <form onSubmit={handleAddReport} className="space-y-4 pt-4 border-t">
                <h4 className="font-bold text-green-600 uppercase text-xs tracking-wider">Add Medical Report</h4>
                <div>
                  <label className="block text-xs font-bold mb-1">Diagnosis</label>
                  <input 
                    type="text"
                    className="w-full border p-2 rounded text-sm"
                    placeholder="E.g. Common Cold"
                    value={reportForm.diagnosis}
                    onChange={(e) => setReportForm({...reportForm, diagnosis: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Tests Conducted</label>
                  <input 
                    type="text"
                    className="w-full border p-2 rounded text-sm"
                    placeholder="E.g. CBC, X-Ray"
                    value={reportForm.tests}
                    onChange={(e) => setReportForm({...reportForm, tests: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Remarks</label>
                  <textarea 
                    className="w-full border p-2 rounded h-20 text-sm"
                    placeholder="General observations..."
                    value={reportForm.remarks}
                    onChange={(e) => setReportForm({...reportForm, remarks: e.target.value})}
                  />
                </div>
                <button className="bg-green-600 text-white px-4 py-2 rounded text-sm font-medium">Save Record</button>
              </form>
            </div>
          ) : (
            <div className="p-10 text-center border rounded border-dashed bg-white text-gray-500">
              Select a patient from the list to add medical records.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}