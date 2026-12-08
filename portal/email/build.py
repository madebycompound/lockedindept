# Builds the Supabase auth emails in the app's look: black, paper type, one yellow action. Run: python3 build.py
# Email-safe: tables, inline styles, system fonts (web fonts don't load in most mail apps).
INK,PAPER,YEL,MUTE,LINE='#0B0B0B','#ECEBE7','#E8FF2A','#9D9C97','#2A2A28'
F="'Helvetica Neue',Helvetica,Arial,sans-serif"
def shell(title,tag,head,body):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>{title}</title></head>
<body style="margin:0;padding:0;background:{INK};" bgcolor="{INK}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{INK};" bgcolor="{INK}">
<tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:{INK};font-family:{F};color:{PAPER};" bgcolor="{INK}">
<tr><td style="padding:0 0 14px;border-bottom:1px solid {LINE};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="font-family:{F};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:{PAPER};white-space:nowrap;">Locked In Dept.</td><td align="right" style="font-family:{F};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:{MUTE};white-space:nowrap;padding-left:16px;">{tag}</td></tr></table>
</td></tr>
<tr><td style="padding:34px 0 6px;font-family:{F};font-size:46px;line-height:.92;font-weight:800;letter-spacing:-2px;text-transform:uppercase;color:{PAPER};">{head}</td></tr>
{body}
<tr><td style="padding:16px 0 0;border-top:1px solid {LINE};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="font-family:{F};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:{MUTE};">Locked in. Not locked away.</td><td align="right" style="font-family:{F};font-size:11px;letter-spacing:.08em;text-transform:uppercase;"><a href="https://lockedindept.com" style="color:{MUTE};text-decoration:none;">lockedindept.com</a></td></tr></table>
</td></tr>
</table>
</td></tr></table>
</body></html>
'''
def p(t,pad='16px 0 0',col=PAPER,size=17): return f'<tr><td style="padding:{pad};font-family:{F};font-size:{size}px;line-height:1.5;color:{col};">{t}</td></tr>'
def btn(label,url='{{ .ConfirmationURL }}',pad='26px 0 0'):
    return f'<tr><td style="padding:{pad};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td bgcolor="{YEL}" style="background:{YEL};"><a href="{url}" style="display:block;padding:19px 18px;font-family:{F};font-size:14px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:{INK};text-decoration:none;">{label} &nbsp;&rarr;</a></td></tr></table></td></tr>'
def code():
    return f'<tr><td style="padding:24px 0 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="border:1px solid {LINE};padding:22px 18px;"><div style="font-family:{F};font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:{MUTE};">Your code</div><div style="font-family:{F};font-size:44px;line-height:1;font-weight:800;letter-spacing:8px;color:{YEL};padding-top:10px;">{{{{ .Token }}}}</div></td></tr></table></td></tr>'
gap='<tr><td style="height:34px;line-height:34px;font-size:0;">&nbsp;</td></tr>'
T={
 'magic-link':('{{ .Token }} is your Locked In code',shell('Your code.','The app / Log in','Your<br>code.',
   p('Type this into the app and you are in.')+code()+p('It works once and expires shortly.',col=MUTE,size=14)+
   btn('Log in from this device')+p('Use the button if you are on a computer or in your browser. In the home screen app, type the code.',pad='12px 0 0',col=MUTE,size=14)+gap)),
 'invite':("You're in. The 90 Days",shell("You're in.",'The 90 Days / Welcome',"You're<br>in.",
   p('Welcome to The 90 Days. Your place is set up and the app is ready. The cash sprint is open from today, so you can start before we do.')+
   btn('Open the app')+
   p('<b style="color:'+PAPER+'">Then put it on your home screen.</b> Open lockedindept.com/app on your phone, tap Share, then Add to Home Screen. Log in there with this email and we send you a code.',pad='22px 0 0',col=MUTE,size=15)+
   p('We start 1 January. First live call: Tuesday 5 January.',pad='14px 0 0',col=MUTE,size=15)+
   p('This link works once. If it has expired, go to lockedindept.com/app and log in with this email.',pad='14px 0 0',col=MUTE,size=14)+gap)),
 'confirm':('Confirm your Locked In Dept. email',shell("Confirm it's you.",'Account / Confirm',"Confirm<br>it's you.",
   p('Confirm your email to finish setting up your Locked In Dept. account.')+btn('Confirm my email')+p('If you did not ask for this, ignore it.',pad='14px 0 0',col=MUTE,size=14)+gap)),
 'change-email':('Confirm your new email',shell('New address.','Account / Email change','New<br>address.',
   p('You asked to change the email on your Locked In Dept. account to {{ .NewEmail }}. Confirm below.')+btn('Confirm the new email')+p('If you did not ask for this, ignore it and nothing changes.',pad='14px 0 0',col=MUTE,size=14)+gap)),
}
allt=''
for k,(subj,html) in T.items():
    open(k+'.html','w').write(html); allt+=f'===== {k} =====\nSUBJECT: {subj}\n\n{html}\n\n'
open('ALL-TEMPLATES.txt','w').write(allt)
open('README.txt','w').write('''Supabase email templates for Locked In Dept. (app look: black, paper type, one yellow action). Built by build.py.

Where: Supabase > Authentication > Emails (or "Email Templates").
For each template, set the Subject and paste the matching file into the Body (source/HTML view):

  Magic Link       subject: {{ .Token }} is your Locked In code    body: magic-link.html
  Invite user      subject: You're in. The 90 Days                 body: invite.html
  Confirm sign up  subject: Confirm your Locked In Dept. email     body: confirm.html
  Change Email     subject: Confirm your new email                 body: change-email.html

Leave the {{ .Token }}, {{ .ConfirmationURL }} and {{ .NewEmail }} tags exactly as they are; Supabase fills them in.
The Magic Link email must keep {{ .Token }}: the home screen app logs in with that code.
''')
print('built',list(T))
