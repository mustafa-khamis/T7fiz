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

describe('circle overview for the people who run it', () => {
  const CIRCLE = 'a987051e-a4ec-4085-b14a-5041de9551e7';
  const circle = {
    id: CIRCLE, name: 'This is the Second', description: null, status: 'active', enrollmentPolicy: 'approval_required', effectiveEnrollment: 'approval_required', capacity: 20, seatsAvailable: 20, activeCount: 0,
    teachingLanguage: 'ar', timeZone: 'Africa/Cairo', requirements: null, sheikhs: [], mainCircle: { id: 'm1', name: 'This is the Second' }, institution: null, myMembership: null, canManage: true, isSheikh: false,
  };
  it('shows the next session, requests and students instead of the join card (no crash on the weekday format)', async () => {
    const later = new Date(Date.now() + 3 * 3600_000).toISOString();
    const api = apiWith({
      [`/api/v1/circles/${CIRCLE}`]: circle,
      [`/api/v1/circles/${CIRCLE}/sessions`]: [{ id: 's1', circleId: CIRCLE, startsAt: later, endsAt: new Date(Date.now() + 4 * 3600_000).toISOString(), status: 'scheduled' }],
      [`/api/v1/circles/${CIRCLE}/members`]: [{ id: 'p1', student: { id: 'x', name: 'أحمد' }, status: 'pending' }],
      [`/api/v1/circles/${CIRCLE}/schedules`]: [],
    });
    renderApp(`/circles/${CIRCLE}`, { authClient: signedIn(), api });
    expect(await screen.findByText('الجلسة القادمة')).toBeTruthy();
    expect((await screen.findByRole('link', { name: 'فتح الجلسة' })).getAttribute('href')).toBe('/sessions/s1');
    expect(screen.getByText('طلب انضمام')).toBeTruthy();
    expect(screen.queryByText(/متبقٍّ/)).toBeNull();
    expect(screen.getByText('أنت مشرف الحلقة')).toBeTruthy();
  });
});
