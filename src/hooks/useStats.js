import { useQuery } from '@tanstack/react-query';
import { fetchDashboard, fetchMonthlyEvolution, fetchCategoryBreakdown } from '../api/stats';

export function useDashboard(month, year) {
  return useQuery({
    queryKey: ['dashboard', month, year],
    queryFn: () => fetchDashboard(month, year),
  });
}

export function useMonthlyEvolution(year) {
  return useQuery({
    queryKey: ['monthly-evolution', year],
    queryFn: () => fetchMonthlyEvolution(year),
  });
}

export function useCategoryBreakdown(params) {
  return useQuery({
    queryKey: ['category-breakdown', params],
    queryFn: () => fetchCategoryBreakdown(params),
  });
}