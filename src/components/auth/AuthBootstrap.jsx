import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from '../../redux/slices/authSlice';

/**
 * Loads /auth/me on layout mount so every screen has fresh profile + permissions.
 */
export default function AuthBootstrap({ children }) {
  const dispatch = useDispatch();
  const { isAdminAuth, token, meLoaded, meLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAdminAuth && token && !meLoaded && !meLoading) {
      dispatch(fetchMe());
    }
  }, [dispatch, isAdminAuth, token, meLoaded, meLoading]);

  return children;
}
