
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, LogOut, Trash2, Loader2, MessageSquare, Info, Instagram } from 'lucide-react';
import { DeleteAccountDialog } from '@/components/settings/delete-account-dialog';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase/client';
import type { User as FirebaseUser } from 'firebase/auth';
import { signOut, deleteUser } from 'firebase/auth';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/contexts/auth-context';


export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationTime, setNotificationTime] = useState('09:00');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const getProfile = useCallback(async (user: FirebaseUser) => {
    try {
      setLoading(true);
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const data = userDoc.data();
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
        setNotificationsEnabled(data.notifications?.enabled || false);
        setNotificationTime(data.notifications?.time || '09:00');
      }
      setEmail(user.email || '');

      const localPhoto = localStorage.getItem(`profilePhoto_${user.uid}`);
      if (localPhoto) {
        setProfilePhoto(localPhoto);
      }

    } catch (error) {
      console.error(error);
      toast({ title: 'Error fetching profile', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [toast]);


  useEffect(() => {
    if (user) {
        getProfile(user);
    } else {
        setLoading(false);
    }
  }, [user, getProfile]);
  

  const handleSaveChanges = async () => {
    if (!user) return;
    try {
      setSaving(true);
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        firstName,
        lastName,
        notifications: {
            enabled: notificationsEnabled,
            time: notificationTime
        }
      });

      toast({
        title: 'Success!',
        description: 'Your profile has been updated.',
      });
      // Trigger a custom event to update header
       window.dispatchEvent(new Event('profileUpdated'));
    } catch (error) {
       console.error(error);
       toast({ title: 'Error updating profile', variant: 'destructive' });
    } finally {
        setSaving(false);
    }
  };
  
  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result as string;
      try {
        localStorage.setItem(`profilePhoto_${user.uid}`, base64String);
        setProfilePhoto(base64String);
        window.dispatchEvent(new Event('profileUpdated'));
        toast({ title: 'Photo updated!' });
      } catch (error) {
        console.error("Error saving photo to localStorage", error);
        toast({ title: 'Error uploading photo', description: 'Could not save photo locally.', variant: 'destructive' });
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = (error) => {
        console.error("Error reading file", error);
        toast({ title: 'Error reading file', variant: 'destructive' });
        setUploading(false);
    }
  };
  
  const handleDeletePhoto = async () => {
    if (!user) return;
    try {
        localStorage.removeItem(`profilePhoto_${user.uid}`);
        setProfilePhoto(null);
        window.dispatchEvent(new Event('profileUpdated'));
        toast({
            title: 'Photo Removed',
            description: 'Your profile photo has been deleted.',
        });
    } catch (error) {
        console.error(error);
        toast({ title: 'Error removing photo', variant: 'destructive' });
    }
  }

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
  }

  const handleDeleteAccount = async () => {
     if (!user) return;
    try {
      // Delete user document from Firestore
      await deleteDoc(doc(db, 'users', user.uid));
      // You might want to delete other user-related data here (e.g., habits)
      
      // Delete user from Firebase Auth
      await deleteUser(user);

      toast({
        title: 'Account Deleted',
        description: 'Your account has been permanently deleted.',
      });
      router.push('/login');
    } catch (error: any) {
        console.error("Account deletion error:", error);
         toast({
            title: 'Error Deleting Account',
            description: error.message || 'An unexpected error occurred.',
            variant: 'destructive',
        });
    } finally {
        setIsDeleteDialogOpen(false);
    }
  }

  if (loading) {
    return (
        <div className="flex justify-center items-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    )
  }

  return (
    <>
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences.</p>
      </div>
      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your personal information and photo.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative group">
               <Avatar className="h-20 w-20">
                <AvatarImage src={profilePhoto ?? undefined} alt="Profile Photo" />
                <AvatarFallback>
                    {uploading ? <Loader2 className="h-10 w-10 animate-spin" /> : <User className="h-10 w-10" />}
                </AvatarFallback>
              </Avatar>
              {profilePhoto && !uploading && (
                 <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-white hover:text-white hover:bg-white/20"
                        onClick={handleDeletePhoto}
                        aria-label="Delete profile photo"
                    >
                        <Trash2 className="h-5 w-5" />
                    </Button>
                 </div>
              )}
            </div>
             <div className="flex flex-col gap-2">
                <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Change Photo'}
                </Button>
                <p className="text-xs text-muted-foreground">JPG, GIF or PNG. 1MB max.</p>
             </div>
              <Input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/png, image/jpeg, image/gif" 
                onChange={handlePhotoUpload} 
                disabled={uploading}
              />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              disabled
            />
          </div>
        </CardContent>
        <CardFooter>
           <Button onClick={handleSaveChanges} disabled={saving}>
               {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
               {saving ? 'Saving...' : 'Save Changes'}
            </Button>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage your daily reminder settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
                <Label htmlFor="notifications-enabled" className="flex flex-col space-y-1">
                    <span>Enable Daily Reminders</span>
                    <span className="font-normal leading-snug text-muted-foreground">
                        Receive a notification each day to complete your habits.
                    </span>
                </Label>
                <Switch
                    id="notifications-enabled"
                    checked={notificationsEnabled}
                    onCheckedChange={setNotificationsEnabled}
                />
            </div>
            {notificationsEnabled && (
                <div className="space-y-2">
                    <Label htmlFor="notification-time">Reminder Time</Label>
                    <Input
                        id="notification-time"
                        type="time"
                        value={notificationTime}
                        onChange={(e) => setNotificationTime(e.target.value)}
                        className="max-w-[200px]"
                    />
                </div>
            )}
        </CardContent>
         <CardFooter>
           <Button onClick={handleSaveChanges} disabled={saving}>
               {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
               {saving ? 'Saving...' : 'Save Changes'}
            </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>Feedback</CardTitle>
            <CardDescription>We'd love to hear your thoughts on HabitAI.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h3 className="font-semibold">Share your feedback</h3>
                    <p className="text-sm text-muted-foreground">Help us improve the app by sharing your experience.</p>
                </div>
                <Button asChild className="mt-2 sm:mt-0">
                    <a href="https://tally.so/r/nWWVLj" target="_blank" rel="noopener noreferrer">
                        <MessageSquare className="mr-2 h-4 w-4" />
                        Give Feedback
                    </a>
                </Button>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>About HabitAI</CardTitle>
            <CardDescription>Your personal AI assistant to build, track, and improve your habits.</CardDescription>
        </CardHeader>
        <CardContent>
             <div className="space-y-4">
                <div>
                    <h3 className="font-semibold">Credits</h3>
                    <p className="text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">Designer & Developer:</span> Suman Debnath (Product Designer)
                    </p>
                </div>
                <Button asChild variant="outline">
                    <a href="https://www.instagram.com/uxwithsuman/" target="_blank" rel="noopener noreferrer">
                        <Instagram className="mr-2 h-4 w-4" />
                        Connect on Instagram
                    </a>
                </Button>
             </div>
        </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
              <CardTitle>Account</CardTitle>
              <CardDescription>Manage your application settings and account data.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                <div>
                    <h3 className="font-semibold">Log Out</h3>
                    <p className="text-sm text-muted-foreground">Ends your current session.</p>
                </div>
                <Button variant="outline" className="mt-2 sm:mt-0" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Log Out
                </Button>
            </div>
          </CardContent>
          <CardFooter className="border-t border-red-500/30 bg-red-500/5 dark:bg-red-500/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-b-lg">
                <div className="space-y-1">
                    <h3 className="font-semibold text-destructive">Delete Account</h3>
                    <p className="text-sm text-destructive/80">Permanently remove your account and all data.</p>
                </div>
              <Button variant="destructive" className="mt-2 sm:mt-0 flex-shrink-0" onClick={() => setIsDeleteDialogOpen(true)}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Account
              </Button>
          </CardFooter>
      </Card>
    </div>
     <DeleteAccountDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteAccount}
      />
    </>
  );
}
