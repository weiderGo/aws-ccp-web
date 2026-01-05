/**
 * Production environment configuration (GCP Cloud Run)
 * This file replaces environment.ts during production builds
 */
export const environment = {
    production: true,
    apiUrl: 'https://aws-ccp-svc-659259126388.asia-east1.run.app/api/v1',
};
