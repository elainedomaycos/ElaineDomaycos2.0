import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export async function uploadPortfolioMedia(
  file: File,
  folder: 'profile' | 'projects' | 'milestones' | 'certificates'
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${folder}/${Date.now()}-${cleanName}`;

  const { error } = await supabase.storage
    .from('portfolio-media')
    .upload(path, file, { upsert: true });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from('portfolio-media').getPublicUrl(path);
  return data.publicUrl;
}
