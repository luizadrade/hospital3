import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wxqmfkvawinavykfzaol.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4cW1ma3Zhd2luYXZ5a2Z6YW9sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwMjMzMDcsImV4cCI6MjA4OTU5OTMwN30.5dD86QrRqSei2A-kIqFcEx2SL3H5jQUO_7Tq6JEht5w'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)