'use client';
import { useEffect, useState } from 'react';
import { adminApi } from '@/src/lib/apiEndpoints';
import AuthGuard from '@/src/components/AuthGuard';
import DashboardLayout from '@/src/components/layout/Navbar';
import { adminNav } from '@/src/config/data';
import { Activity, User, Shield, ShieldOff, Search, Filter, MoreVertical, Mail } from 'lucide-react';
import { toast } from 'sonner';
import type { User as UserType } from '@/src/features/auth/auth.types';

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  async function loadUsers() {
    setLoading(true);
    const params: any = {};
    if (roleFilter) params.role = roleFilter;

    const res = await adminApi.users(params);
    if (res.success) {
      // In a real app, res.data might be { items: User[], total: number }
      // For now we assume it's the list or handled by the wrapper
      setUsers((res.data as any).items || res.data);
      console.log(res.data)
    } else {
      toast.error('Failed to load users');
    }
    setLoading(false);
  }

  async function toggleUserStatus(user: UserType) {
    const newStatus = !user.is_active;
    const res = await adminApi.setUserStatus(user.id, newStatus);
    if (res.success) {
      toast.success(`User ${newStatus ? 'enabled' : 'disabled'} successfully`);
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_active: newStatus } : u));
    } else {
      toast.error(res.message || 'Failed to update user status');
    }
  }

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.display_name?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <AuthGuard role="admin">
      <DashboardLayout navConfig={adminNav}>
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">User Management</h1>
              <p className="text-zinc-500 mt-1">Review and manage all system accounts</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
              >
                <option value="">All Roles</option>
                <option className="text-blue-500" value="creator">Creators</option>
                <option className="text-green-500" value="sme">SMEs</option>
                <option className="text-purple-500" value="admin">Admins</option>
              </select>
              <button
                onClick={loadUsers}
                className="bg-zinc-900 border border-zinc-800 p-3 rounded-xl text-zinc-400 hover:text-white transition-all"
              >
                <Filter size={18} />
              </button>
            </div>
          </div>

          {/* Users Table */}
          <div className="rounded-3xl bento-card border border-zinc-800/50 bg-zinc-900/30 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800/50 bg-zinc-900/50">
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">User</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Role</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Platforms</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                        <Activity className="mx-auto animate-spin mb-2" size={24} />
                        Loading users...
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                        No users found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-zinc-800/20 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-xs font-black text-orange-500">
                              {(user.display_name || user.email).slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-white">{user.display_name || 'No Name'}</p>
                              <p className="text-xs text-zinc-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${user.role === 'admin' ? 'bg-purple-500/10 text-purple-500' :
                            user.role === 'creator' ? 'bg-blue-500/10 text-blue-500' :
                              'bg-green-500/10 text-green-500'
                            }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {user.role === 'creator' ? (
                            <div className="flex items-center gap-2">
                              <div className="bg-orange-500/10 text-orange-500 px-2 py-1 rounded-md border border-orange-500/20 flex items-center gap-1.5">
                                <span className="text-[10px] font-black">{user._count?.connected_platforms || 0}</span>
                                <span className="text-[8px] font-black uppercase tracking-tighter">Connected</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-zinc-600 text-[10px] italic">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${user.is_active ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-red-500'}`} />
                            <span className={`text-xs font-medium ${user.is_active ? 'text-green-500' : 'text-red-500'}`}>
                              {user.is_active ? 'Active' : 'Disabled'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => toggleUserStatus(user)}
                              title={user.is_active ? 'Disable User' : 'Enable User'}
                              className={`p-2 rounded-lg border border-zinc-800 transition-all ${user.is_active
                                ? 'hover:bg-red-500/10 hover:border-red-500/50 text-zinc-500 hover:text-red-500'
                                : 'hover:bg-green-500/10 hover:border-green-500/50 text-zinc-500 hover:text-green-500'
                                }`}
                            >
                              {user.is_active ? <ShieldOff size={16} /> : <Shield size={16} />}
                            </button>
                            <button className="p-2 rounded-lg border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700 transition-all">
                              <Mail size={16} />
                            </button>
                            <button className="p-2 rounded-lg border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700 transition-all">
                              <MoreVertical size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </AuthGuard>
  );
}
