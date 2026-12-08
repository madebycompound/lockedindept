Supabase email templates for Locked In Dept. (app look: black, paper type, one yellow action). Built by build.py.

Where: Supabase > Authentication > Emails (or "Email Templates").
For each template, set the Subject and paste the matching file into the Body (source/HTML view):

  Magic Link       subject: {{ .Token }} is your Locked In code    body: magic-link.html
  Invite user      subject: You're in. The 90 Days                 body: invite.html
  Confirm sign up  subject: Confirm your Locked In Dept. email     body: confirm.html
  Change Email     subject: Confirm your new email                 body: change-email.html

Leave the {{ .Token }}, {{ .ConfirmationURL }} and {{ .NewEmail }} tags exactly as they are; Supabase fills them in.
The Magic Link email must keep {{ .Token }}: the home screen app logs in with that code.
