import { createClient } from '@supabase/supabase-js';

// Supabase client for storage operations
// Uses environment variables for configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Use service role key for server-side operations (bypasses RLS)
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

// Storage bucket for profile uploads
export const PROFILE_BUCKET = 'portfolio-uploads';

/**
 * Upload a file to Supabase Storage
 * @returns The public URL of the uploaded file
 */
export async function uploadToStorage(
    file: Buffer,
    filename: string,
    contentType: string
): Promise<string> {
    const { data, error } = await supabase.storage
        .from(PROFILE_BUCKET)
        .upload(filename, file, {
            contentType,
            upsert: true // Overwrite if exists
        });

    if (error) {
        throw new Error(`Failed to upload file: ${error.message}`);
    }

    // Get public URL
    const { data: urlData } = supabase.storage
        .from(PROFILE_BUCKET)
        .getPublicUrl(data.path);

    return urlData.publicUrl;
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFromStorage(filename: string): Promise<void> {
    const { error } = await supabase.storage
        .from(PROFILE_BUCKET)
        .remove([filename]);

    if (error) {
        // Silently fail - file may not exist
    }
}
