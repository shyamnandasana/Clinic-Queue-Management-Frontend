"use client";

import { useEffect, useState } from "react";
import {
    getAppointments,
    bookAppointment,
    getAppointmentDetails,
    getMyPrescriptions,
    getMyReports
} from "@/services/patient.service";

export default function PatientPage() {
    const [appointments, setAppointments] = useState<any[]>([]);
    const [prescriptions, setPrescriptions] = useState<any[]>([]);
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [bookingDate, setBookingDate] = useState("");
    const [timeSlot, setTimeSlot] = useState("10:00-10:15");
    const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
    const [activeTab, setActiveTab] = useState("appointments");

    const loadData = async () => {
        try {
            const [apps, pres, reps] = await Promise.all([
                getAppointments(),
                getMyPrescriptions(),
                getMyReports()
            ]);
            setAppointments(apps);
            setPrescriptions(pres);
            setReports(reps);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleBook = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await bookAppointment({
                appointmentDate: bookingDate,
                timeSlot: timeSlot
            });
            alert(`Appointment booked successfully! ID: ${res.id || res.appointmentId || "N/A"}`);
            setBookingDate("");
            loadData();
        } catch (err: any) {
            alert(err.response?.data?.error || "Error booking appointment");
        }
    };

    const viewDetails = async (id: string) => {
        try {
            const details = await getAppointmentDetails(id);
            setSelectedAppointment(details);
        } catch (err) {
            alert("Error fetching details");
        }
    };

    if (loading) return <div className="p-4">Loading your health portal...</div>;

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold">Patient Portal</h1>

            {/* Tabs */}
            <div className="flex border-b">
                <button
                    onClick={() => setActiveTab("appointments")}
                    className={`px-6 py-2 font-medium ${activeTab === "appointments" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
                >
                    Appointments
                </button>
                <button
                    onClick={() => setActiveTab("prescriptions")}
                    className={`px-6 py-2 font-medium ${activeTab === "prescriptions" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
                >
                    My Prescriptions
                </button>
                <button
                    onClick={() => setActiveTab("reports")}
                    className={`px-6 py-2 font-medium ${activeTab === "reports" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
                >
                    My Reports
                </button>
            </div>

            {activeTab === "appointments" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Booking Form */}
                    <div className="lg:col-span-1">
                        <h2 className="text-lg font-bold mb-4">Book Appointment</h2>
                        <form onSubmit={handleBook} className="bg-gray-50 p-6 rounded border space-y-4">
                            <div>
                                <label className="block text-sm mb-1">Select Date</label>
                                <input
                                    type="date"
                                    className="w-full border p-2 rounded"
                                    value={bookingDate}
                                    onChange={(e) => setBookingDate(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1">Select Time Slot</label>
                                <select
                                    className="w-full border p-2 rounded"
                                    value={timeSlot}
                                    onChange={(e) => setTimeSlot(e.target.value)}
                                    required
                                >
                                    <option value="09:00-09:15">09:00-09:15</option>
                                    <option value="09:15-09:30">09:15-09:30</option>
                                    <option value="09:30-09:45">09:30-09:45</option>
                                    <option value="09:45-10:00">09:45-10:00</option>
                                    <option value="10:00-10:15">10:00-10:15</option>
                                    <option value="10:15-10:30">10:15-10:30</option>
                                    <option value="10:30-10:45">10:30-10:45</option>
                                    <option value="10:45-11:00">10:45-11:00</option>
                                    <option value="11:00-11:15">11:00-11:15</option>
                                    <option value="02:00-02:15">02:00-02:15</option>
                                    <option value="02:15-02:30">02:15-02:30</option>
                                    <option value="02:30-02:45">02:30-02:45</option>
                                    <option value="02:45-03:00">02:45-03:00</option>
                                </select>
                            </div>
                            <button className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700">
                                Submit Booking
                            </button>
                        </form>
                    </div>

                    {/* Appointments List */}
                    <div className="lg:col-span-2">
                        <h2 className="text-lg font-bold mb-4">Your Appointments</h2>
                        <div className="border rounded overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-100 font-bold border-b">
                                    <tr>
                                        <th className="p-3">ID</th>
                                        <th className="p-3">Date</th>
                                        <th className="p-3">Time</th>
                                        <th className="p-3">Token</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {appointments.map((app) => (
                                        <tr key={app.id}>
                                            <td className="p-3 text-xs text-gray-400">#{app.id}</td>
                                            <td className="p-3">
                                                {app.appointmentDate ? app.appointmentDate.split('T')[0] : "N/A"}
                                            </td>
                                            <td className="p-3">{app.timeSlot || "N/A"}</td>
                                            <td className="p-3 font-mono font-bold">
                                                #{app.queueEntry?.tokenNumber || app.tokenNumber || "0"}
                                            </td>
                                            <td className="p-3">
                                                <span className={`px-2 py-0.5 rounded text-xs border ${app.status === 'done' ? 'bg-green-50 text-green-700' :
                                                    app.status === 'in-progress' ? 'bg-blue-50 text-blue-700' : 'bg-gray-50'
                                                    }`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td className="p-3">
                                                <button
                                                    onClick={() => viewDetails(app.id)}
                                                    className="text-blue-600 hover:underline font-medium"
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Appointment Details Modal/Section */}
                        {selectedAppointment && (
                            <div className="mt-8 p-6 border rounded bg-blue-50 relative">
                                <button
                                    onClick={() => setSelectedAppointment(null)}
                                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                                >

                                </button>
                                <h3 className="font-bold text-lg mb-4">Appointment Details (#{selectedAppointment.queueEntry?.tokenNumber || selectedAppointment.tokenNumber || "0"})</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="font-bold text-sm text-blue-600 uppercase mb-2">Prescription</h4>
                                        {selectedAppointment.prescription ? (
                                            <div className="bg-white p-4 rounded border">
                                                <p className="font-medium">Medicines:</p>
                                                <div className="text-gray-700 whitespace-pre-wrap">
                                                    {typeof selectedAppointment.prescription.medicines === 'string'
                                                        ? selectedAppointment.prescription.medicines
                                                        : (
                                                            <div className="space-y-1 mt-1">
                                                                {Array.isArray(selectedAppointment.prescription.medicines)
                                                                    ? selectedAppointment.prescription.medicines.map((m: any, idx: number) => (
                                                                        <div key={idx} className="text-sm bg-blue-100/50 p-2 rounded border border-blue-200">
                                                                            <span className="font-bold">{m.name}</span> - {m.dosage} ({m.duration})
                                                                        </div>
                                                                    ))
                                                                    : (
                                                                        <div className="text-sm bg-blue-100/50 p-2 rounded border border-blue-200">
                                                                            <span className="font-bold">{selectedAppointment.prescription.medicines.name}</span> - {selectedAppointment.prescription.medicines.dosage} ({selectedAppointment.prescription.medicines.duration})
                                                                        </div>
                                                                    )
                                                                }
                                                            </div>
                                                        )
                                                    }
                                                </div>
                                                <p className="mt-2 font-medium border-t pt-2">Notes:</p>
                                                <p className="text-gray-700">{selectedAppointment.prescription.notes}</p>
                                            </div>
                                        ) : (
                                            <p className="text-gray-500 italic">No prescription yet.</p>
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm text-blue-600 uppercase mb-2">Report</h4>
                                        {selectedAppointment.report ? (
                                            <div className="bg-white p-4 rounded border">
                                                <p className="font-medium">Diagnosis:</p>
                                                <p className="text-gray-700">{selectedAppointment.report.diagnosis}</p>
                                                <p className="mt-2 font-medium">Tests:</p>
                                                <p className="text-gray-700">{selectedAppointment.report.tests}</p>
                                                <p className="mt-2 font-medium">Remarks:</p>
                                                <p className="text-gray-700">{selectedAppointment.report.remarks}</p>
                                            </div>
                                        ) : (
                                            <p className="text-gray-500 italic">No report yet.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === "prescriptions" && (
                <div className="border rounded overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-100 font-bold border-b">
                            <tr>
                                <th className="p-3">Date</th>
                                <th className="p-3">Doctor</th>
                                <th className="p-3">Medicines</th>
                                <th className="p-3">Notes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {prescriptions.map((p) => (
                                <tr key={p.id}>
                                    <td className="p-3">
                                        {p.appointment?.appointmentDate?.split('T')[0] || p.appointmentDate || "N/A"}
                                    </td>
                                    <td className="p-3">{p.doctor?.name || p.doctorName || "N/A"}</td>
                                    <td className="p-3 text-blue-600 font-medium">
                                        {typeof p.medicines === 'string' ? p.medicines : (
                                            <div className="space-y-1">
                                                {Array.isArray(p.medicines) ? p.medicines.map((m: any, idx: number) => (
                                                    <div key={idx} className="text-xs">
                                                        <span className="font-bold">{m.name}</span> - {m.dosage} ({m.duration})
                                                    </div>
                                                )) : (
                                                    <div className="text-xs">
                                                        <span className="font-bold">{p.medicines.name}</span> - {p.medicines.dosage} ({p.medicines.duration})
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-3 text-gray-600">{p.notes}</td>
                                </tr>
                            ))}
                            {prescriptions.length === 0 && (
                                <tr><td colSpan={4} className="p-10 text-center text-gray-500">No prescriptions found.</td></tr>
                            )}
                        </tbody>
                    </table>

                </div>
            )}

            {activeTab === "reports" && (
                <div className="border rounded overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-100 font-bold border-b">
                            <tr>
                                <th className="p-3">Date</th>
                                <th className="p-3">Diagnosis</th>
                                <th className="p-3">Tests</th>
                                <th className="p-3">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {reports.map((r) => (
                                <tr key={r.id}>
                                    <td className="p-3">
                                        {r.appointment?.appointmentDate?.split('T')[0] || r.appointmentDate || "N/A"}
                                    </td>
                                    <td className="p-3 font-bold">{r.diagnosis}</td>
                                    <td className="p-3 text-gray-700">{r.tests}</td>
                                    <td className="p-3 text-gray-600 italic">{r.remarks}</td>
                                </tr>
                            ))}
                            {reports.length === 0 && (
                                <tr><td colSpan={4} className="p-10 text-center text-gray-500">No reports found.</td></tr>
                            )}
                        </tbody>
                    </table>
                    {/* Debug Info */}

                </div>
            )}
        </div>
    );
}