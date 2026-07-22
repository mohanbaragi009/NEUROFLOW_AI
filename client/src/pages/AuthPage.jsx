import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';

export function AuthPage({ mode }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm(); const navigate = useNavigate(); const location = useLocation();
  const { token, setSession } = useAuthStore(); const isRegister = mode === 'register';
  if (token) return <Navigate to="/" replace />;
  const submit = async (values) => { try { const { data } = await api.post(`/auth/${isRegister ? 'register' : 'login'}`, values); setSession(data); navigate(location.state?.from?.pathname || '/'); } catch (error) { window.alert(error.response?.data?.message || 'Unable to continue'); } };
  return <div className="auth-page"><form className="auth-card" onSubmit={handleSubmit(submit)}><h1>NeuroFlow AI</h1><p>{isRegister ? 'Create your document intelligence workspace.' : 'Welcome back to your workspaces.'}</p>{isRegister && <label>Name<input {...register('name', { required: true })} />{errors.name && <small>Name is required</small>}</label>}<label>Email<input type="email" {...register('email', { required: true })} />{errors.email && <small>Email is required</small>}</label><label>Password<input type="password" {...register('password', { required: true, minLength: 6 })} />{errors.password && <small>Use at least 6 characters</small>}</label><button disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button><p className="muted">{isRegister ? 'Already have an account?' : 'New to NeuroFlow?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Log in' : 'Create an account'}</Link></p></form></div>;
}
