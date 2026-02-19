import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from './index';

/**
 * Always use these typed hooks instead of raw useDispatch/useSelector.
 *
 * WHY: useSelector(state => state.cart) would give type 'any'
 *      useAppSelector(state => state.cart) gives proper TypeScript types
 */
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T>(selector: (state: RootState) => T): T => useSelector(selector);
