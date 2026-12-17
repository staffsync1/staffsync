import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Badge from '../components/Badge';
import api from '../services/api';

const Profile = () => {
  const { user } = useAuth();

  const [profile, setProfile] = useState({
    name: '', phone: '', address: '', designation: '', gender: ''
  });
  const [employeeInfo, setEmployeeInfo] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwdMsg, setPwdMsg] = useState({ type: '', text: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/employees/me');
        const emp = res.data.data;
        setEmployeeInfo(emp);
        setProfile({
          name: user?.name || '',
          phone: emp?.phone || '',
          address: emp?.address || '',
          designation: emp?.designation || '',
          gender: emp?.gender || ''
        });
      } catch {
        setProfile((p) => ({ ...p, name: user?.name || '' }));
      }
    })();
  }, [user]);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
    if (msg.text) setMsg({ type: '', text: '' });
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      await api.put('/auth/profile', profile);
      // Refresh cached user name
      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      localStorage.setItem('user', JSON.stringify({ ...stored, name: profile.name }));
      setMsg({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwdMsg({ type: '', text: '' });
    if (pwd.newPassword !== pwd.confirm) {
      setPwdMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    if (pwd.newPassword.length < 6) {
      setPwdMsg({ type: 'error', text: 'New password must be at least 6 characters' });
      return;
    }
    setSavingPwd(true);
    try {
      await api.put('/auth/password', {
        currentPassword: pwd.currentPassword,
        newPassword: pwd.newPassword
      });
      setPwd({ currentPassword: '', newPassword: '', confirm: '' });
      setPwdMsg({ type: 'success', text: 'Password changed successfully' });
    } catch (err) {
      setPwdMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <div>
          <h1 className="font-display text-[2rem] font-normal text-slate-100 tracking-tight">My Account</h1>
          <p className="text-sm text-slate-400 mt-1">Manage your personal profile and security.</p>
        </div>

        {/* Account summary */}
        <Card>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 text-2xl font-bold overflow-hidden shrink-0">
              {employeeInfo?.avatar ? (
                <img src={employeeInfo.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                (user?.name || 'U')[0].toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-slate-100 truncate">{user?.name}</h3>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-sm text-slate-400">{user?.email}</span>
                <Badge variant="primary" className="uppercase text-[10px]">{user?.role}</Badge>
                {employeeInfo?.employeeId && (
                  <Badge variant="info" className="font-mono">{employeeInfo.employeeId}</Badge>
                )}
              </div>
              {employeeInfo && (
                <p className="text-xs text-slate-500 mt-1">
                  {employeeInfo.designation || 'No designation'}
                  {employeeInfo.department?.name ? ` · ${employeeInfo.department.name}` : ''}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Edit profile */}
        <Card title="Profile Details">
          <form onSubmit={saveProfile} className="space-y-4">
            {msg.text && (
              <div className={`text-xs px-4 py-3 rounded-lg ${
                msg.type === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}>
                {msg.text}
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Full Name" name="name" value={profile.name} onChange={handleChange} required />
              <Input label="Email" value={user?.email} disabled placeholder="Email cannot be changed" />
              <Input label="Designation" name="designation" value={profile.designation} onChange={handleChange} placeholder="Your job title" />
              <Input label="Phone" name="phone" value={profile.phone} onChange={handleChange} placeholder="+1-555-0100" />
            </div>
            <Input label="Address" name="address" value={profile.address} onChange={handleChange} placeholder="Your address" />
            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
            </div>
          </form>
        </Card>

        {/* Change password */}
        <Card title="Change Password">
          <form onSubmit={changePassword} className="space-y-4">
            {pwdMsg.text && (
              <div className={`text-xs px-4 py-3 rounded-lg ${
                pwdMsg.type === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}>
                {pwdMsg.text}
              </div>
            )}
            <div className="grid sm:grid-cols-3 gap-4">
              <Input
                label="Current Password"
                type="password"
                value={pwd.currentPassword}
                onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
                required
              />
              <Input
                label="New Password"
                type="password"
                value={pwd.newPassword}
                onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
                required
              />
              <Input
                label="Confirm New"
                type="password"
                value={pwd.confirm}
                onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                required
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="secondary" disabled={savingPwd}>
                {savingPwd ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Account info */}
        <Card>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest self-center">Account ID</span>
              <span className="col-span-2 text-sm text-slate-300 font-mono select-all break-all">{user?._id}</span>
            </div>
            {user?.createdAt && (
              <div className="grid grid-cols-3 gap-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest self-center">Registered On</span>
                <span className="col-span-2 text-sm text-slate-300">
                  {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
