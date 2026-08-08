'use client';

import { useEffect, useState } from 'react';
import { api, Employee } from './api';

export function useCurrentEmployee() {
  const [me, setMe] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getMe()
      .then((res) => setMe(res.user))
      .catch(() => setMe(null))
      .finally(() => setLoading(false));
  }, []);

  const canManage = me?.role === 'admin' || me?.role === 'hr_manager';
  const isAdmin = me?.role === 'admin';

  return { me, loading, canManage, isAdmin };
}
