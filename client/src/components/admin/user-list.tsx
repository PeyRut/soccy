import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit, Trash2, Shield, User as UserIcon, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useState } from 'react';
import { useToast } from '../../hooks/use-toast';
import { apiRequest } from '../../lib/queryClient';
import { useAuth } from '../../hooks/use-auth';
import type { User } from '../../lib/auth';

interface UserListProps {
  onEdit: (user: User) => void;
}

export default function UserList({ onEdit }: UserListProps) {
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch users
  const { data: users, isLoading, error } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await apiRequest('DELETE', `/api/users/${userId}`);
    },
    onSuccess: (_, deletedUserId) => {
      const deletedUser = users?.find(u => u.id === deletedUserId);
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      toast({
        title: "User deleted",
        description: `User ${deletedUser?.username} has been deleted successfully.`,
      });
      setUserToDelete(null);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete user",
        description: error.message || "An error occurred while deleting the user.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteUser = (user: User) => {
    if (user.id === currentUser?.id) {
      toast({
        title: "Cannot delete yourself",
        description: "You cannot delete your own account.",
        variant: "destructive",
      });
      return;
    }
    setUserToDelete(user);
  };

  const confirmDelete = () => {
    if (userToDelete) {
      deleteUserMutation.mutate(userToDelete.id);
    }
  };

  if (isLoading) {
    return <UserListSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <UserIcon className="w-12 h-12 mx-auto mb-4 text-slate-500" />
        <h3 className="text-lg font-semibold text-white mb-2">Failed to Load Users</h3>
        <p className="text-slate-400">An error occurred while fetching the user list.</p>
      </div>
    );
  }

  if (!users || users.length === 0) {
    return (
      <div className="text-center py-8">
        <UserIcon className="w-12 h-12 mx-auto mb-4 text-slate-500" />
        <h3 className="text-lg font-semibold text-white mb-2">No Users Found</h3>
        <p className="text-slate-400">No users have been created yet.</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Desktop Table View */}
        <div className="hidden md:block">
          <div className="glass-card rounded-lg overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 p-4 border-b border-[hsla(0,0%,100%,0.1)] bg-[hsla(0,0%,100%,0.05)]">
              <div className="col-span-4 text-sm font-semibold text-[hsl(267,84%,81%)]">
                User
              </div>
              <div className="col-span-3 text-sm font-semibold text-[hsl(267,84%,81%)]">
                Role
              </div>
              <div className="col-span-3 text-sm font-semibold text-[hsl(267,84%,81%)]">
                Created
              </div>
              <div className="col-span-2 text-sm font-semibold text-[hsl(267,84%,81%)] text-right">
                Actions
              </div>
            </div>

            {/* Table Body */}
            <div className="divide-y divide-[hsla(0,0%,100%,0.1)]">
              {users.map((user, index) => (
                <UserRow
                  key={user.id}
                  user={user}
                  index={index}
                  currentUser={currentUser}
                  onEdit={() => onEdit(user)}
                  onDelete={() => handleDeleteUser(user)}
                  isDeleting={deleteUserMutation.isPending && userToDelete?.id === user.id}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-3">
          {users.map((user, index) => (
            <UserCard
              key={user.id}
              user={user}
              index={index}
              currentUser={currentUser}
              onEdit={() => onEdit(user)}
              onDelete={() => handleDeleteUser(user)}
              isDeleting={deleteUserMutation.isPending && userToDelete?.id === user.id}
            />
          ))}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!userToDelete} onOpenChange={() => setUserToDelete(null)}>
        <AlertDialogContent className="glass-card border-[hsla(0,0%,100%,0.2)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete User</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete <span className="font-semibold text-[hsl(267,84%,81%)]">
                {userToDelete?.username}
              </span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="btn-secondary">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={deleteUserMutation.isPending}
            >
              {deleteUserMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface UserRowProps {
  user: User;
  index: number;
  currentUser: User | null;
  onEdit: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}

function UserRow({ user, index, currentUser, onEdit, onDelete, isDeleting }: UserRowProps) {
  const isCurrentUser = user.id === currentUser?.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="grid grid-cols-12 gap-4 p-4 hover:bg-[hsla(0,0%,100%,0.05)] transition-all duration-200"
    >
      {/* User Info */}
      <div className="col-span-4 flex items-center space-x-3">
        <div className="w-10 h-10 bg-gradient-to-br from-[hsl(267,84%,81%)] to-[hsl(267,70%,74%)] rounded-full flex items-center justify-center">
          <UserIcon className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-medium text-white">{user.username}</p>
          {isCurrentUser && (
            <Badge variant="outline" className="text-xs text-[hsl(267,84%,81%)] border-[hsl(267,84%,81%)]">
              You
            </Badge>
          )}
        </div>
      </div>

      {/* Role */}
      <div className="col-span-3 flex items-center">
        <Badge 
          variant={user.isAdmin ? "default" : "secondary"}
          className={user.isAdmin 
            ? "bg-[hsl(267,84%,81%)] text-white" 
            : "bg-[hsla(0,0%,100%,0.1)] text-slate-300"
          }
        >
          <Shield className="w-3 h-3 mr-1" />
          {user.isAdmin ? 'Administrator' : 'User'}
        </Badge>
      </div>

      {/* Created Date */}
      <div className="col-span-3 flex items-center">
        <p className="text-slate-400 text-sm">
          {new Date(user.createdAt).toLocaleDateString()}
        </p>
      </div>

      {/* Actions */}
      <div className="col-span-2 flex items-center justify-end space-x-2">
        <Button
          onClick={onEdit}
          size="sm"
          variant="ghost"
          className="btn-secondary"
          disabled={isDeleting}
        >
          <Edit className="w-4 h-4" />
        </Button>
        
        <Button
          onClick={onDelete}
          size="sm"
          variant="ghost"
          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
          disabled={isCurrentUser || isDeleting}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}

function UserCard({ user, index, currentUser, onEdit, onDelete, isDeleting }: UserRowProps) {
  const isCurrentUser = user.id === currentUser?.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="glass-card p-4 hover-lift"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3 flex-1">
          <div className="w-10 h-10 bg-gradient-to-br from-[hsl(267,84%,81%)] to-[hsl(267,70%,74%)] rounded-full flex items-center justify-center">
            <UserIcon className="w-5 h-5 text-white" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <p className="font-medium text-white truncate">{user.username}</p>
              {isCurrentUser && (
                <Badge variant="outline" className="text-xs text-[hsl(267,84%,81%)] border-[hsl(267,84%,81%)]">
                  You
                </Badge>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <Badge 
                variant={user.isAdmin ? "default" : "secondary"}
                className={user.isAdmin 
                  ? "bg-[hsl(267,84%,81%)] text-white text-xs" 
                  : "bg-[hsla(0,0%,100%,0.1)] text-slate-300 text-xs"
                }
              >
                <Shield className="w-3 h-3 mr-1" />
                {user.isAdmin ? 'Admin' : 'User'}
              </Badge>
              
              <span className="text-slate-400 text-xs">
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="btn-secondary"
              disabled={isDeleting}
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="glass-card border-[hsla(0,0%,100%,0.2)]">
            <DropdownMenuItem onClick={onEdit} className="text-white hover:bg-[hsla(0,0%,100%,0.1)]">
              <Edit className="w-4 h-4 mr-2" />
              Edit User
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={onDelete}
              disabled={isCurrentUser}
              className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete User
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </motion.div>
  );
}

function UserListSkeleton() {
  return (
    <div className="space-y-4">
      {/* Desktop Skeleton */}
      <div className="hidden md:block glass-card rounded-lg overflow-hidden">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-[hsla(0,0%,100%,0.1)]">
          <Skeleton className="col-span-4 h-5 bg-[hsla(240,3.7%,15.9%,1)]" />
          <Skeleton className="col-span-3 h-5 bg-[hsla(240,3.7%,15.9%,1)]" />
          <Skeleton className="col-span-3 h-5 bg-[hsla(240,3.7%,15.9%,1)]" />
          <Skeleton className="col-span-2 h-5 bg-[hsla(240,3.7%,15.9%,1)]" />
        </div>
        
        <div className="divide-y divide-[hsla(0,0%,100%,0.1)]">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="grid grid-cols-12 gap-4 p-4">
              <div className="col-span-4 flex items-center space-x-3">
                <Skeleton className="w-10 h-10 rounded-full bg-[hsla(240,3.7%,15.9%,1)]" />
                <Skeleton className="h-5 w-24 bg-[hsla(240,3.7%,15.9%,1)]" />
              </div>
              <Skeleton className="col-span-3 h-6 w-20 bg-[hsla(240,3.7%,15.9%,1)]" />
              <Skeleton className="col-span-3 h-4 w-16 bg-[hsla(240,3.7%,15.9%,1)]" />
              <div className="col-span-2 flex justify-end space-x-2">
                <Skeleton className="h-8 w-8 bg-[hsla(240,3.7%,15.9%,1)]" />
                <Skeleton className="h-8 w-8 bg-[hsla(240,3.7%,15.9%,1)]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Skeleton */}
      <div className="md:hidden space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass-card p-4">
            <div className="flex items-center space-x-3">
              <Skeleton className="w-10 h-10 rounded-full bg-[hsla(240,3.7%,15.9%,1)]" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-32 bg-[hsla(240,3.7%,15.9%,1)]" />
                <div className="flex space-x-2">
                  <Skeleton className="h-4 w-16 bg-[hsla(240,3.7%,15.9%,1)]" />
                  <Skeleton className="h-4 w-20 bg-[hsla(240,3.7%,15.9%,1)]" />
                </div>
              </div>
              <Skeleton className="w-8 h-8 bg-[hsla(240,3.7%,15.9%,1)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
