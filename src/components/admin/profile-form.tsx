'use client';

import { updateProfile } from '@/app/actions/profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ImageSelector } from '@/components/admin/image-selector';
import { toast } from 'react-toastify';
import { useTransition, useState, useEffect, useRef } from 'react';

interface ProfileFormProps {
    profile: any;
    uploadedImages: string[];
}

export function ProfileForm({ profile, uploadedImages }: ProfileFormProps) {
    const [isPending, startTransition] = useTransition();
    const imageInputRef = useRef<HTMLInputElement>(null);

    const [colorFilter, setColorFilter] = useState(profile?.colorFilter || 'tva');

    // Sync state with props if profile updates from server action
    useEffect(() => {
        if (profile?.colorFilter) {
            setColorFilter(profile.colorFilter);
        }
    }, [profile]);

    // Check for duplicate image based on filename
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Extract just the filename from uploaded images (without timestamp prefix)
        const existingFilenames = uploadedImages.map(url => {
            const filename = url.split('/').pop() || '';
            // Remove timestamp prefix if present (e.g., "1768533929215-image.png" -> "image.png")
            return filename.replace(/^\d+-/, '');
        });

        // Get the new filename (normalized)
        const newFilename = file.name.replace(/\s/g, '_');

        // Check if this filename already exists
        if (existingFilenames.includes(newFilename)) {
            toast.warning('This image already exists in your uploaded variants. Select it from the list below instead.', {
                position: 'top-right',
                theme: 'dark',
                autoClose: 5000
            });
            // Clear the file input
            if (imageInputRef.current) {
                imageInputRef.current.value = '';
            }
        }
    };

    const handleSubmit = async (formData: FormData) => {
        startTransition(async () => {
            try {
                await updateProfile(formData);
                toast.success("Profile Updated Successfully!", {
                    position: "top-right",
                    theme: "dark"
                });
            } catch (error) {
                toast.error("Update Failed. Access Denied.", {
                    position: "top-right",
                    theme: "dark"
                });
            }
        });
    };

    return (
        <form action={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="name" className="text-neutral-400 uppercase tracking-wider text-xs">Variant Name</Label>
                    <Input
                        id="name"
                        name="name"
                        defaultValue={profile?.name}
                        className="bg-neutral-950 border-neutral-800 text-neutral-200 focus-visible:ring-orange-500"
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="role" className="text-neutral-400 uppercase tracking-wider text-xs">Assigned Role</Label>
                    <Input
                        id="role"
                        name="role"
                        defaultValue={profile?.role}
                        className="bg-neutral-950 border-neutral-800 text-neutral-200 focus-visible:ring-orange-500"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="colorFilter" className="text-neutral-400 uppercase tracking-wider text-xs">Visual Filter Protocol</Label>
                <select
                    id="colorFilter"
                    name="colorFilter"
                    value={colorFilter}
                    onChange={(e) => setColorFilter(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 text-neutral-200 focus-visible:ring-orange-500 rounded-md h-10 px-3 text-sm"
                >
                    <option value="tva">TVA Standard (Amber)</option>
                    <option value="bw">Noir Protocol (B&W)</option>
                    <option value="matrix">Matrix Glitch (Green)</option>
                    <option value="none">None</option>
                </select>
            </div>

            <div className="space-y-2">
                <Label htmlFor="resume" className="text-neutral-400 uppercase tracking-wider text-xs">Variant Dossier (CV/Resume)</Label>
                {profile?.resumeUrl && (
                    <div className="flex items-center gap-2 mb-2 p-2 bg-neutral-900/50 rounded border border-neutral-800">
                        <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-neutral-400 text-sm flex-1 truncate">Current: {profile.resumeUrl.split('/').pop()}</span>
                        <a
                            href={profile.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-orange-500 hover:text-orange-400 text-xs uppercase tracking-wider"
                        >
                            View
                        </a>
                    </div>
                )}
                <Input
                    id="resume"
                    name="resume"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="bg-neutral-950 border-neutral-800 text-neutral-200 focus-visible:ring-orange-500 file:bg-orange-900/20 file:text-orange-500 file:border-0 file:mr-4 file:py-1 file:px-2 file:rounded-sm hover:file:bg-orange-900/40"
                />
                <p className="text-xs text-neutral-500">Upload PDF or Word document (max 5MB)</p>
            </div>

            <div className="space-y-2">
                <Label htmlFor="image" className="text-neutral-400 uppercase tracking-wider text-xs">New Verification Image</Label>
                <Input
                    ref={imageInputRef}
                    id="image"
                    name="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="bg-neutral-950 border-neutral-800 text-neutral-200 focus-visible:ring-orange-500 file:bg-orange-900/20 file:text-orange-500 file:border-0 file:mr-4 file:py-1 file:px-2 file:rounded-sm hover:file:bg-orange-900/40"
                />
            </div>

            {/* Image History Selector */}
            <ImageSelector images={uploadedImages} currentImage={profile?.imageUrl} />

            <div className="space-y-2">
                <Label htmlFor="summary" className="text-neutral-400 uppercase tracking-wider text-xs">Record Summary</Label>
                <Textarea
                    id="summary"
                    name="summary"
                    defaultValue={profile?.summary}
                    className="min-h-[150px] bg-neutral-950 border-neutral-800 text-neutral-200 focus-visible:ring-orange-500"
                />
            </div>

            <div className="flex justify-end">
                <Button
                    type="submit"
                    disabled={isPending}
                    className="bg-orange-600 hover:bg-orange-700 text-black font-bold uppercase tracking-widest disabled:opacity-50"
                >
                    {isPending ? 'Processing...' : 'Update Record'}
                </Button>
            </div>
        </form>
    );
}
