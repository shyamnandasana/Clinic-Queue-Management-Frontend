"use client";

import { useEffect, useState } from "react";
import { getClinicInfo, getUsers, createUser } from "@/services/admin.service";

type User = { id: string; name: string; email: string; role: string };
type Clinic = {
    name: string;
    code: string;
    totalUsers: number;
    totalDoctors: number;
    totalPatients: number;
    totalReceptionists: number;
};

export default function AdminPage() {
    const [clinic, setClinic] = useState<Clinic | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "doctor",
    });

    const loadData = async () => {
        try {
            setError(null);
            const [c, u] = await Promise.all([getClinicInfo(), getUsers()]);
            setClinic(c);
            setUsers(u);
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.error || err.message || "Failed to load dashboard data. You might not have admin permissions.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createUser(formData);
            alert("User added successfully");
            setFormData({ name: "", email: "", password: "", role: "doctor" });
            setShowModal(false);
            loadData();
        } catch (err: any) {
            alert(err.response?.data?.error || "Error creating user");
        }
    };

    if (loading) return <div>Loading dashboard...</div>;

    return (
        <div className="space-y-10">
            <section className="flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold mb-2">{clinic?.name} Dashboard</h1>
                    <p className="text-gray-600">Clinic Code: {clinic?.code}</p>
                </div>
                <button
                    onClick={() => {
                        setFormData({ name: "", email: "", password: "", role: "doctor" });
                        setShowModal(true);
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700"
                >
                    + Add New User
                </button>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded border border-black">
                    <p className="text-xs text-black font-bold uppercase">Doctors</p>
                    <p className="text-2xl font-black text-black">
                        {users.filter(u => u.role?.toLowerCase() === 'doctor').length || clinic?.totalDoctors || 0}
                    </p>
                </div>
                <div className="bg-white p-4 rounded border border-black">
                    <p className="text-xs text-black font-bold uppercase">Receptionists</p>
                    <p className="text-2xl font-black text-black">
                        {users.filter(u => u.role?.toLowerCase() === 'receptionist').length || clinic?.totalReceptionists || 0}
                    </p>
                </div>
                <div className="bg-white p-4 rounded border border-black">
                    <p className="text-xs text-black font-bold uppercase">Patients</p>
                    <p className="text-2xl font-black text-black">
                        {users.filter(u => u.role?.toLowerCase() === 'patient').length || clinic?.totalPatients || 0}
                    </p>
                </div>
            </section>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">ADD New User</h2>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-black text-2xl">×</button>
                        </div>

                        <form onSubmit={handleAddUser} className="space-y-4">
                            <div>
                                <label className="block text-sm mb-1 font-medium">Full Name</label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1 font-medium">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full border p-2 rounded"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1 font-medium">Password</label>
                                <input
                                    type="password"
                                    className="w-full border p-2 rounded"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm mb-1 font-medium">Role</label>
                                <select
                                    className="w-full border p-2 rounded"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="doctor">Doctor</option>
                                    <option value="receptionist">Receptionist</option>
                                    <option value="patient">Patient</option>
                                </select>
                            </div>
                            <div className="flex gap-2 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 border bg-white px-4 py-2 rounded font-medium hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-[2] bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700"
                                >
                                    Save User
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <section>
                <div className="flex justify-between items-end mb-4">
                    <h2 className="text-xl font-bold">Clinic Users</h2>
                    <span className="text-sm font-medium bg-gray-100 px-2 py-1 rounded border">Total: {users.length}</span>
                </div>
                <div className="border border-gray-200 rounded overflow-hidden shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Role</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id} className="hover:bg-gray-50 border-b last:border-0 transition-colors">
                                    <td className="p-3 font-medium">{u.name}</td>
                                    <td className="p-3 text-gray-600">{u.email}</td>
                                    <td className="p-3">
                                        <span className="capitalize bg-gray-100 px-2 py-0.5 rounded text-xs border">
                                            {u.role}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}