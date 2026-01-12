interface User {
  id: string;
  restaurantName: string;
  email: string;
  cpfCnpj: string;
  phone: string;
  emailConfirmed: boolean;
}

export const setAuthToken = (token: string) => {
  localStorage.setItem('auth_token', token);
};

export const getAuthToken = () => {
  return localStorage.getItem('auth_token');
};

export const removeAuthToken = () => {
  localStorage.removeItem('auth_token');
};

export const setCurrentUser = (user: User) => {
  localStorage.setItem('current_user', JSON.stringify(user));
};

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('current_user');
  if (!userStr) return null;
  return JSON.parse(userStr);
};

export const removeCurrentUser = () => {
  localStorage.removeItem('current_user');
};

export const isAuthenticated = () => {
  return !!getAuthToken();
};

export const logout = () => {
  removeAuthToken();
  removeCurrentUser();
};
