Full-Stack Automation: AI-Powered Lead Scoring Engine
Overview
This project is an automated "Gatekeeper" system designed to solve a common business problem: the high volume of low-quality or spam lead entries that waste sales teams' time.

Built using n8n, Supabase, and Lovable, the engine instantly ingests form data, enriches it with external APIs, analyzes intent using AI, and grades leads using a custom weighted algorithm.

The Architecture
The system operates in three distinct stages to ensure only high-quality leads make it to the final dashboard:

Dynamic Identification: Uses a custom webhook structure (.../webhook/:client_id/lead-validation) to identify clients and enforce specific subscription tiers.

Logic Routing: A Switch node separates traffic between Starter and Pro tiers, allowing for scalable differentiation without duplicating entire workflows.

The Intelligence Layer: 
1. Email Validation: Checks for disposable/invalid domains.

2. Domain Age: Verifies business longevity.

3. AI-Text Detection: Uses OpenAI to differentiate between bot-like behavior and genuine business intent.

4. Business Matching (Pro Only): A custom JavaScript implementation using the Levenshtein Distance algorithm to verify if a user's email domain matches their claimed company.

Technical Deep Dive: The "Universal Adapter"
One of the biggest technical hurdles was standardizing data from various sources (Fillout, Typeform, etc.). I developed a custom JavaScript "Universal Adapter" node that normalizes various input structures into a single, predictable JSON object. It took a lot of tries and trial-and-error to get right, but it now makes the engine entirely form-agnostic.

Personal Reflection
This was my first experience using n8n, Supabase, and Lovable. I naturally came up against obstacles that felt insurmountable—moments where I thought I had tried everything and wouldn't be able to solve the issue.

By pushing through anyway, I ended up disproving those doubts. This project taught me that the most important part of learning is to always push through. You have to keep moving forward, learn as you go, and adjust. I am fascinated by this emerging world of automation and am eager to dive into new, undiscovered areas.
