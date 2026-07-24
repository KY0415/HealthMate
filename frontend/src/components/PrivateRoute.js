// frontend/src/components/PrivateRoute.js

import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ component: Component, ...rest }) => {
  const token = localStorage.getItem('access');  // Check if the user is authenticated

  // If the user is authenticated, render the component, otherwise redirect to the login page
  return token ? <Component {...rest} /> : <Navigate to="/login" />;  // Redirect to login if no token
};

export default PrivateRoute;