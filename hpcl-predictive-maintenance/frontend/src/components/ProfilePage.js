import React from 'react';
import Navbar from './Navbar';
import Feedback from './Feedback';
import profile from '../images/profile.png';
import { useAuth } from '../auth';

const ProfilePage = () => {
  const { email, role } = useAuth();

  return (
    <>
      <Navbar />
      <h1 className="text-center font-bold text-3xl sm:text-4xl mt-10 mb-8 text-hpcl-blue-900">Your Profile</h1>

      <div className="max-w-2xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-center gap-6 bg-white rounded-lg shadow p-6 border-t-4 border-hpcl-orange">
          <img src={profile} alt="" width="120" height="120" className="rounded-lg" />
          <dl className="min-w-0 text-lg">
            <dt className="text-sm text-gray-500">Email</dt>
            <dd className="font-bold break-all mb-3">{email}</dd>
            <dt className="text-sm text-gray-500">Role</dt>
            <dd className="font-bold">{role || 'Not set'}</dd>
          </dl>
        </div>
        <Feedback />
      </div>
    </>
  );
};

export default ProfilePage;
