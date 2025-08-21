
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, LogOut, Trash2, Loader2 } from 'lucide-react';
import { DeleteAccountDialog } from '@/components/settings/delete-account-dialog';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const getProfile = useCallback(async (user: SupabaseUser) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select(`first_name, last_name, photo_url`)
        .eq('id', user.id)
        .single();

      if (error) throw error;

      if (data) {
        setFirstName(data.first_name || '');
        setLastName(data.last_name || '');
        setEmail(user.email || '');
        setProfilePhoto(data.photo_url || null);
      }
    } catch (error) {
      toast({ title: 'Error fetching profile', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [supabase, toast]);


  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser(user);
        getProfile(user);
      } else {
        router.push('/login');
      }
    });
  }, [supabase, router, getProfile]);
  

  const handleSaveChanges = async () => {
    if (!user) return;
    try {
      setSaving(true);
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        first_name: firstName,
        last_name: lastName,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      toast({
        title: 'Success!',
        description: 'Your profile has been updated.',
      });
      // Trigger a storage event to update header
       window.dispatchEvent(new Event('storage'));
    } catch (error) {
       toast({ title: 'Error updating profile', variant: 'destructive' });
    } finally {
        setSaving(false);
    }
  };
  
  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) return;
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}.${fileExt}`;
      const filePath = `avatars/${fileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);
      
      setProfilePhoto(publicUrl);

      const { error: dbError } = await supabase.from('profiles').upsert({
        id: user.id,
        photo_url: publicUrl,
      });

      if (dbError) throw dbError;

       window.dispatchEvent(new Event('storage'));
       toast({ title: 'Photo updated!' });
    } catch (error) {
      toast({ title: 'Error uploading photo', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };
  
  const handleDeletePhoto = async () => {
    if (!user) return;
    try {
        const { error } = await supabase.from('profiles').upsert({
            id: user.id,
            photo_url: null,
        });
        if (error) throw error;

        setProfilePhoto(null);
        window.dispatchEvent(new Event('storage'));
        toast({
            title: 'Photo Removed',
            description: 'Your profile photo has been deleted.',
        });
    } catch (error) {
        toast({ title: 'Error removing photo', variant: 'destructive' });
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
  }

  const handleDeleteAccount = async () => {
    // This needs a server-side function to be implemented securely
    toast({
      title: 'Action Required',
      description: 'Account deletion must be handled via a secure server-side function.',
      variant: 'destructive',
    });
    setIsDeleteDialogOpen(false);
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
