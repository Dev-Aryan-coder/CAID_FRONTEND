export const SEVERITY_STYLES = {
  CRITICAL: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  HIGH: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  MEDIUM: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  LOW: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
};

export const STAGE_LABELS = {
  initial_access: 'Initial Access',
  execution: 'Execution',
  privilege_escalation: 'Privilege Escalation',
  lateral_movement: 'Lateral Movement',
  exfiltration: 'Exfiltration',
  benign: 'Context / Benign',
};

export function isCrownJewelAsset(assetId = '') {
  return (
    assetId.includes('DB-CUST') ||
    assetId.includes('AWS-PROD-IAM') ||
    assetId.includes('S3-FINANCE')
  );
}
