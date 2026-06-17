import { useSelector } from 'react-redux';

export function useAuth() {
  const auth = useSelector((state) => state.auth);
  const user = auth.user;

  return {
    ...auth,
    user,
    isAdmin: auth.accountType === 'admin',
  };
}

export default useAuth;
