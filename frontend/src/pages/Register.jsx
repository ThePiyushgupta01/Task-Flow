import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data) => {
    try {
      setError('');
      await registerUser(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-2xl dark:shadow-blue-900/20 rounded-3xl border border-white/20 dark:border-slate-800 mx-4 transform transition-all duration-500 animate-slide-up">
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl flex items-center justify-center transform hover:scale-105 hover:rotate-3 transition-all duration-300 shadow-lg shadow-blue-500/30">
          <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z" opacity="0.9"/>
            <path d="M7 7h10v10H7V7z" fill="white" opacity="0.3"/>
          </svg>
        </div>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">Create Account</h1>
        <p className="text-slate-500 dark:text-slate-400">Join TaskFlow and get organized</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-sm flex items-center gap-3 animate-fade-in">
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="group">
          <label className="block text-sm font-semibold mb-1.5 text-slate-700 dark:text-slate-300 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors">Full Name</label>
          <Input 
            type="text" 
            placeholder="John Doe" 
            {...register('name')}
            error={errors.name?.message}
            className="transition-shadow focus:ring-4 focus:ring-blue-500/20"
          />
        </div>
        <div className="group">
          <label className="block text-sm font-semibold mb-1.5 text-slate-700 dark:text-slate-300 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors">Email Address</label>
          <Input 
            type="email" 
            placeholder="you@example.com" 
            {...register('email')}
            error={errors.email?.message}
            className="transition-shadow focus:ring-4 focus:ring-blue-500/20"
          />
        </div>
        <div className="group">
          <label className="block text-sm font-semibold mb-1.5 text-slate-700 dark:text-slate-300 group-focus-within:text-blue-600 dark:group-focus-within:text-blue-400 transition-colors">Password</label>
          <Input 
            type="password" 
            placeholder="••••••••" 
            {...register('password')}
            error={errors.password?.message}
            className="transition-shadow focus:ring-4 focus:ring-blue-500/20"
          />
        </div>
        
        <Button type="submit" className="w-full mt-4 h-12 text-base font-semibold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all duration-300" isLoading={isSubmitting}>
          Create Free Account
        </Button>
      </form>

      <p className="mt-8 text-center text-sm font-medium text-slate-600 dark:text-slate-400">
        Already have an account? <Link to="/login" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline transition-colors">Sign in</Link>
      </p>
    </div>
  );
};

export default Register;
