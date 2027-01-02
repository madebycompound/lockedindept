// Locked In Dept. portal configuration.
// Leave SUPABASE values empty and the portal runs in preview mode (no login, progress saved in this browser only).
// Fill them in and it switches to real email-link logins with progress saved to the member's account.
window.LID_CONFIG = {
  SUPABASE_URL: "https://pqsgymxddtrmzpcawzxi.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_wBq1dszXPJ2CZzqkQIRXTA_hXE3b3zI",
  CAL_LINK: "",                 // e.g. https://cal.com/joshpearson/locked-in-1-1
  GROUP_CALL_LINK: "https://meet.google.com/nhq-urkm-dnt",          // Zoom / Meet link for the weekly group call
  COMMUNITY_LINK: "",           // WhatsApp / Slack / Circle link
  COACH_EMAILS: ["info@madebycompound.com"],   // who sees the Coach view (must also be invited members)
  SUPPORT_EMAIL: "hello@lockedindept.com"
};
