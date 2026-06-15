import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersAPI } from '../services/api';

export const useOrders = (params) =>
  useQuery({ queryKey: ['orders', params], queryFn: () => ordersAPI.getAll(params).then(r => r.data) });

export const useOrder = (id) =>
  useQuery({ queryKey: ['order', id], queryFn: () => ordersAPI.getOne(id).then(r => r.data), enabled: !!id });

export const useDashboardStats = () =>
  useQuery({ queryKey: ['dashboard-stats'], queryFn: () => ordersAPI.dashboardStats().then(r => r.data) });

export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersAPI.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
};

export const useUpdateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => ordersAPI.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
};

export const useDeleteOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersAPI.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
};