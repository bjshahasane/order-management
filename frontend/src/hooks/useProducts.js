import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productsAPI } from '../services/api';

export const useProducts = (params) =>
  useQuery({ queryKey: ['products', params], queryFn: () => productsAPI.getAll(params).then(r => r.data) });

export const useProduct = (id) =>
  useQuery({ queryKey: ['product', id], queryFn: () => productsAPI.getOne(id).then(r => r.data), enabled: !!id });

export const useCategories = () =>
  useQuery({ queryKey: ['categories'], queryFn: () => productsAPI.getCategories().then(r => r.data) });

export const useCreateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productsAPI.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};

export const useUpdateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => productsAPI.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};

export const useDeleteProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: productsAPI.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};