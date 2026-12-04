import { useEffect, useState } from 'react';
import api from '../api/axios';
import { KG_SERVICES } from './constants';

let cache = null;

// Merge live admin-editable per-kg rates into the static service descriptions.
export default function usePricing() {
  const [services, setServices] = useState(cache || KG_SERVICES);

  useEffect(() => {
    if (cache) return;
    let alive = true;
    api
      .get('/pricing')
      .then(({ data }) => {
        const merged = KG_SERVICES.map((s) => {
          const live = data?.find?.((p) => p.serviceType === s.id);
          return live?.pricePerKg ? { ...s, price: live.pricePerKg } : s;
        });
        cache = merged;
        if (alive) setServices(merged);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return services;
}
