import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { createFakeApi, createFakeAuthClient, renderApp } from './render.jsx';

function apiWith(routes) {
  const api = createFakeApi();
  const fallback = api.get.getMockImplementation();
  api.get.mockImplementation(async (path) => {
    const clean = path.split('?')[0];
    if (clean === '/api/v1/discover/circles') return { items: [], total: 0, page: 1, pageSize: 18 };
    return clean in routes ? routes[clean] : fallback(path);
  });
  return api;
}
const signedIn = () => createFakeAuthClient({ signedIn: true });

describe('create a circle from the circles page', () => {
  it('takes an approved Sheikh straight to the wizard', async () => {
    renderApp('/circles', { authClient: signedIn(), api: apiWith({ '/api/v1/me/sheikh-approvals': [{ authorityType: 'platform', status: 'active' }] }) });
    expect(await screen.findByRole('link', { name: 'إنشاء حلقة' })).toHaveProperty('pathname', '/main-circles/new');
  });

  it('shows everyone else how to become eligible', async () => {
    renderApp('/circles', { authClient: signedIn(), api: apiWith({}) });
    expect(await screen.findByRole('link', { name: 'قدّم طلب اعتماد شيخ' })).toHaveProperty('pathname', '/apply');
    expect(screen.getByText(/إنشاء الحلقات متاح للشيوخ المعتمدين/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'إنشاء حلقة' })).toBeNull();
  });

  it('points to the application already under review', async () => {
    renderApp('/circles', { authClient: signedIn(), api: apiWith({ '/api/v1/me/sheikh-applications': [{ id: 'ap9', status: 'under_review' }] }) });
    expect(await screen.findByRole('link', { name: 'طلب اعتمادك قيد المراجعة' })).toHaveProperty('pathname', '/apply/ap9');
  });

  it('lets an institution manager create inside the institution', async () => {
    renderApp('/circles', { authClient: signedIn(), api: apiWith({ '/api/v1/me/institutions': [{ id: 'in1', myRole: 'owner', status: 'active' }] }) });
    const link = await screen.findByRole('link', { name: 'إنشاء حلقة' });
    expect(link.getAttribute('href')).toBe('/main-circles/new?institutionId=in1');
  });
});
