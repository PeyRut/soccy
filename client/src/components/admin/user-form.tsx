import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, User as UserIcon, Shield, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '../../hooks/use-toast';
import { apiRequest } from '../../lib/queryClient';
import type { User } from '../../lib/auth';

interface UserFormProps {
  editingUser?: User | null;
  onClose: () => void;
}

export default function UserForm({ editingUser, onClose }: UserFormProps) {
  const [username, setUsername] = useState(editingUser?.username || '');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(editingUser?.isAdmin || false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!editingUser;

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (userData: { username: string; password: string; isAdmin: boolean }) => {
      const response = await apiRequest('POST', '/api/users', userData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "User created",
        description: `User ${username} has been created successfully.`,
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create user",
        description: error.message || "An error occurred while creating the user.",
        variant: "destructive",
      });
    },
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async (userData: { username: string; password?: string; isAdmin: boolean }) => {
      const response = await apiRequest('PUT', `/api/users/${editingUser!.id}`, userData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "User updated",
        description: `User ${username} has been updated successfully.`,
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update user",
        description: error.message || "An error occurred while updating the user.",
        variant: "destructive",
      });
    },
  });

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!username.trim()) {
      newErrors.username = 'Username is required';
    } else if (username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }

    if (!isEditing && !password) {
      newErrors.password = 'Password is required for new users';
    } else if (password && password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const userData = {
      username: username.trim(),
      isAdmin,
      ...(password && { password }),
    };

    if (isEditing) {
      updateUserMutation.mutate(userData);
    } else {
      createUserMutation.mutate({ ...userData, password });
    }
  };

  const isLoading = createUserMutation.isPending || updateUserMutation.isPending;

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Username Field */}
      <div className="space-y-2">
        <Label htmlFor="username" className="text-slate-300 font-medium flex items-center">
          <UserIcon className="w-4 h-4 mr-2" />
          Username
        </Label>
        <Input
          id="username"
          type="text"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (errors.username) {
              setErrors(prev => ({ ...prev, username: '' }));
            }
          }}
          className={`glass-card border-[hsla(0,0%,100%,0.2)] bg-[hsla(0,0%,100%,0.05)] text-white placeholder:text-slate-400 focus-ring ${
            errors.username ? 'border-red-500' : ''
          }`}
          placeholder="Enter username"
          disabled={isLoading}
          required
        />
        {errors.username && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-400 text-sm"
          >
            {errors.username}
          </motion.p>
        )}
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <Label htmlFor="password" className="text-slate-300 font-medium">
          Password {isEditing && (
            <span className="text-slate-400 text-sm font-normal">
              (leave blank to keep current password)
            </span>
          )}
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors(prev => ({ ...prev, password: '' }));
              }
            }}
            className={`glass-card border-[hsla(0,0%,100%,0.2)] bg-[hsla(0,0%,100%,0.05)] text-white placeholder:text-slate-400 focus-ring pr-10 ${
              errors.password ? 'border-red-500' : ''
            }`}
            placeholder={isEditing ? "Enter new password" : "Enter password"}
            disabled={isLoading}
            required={!isEditing}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[hsl(267,84%,81%)] transition-colors duration-200"
            disabled={isLoading}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-400 text-sm"
          >
            {errors.password}
          </motion.p>
        )}
      </div>

      {/* Admin Role Toggle */}
      <div className="space-y-3">
        <Label className="text-slate-300 font-medium flex items-center">
          <Shield className="w-4 h-4 mr-2" />
          Administrator Privileges
        </Label>
        <div className="flex items-center space-x-3 p-3 glass-card rounded-lg">
          <Switch
            id="admin-toggle"
            checked={isAdmin}
            onCheckedChange={setIsAdmin}
            disabled={isLoading}
            className="data-[state=checked]:bg-[hsl(267,84%,81%)]"
          />
          <div className="flex-1">
            <Label htmlFor="admin-toggle" className="text-white font-medium cursor-pointer">
              {isAdmin ? 'Administrator' : 'Standard User'}
            </Label>
            <p className="text-slate-400 text-sm">
              {isAdmin 
                ? 'Full access to all system features and user management'
                : 'Limited access to dashboard and calendar features'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-[hsla(0,0%,100%,0.1)]">
        <Button
          type="button"
          onClick={onClose}
          variant="outline"
          className="btn-secondary"
          disabled={isLoading}
        >
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        
        <Button
          type="submit"
          className="btn-primary"
          disabled={isLoading || !username.trim() || (!isEditing && !password)}
        >
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
            />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {isEditing ? 'Update User' : 'Create User'}
        </Button>
      </div>
    </motion.form>
  );
}
