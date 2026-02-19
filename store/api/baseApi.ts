import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

/**
 * baseApi is the SINGLE source of truth for all RTK Query endpoints.
 *
 * We use `injectEndpoints()` pattern to split endpoints across features
 * while keeping a single API instance (better cache management).
 *
 * Think of it like a "hub" that all feature APIs connect to.
 */
export const baseApi = createApi({
  reducerPath: 'api',

  // fetchBaseQuery is a thin wrapper around fetch()
  // baseUrl means all endpoints will be: /api/products, /api/categories, etc.
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    // This is where we'll add auth headers later
    // prepareHeaders: (headers, { getState }) => {
    //   const token = (getState() as RootState).auth.token;
    //   if (token) headers.set('authorization', `Bearer ${token}`);
    //   return headers;
    // },
  }),

  /**
   * tagTypes are used for cache invalidation.
   * When we add/update/delete a product, we "invalidate" the 'Products' tag
   * which tells RTK Query to refetch automatically.
   */
  tagTypes: ['Products', 'Categories', 'Settings', 'Users'],

  // Endpoints are injected from each feature file (see productsApi.ts)
  endpoints: () => ({}),
});
