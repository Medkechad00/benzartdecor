-- Evaluate the statement-stable staff/session check once per statement. Repeating
-- it per catalogue row made authenticated lists time out after many sessions.
-- Preserve each policy's existing public visibility and live AAL2 requirement.
alter policy catalogue on public.models
  using (status = 'publie' or (select public.is_admin()));
alter policy inquiries_admin on public.inquiries
  using ((select public.is_admin()));
alter policy events_admin on public.inquiry_events
  using ((select public.is_admin()));
alter policy images_admin on public.inspiration_images
  using ((select public.is_admin()));
alter policy queue_admin on public.notification_outbox
  using ((select public.is_admin()));
alter policy story_read on public.client_stories
  using (published or (select public.is_admin()));
