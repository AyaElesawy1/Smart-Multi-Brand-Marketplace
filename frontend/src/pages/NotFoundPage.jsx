import React from 'react';
import { EmptyState } from '../components/ui';

export default function NotFoundPage() {
  return (
    <EmptyState
      icon="search_off"
      title="This page could not be found"
      text="The page you are looking for may have moved or no longer exists."
      actionLabel="Back to MIXORA"
      actionTo="/"
    />
  );
}
