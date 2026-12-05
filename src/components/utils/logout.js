'use client';

import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import axiosInstance from '../helper/axiosInstance';
import { logout as logoutAction } from '../../store/slice/authSlice';

export const useLogout = () => {
  const router = useRouter();
  const dispatch = useDispatch();

  const logout = async () => {
    try {
      await axiosInstance.post('/api/auth/logout');
    } catch (err) {
      console.error('Logout failed:', err);
    } finally {
      dispatch(logoutAction());
      router.replace('/login');
    }
  };

  return logout;
};
