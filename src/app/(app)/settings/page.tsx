
'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, LogOut, Trash2 } from 'lucide-react';
import { DeleteAccountDialog } from '@/components/settings/delete-account-dialog';

export default function SettingsPage() {
  const { toast } = useToast();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const storedProfile = localStorage.getItem('userProfile');
    if (storedProfile) {
      const { firstName, lastName, email, photo } = JSON.parse(storedProfile);
      setFirstName(firstName || '');
      setLastName(lastName || '');
      setEmail(email || '');
      setProfilePhoto(photo || null);
    } else {
      setFirstName('Alex');
      setLastName('Smith');
      setEmail('alex.smith@example.com');
    }
  }, []);

  const handleSaveChanges = () => {
    const userProfile = { firstName, lastName, email, photo: profilePhoto };
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
    // Dispatch a storage event to notify other components (like the header) of the change
    window.dispatchEvent(new Event('storage'));
    toast({
      title: 'Success!',
      description: 'Your profile has been updated.',
    });
  };
  
  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleDeletePhoto = () => {
    setProfilePhoto(null);
     const userProfile = { firstName, lastName, email, photo: null };
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
    window.dispatchEvent(new Event('storage'));
     toast({
      title: 'Photo Removed',
      description: 'Your profile photo has been deleted.',
    });
  }

  const handleLogout = () => {
    // In a real app, this would clear auth tokens and redirect.
    // For this prototype, we'll just show a toast and reload.
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
    setTimeout(() => {
        // Here you would typically redirect to the login page
        // For now, we'll just reload the page as an example.
        window.location.reload();
    }, 1000);
  }

  const handleDeleteAccount = () => {
    // This would clear all user data from localStorage and the backend
    localStorage.clear();
    toast({
      title: 'Account Deleted',
      description: 'Your account and all data have been permanently deleted.',
      variant: 'destructive',
    });
    setIsDeleteDialogOpen(false);
    setTimeout(() => {
        // Redirect to a signup or home page
        window.location.href = '/signup';
    }, 1000);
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
                    <User className="h-10 w-10" />
                </AvatarFallback>
              </Avatar>
              {profilePhoto && (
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
                <Button onClick={() => fileInputRef.current?.click()}>Change Photo</Button>
                <p className="text-xs text-muted-foreground">JPG, GIF or PNG. 1MB max.</p>
             </div>
              <Input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/png, image/jpeg, image/gif" 
                onChange={handlePhotoUpload} 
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
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter>
           <Button onClick={handleSaveChanges}>Save Changes</Button>
        </CardFooter>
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
