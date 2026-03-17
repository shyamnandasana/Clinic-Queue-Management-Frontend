"use client";

import { useEffect, useState } from "react";
import { getQueue, updateQueueStatus } from "@/services/receptionist.service";

export default function ReceptionistPage() {
  const [queue, setQueue] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchQueue = async (date: string) => {
    setLoading(true);
    try {
      const data = await getQueue(date);
      setQueue(data);
    } catch (err) {
      console.error("Error fetching queue:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue(selectedDate);
  }, [selectedDate]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateQueueStatus(id, newStatus);
      fetchQueue(selectedDate); // Refresh the list
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to update status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Queue Management</h1>
        <div className="flex items-center gap-2 bg-gray-50 p-2 rounded border">
          <label className="text-sm font-medium">View Date:</label>
          <input 
            type="date" 
            className="border p-1 rounded text-sm"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white border rounded shadow-sm overflow-hidden">
        <div className="p-4 border-b font-bold bg-gray-50 flex justify-between items-center">
          <span>Patients in Queue</span>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
            Total: {queue.length}
          </span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-4">Token</th>
                <th className="p-4">Patient Name</th>
                <th className="p-4">Time Slot</th>
                <th className="p-4">Current Status</th>
                <th className="p-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={5} className="p-10 text-center text-gray-500">Loading queue...</td></tr>
              ) : queue.length > 0 ? (
                queue.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="p-4 font-mono font-bold text-blue-600">
                      #{entry.tokenNumber}
                    </td>
                    <td className="p-4">
                      <p className="font-medium">
                        {entry.patient?.name || entry.appointment?.patient?.name || entry.patientName || "Unknown"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {entry.patient?.email || entry.appointment?.patient?.email || entry.patientEmail}
                      </p>
                      {!(entry.patient?.name || entry.appointment?.patient?.name || entry.patientName) && (
                        <span className="text-[8px] text-gray-300 block">Keys: {Object.keys(entry).join(', ')}</span>
                      )}
                    </td>
                    <td className="p-4 text-gray-600">
                      {entry.timeSlot || entry.appointment?.timeSlot || "N/A"}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                        entry.status === 'done' ? 'bg-green-100 text-green-700 border-green-200' :
                        entry.status === 'in-progress' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                        entry.status === 'skipped' ? 'bg-red-100 text-red-700 border-red-200' :
                        'bg-yellow-100 text-yellow-700 border-yellow-200'
                      }`}>
                        {entry.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <select 
                        className="p-1 border rounded text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                        value={entry.status}
                        onChange={(e) => handleStatusChange(entry.id, e.target.value)}
                      >
                        <option value="waiting">Waiting</option>
                        <option value="in-progress">Calling/In Progress</option>
                        <option value="done" disabled={entry.status === 'waiting'}>Completed (Done)</option>
                        <option value="skipped">Skipped</option>
                      </select>
                      {entry.status === 'waiting' && <p className="text-[10px] text-gray-400 mt-1">Call patient first</p>}
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={5} className="p-10 text-center text-gray-500">No patients found for this date.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
