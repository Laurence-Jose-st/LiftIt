import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client with service role key for server-side operations
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.warn('Supabase credentials not configured. File upload will be disabled.');
}

const supabase = supabaseUrl && supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

const STORAGE_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'profile-photos';

/**
 * Upload a file buffer to Supabase Storage
 * @param {Buffer} fileBuffer - The file buffer from multer
 * @param {string} filename - The generated filename/path (e.g., 'avatars/user-123-456.jpg')
 * @param {string} contentType - The MIME type of the file
 * @returns {Promise<{path: string, url: string}>} - The storage path and public URL
 */
export async function uploadToStorage(fileBuffer, filename, contentType) {
  if (!supabase) {
    throw new Error('Supabase client not configured. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.');
  }

  try {
    // Ensure bucket exists (create if it doesn't)
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('Failed to list buckets:', listError);
      throw new Error(`Failed to list Supabase buckets: ${listError.message}`);
    }
    
    const bucketExists = buckets?.some(b => b.name === STORAGE_BUCKET);

    if (!bucketExists) {
      console.log(`Creating storage bucket: ${STORAGE_BUCKET}`);
      const { error: createError } = await supabase.storage.createBucket(STORAGE_BUCKET, {
        public: true,
        fileSizeLimit: 2097152, // 2MB limit
      });

      if (createError) {
        console.error('Failed to create bucket:', createError);
        throw new Error(`Failed to create storage bucket '${STORAGE_BUCKET}': ${createError.message}`);
      }
    }

    // Upload file to Supabase Storage
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filename, fileBuffer, {
        contentType: contentType,
        upsert: true, // Allow overwriting if file exists (with unique filename, this is safe)
      });

    if (error) {
      console.error('Supabase upload error:', error);
      throw new Error(`Supabase Storage upload failed: ${error.message} (Bucket: ${STORAGE_BUCKET}, Path: ${filename})`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filename);

    return {
      path: filename,
      url: publicUrl
    };
  } catch (error) {
    console.error('Storage upload error:', error);
    throw error;
  }
}

/**
 * Delete a file from Supabase Storage
 * @param {string} filename - The filename/path to delete
 * @returns {Promise<void>}
 */
export async function deleteFromStorage(filename) {
  if (!supabase) {
    console.warn('Supabase client not configured, skipping delete');
    return;
  }

  try {
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([filename]);

    if (error) {
      console.error('Supabase delete error:', error);
    }
  } catch (error) {
    console.error('Storage delete error:', error);
  }
}
