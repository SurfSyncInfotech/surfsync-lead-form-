const SERVICE_LABEL = { website: 'Website Development', app: 'App Development' };

export async function pushToCrm(lead, extras = {}) {
  const url = `${process.env.CRM_WEBHOOK_URL}/${process.env.CRM_WEBHOOK_KEY}`;
  const services = extras.services?.length ? extras.services : [lead.service];
  const labels = services.map((s) => SERVICE_LABEL[s] || s);
  const label = labels.join(' + ');
  const message = [
    `Service: ${label}`,
    `Project type: ${extras.projectTypes || lead.project_type}`,
    `Budget: ${lead.budget}`,
    `Start: ${lead.timeline}`,
    `Existing setup: ${lead.existing_status}`,
    `Requirements: ${lead.requirements || '-'}`,
    extras.call && `Call time: ${extras.call}`,
    extras.voiceUrl && `Voice note: ${extras.voiceUrl}`,
  ].filter(Boolean).join('\n');
  const tags = [...labels, lead.utm_source, lead.utm_medium].filter(Boolean).join(',');
  const payload = {
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    message,
    campaign: lead.utm_campaign || `Meta Ads - ${label}`,
    tags,
    external_id: `lp:${lead.id}`,
  };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, body: text.slice(0, 1000) };
}
