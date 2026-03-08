-- Run this in Supabase SQL Editor to update the documents table
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS blockchain_hash TEXT,
ADD COLUMN IF NOT EXISTS blockchain_tx TEXT;
