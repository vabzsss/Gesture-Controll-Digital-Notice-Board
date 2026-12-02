import React from 'react';
import { Outlet } from 'react-router-dom';

export const PublicLayout = () => {
  return (
    <div className="public-app-container">
      <Outlet />
    </div>
  );
};

export default PublicLayout;

