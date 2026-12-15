// Opens WhatsApp with the whole enquiry already typed. The visitor only has to press send.
export function whatsappLink(number, a) {
  const names = { website: 'Website Development', app: 'App Development' };
  const requirements = (a.requirements || '').trim();
  const lines = [
    '*New enquiry from website form*',
    `Name: ${a.name.trim()}`,
    `Mobile: +91 ${a.phone}`,
    `Email: ${a.email.trim()}`,
    `Service: ${a.services.map((s) => names[s]).join(' + ')}`,
    `Project type: ${a.project_type}`,
    `Budget: ${a.budget}`,
    `Start: ${a.timeline}`,
    `Existing website/app: ${a.existing_status}`,
    // long text would make the link too long for some phones; the full text is in the CRM
    `Requirement: ${requirements.length > 600 ? `${requirements.slice(0, 600)}… (full text in CRM)` : requirements || '-'}`,
    `Call time: ${a.call || 'Anytime'}`,
    `Voice note: ${a.voiceUrl || (a.hasVoice ? 'Recorded (see CRM)' : 'Not recorded')}`,
  ];
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join('\n'))}`;
}
