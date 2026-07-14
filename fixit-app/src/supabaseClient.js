import { createClient } from '@supabase/supabase-js';

// URL dari Supabase//
const supabaseUrl = 'https://vesykyfhmjhixrkwxpnm.supabase.co';


const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZlc3lreWZobWpoaXhya3d4cG5tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4ODQ2NTksImV4cCI6MjA5OTQ2MDY1OX0.CK4MwiCQUWcjtP9n7XmsahaNPFGO9kzylwswWQqjJz8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);