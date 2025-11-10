-- Grant INSERT permission to anon role on the table itself
GRANT INSERT ON TABLE public.analyzed_leads TO anon;

-- Grant USAGE on the sequence (for id generation)
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon;