import React, { lazy, Suspense } from 'react';

// Lazy load components for better performance
export const LazyInvoiceTypeStep = lazy(() => import('./steps/InvoiceTypeStep'));
export const LazyDoorRailStepNew = lazy(() => import('./steps/DoorRailStepNew'));
export const LazyAccessoriesTableStep = lazy(() => import('./steps/AccessoriesTableStep'));
export const LazyMechanicalWorkStep = lazy(() => import('./steps/MechanicalWorkStep'));
export const LazySummaryStep = lazy(() => import('./steps/SummaryStep'));

// Loading component
export const StepLoading = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '400px',
    fontSize: '1.2rem',
    color: '#6c757d'
  }}>
    در حال بارگذاری...
  </div>
);

// HOC for lazy loading
export const withLazyLoading = (Component) => (props) => (
  <Suspense fallback={<StepLoading />}>
    <Component {...props} />
  </Suspense>
);
