import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createFakeApi, createFakeAuthClient, renderApp } from './render.jsx';

const CIRCLE = 'a987051e-a4ec-4085-b14a-5041de9551e7';
// Malformed on purpose (no Sheikh list): the circle page throws while rendering.
const broken = { id: CIRCLE, name: 'حلقة', status: 'active', enrollmentPolicy: 'open', effectiveEnrollment: 'open', mainCircle: { id: 'm', name: 'م' }, institution: null, myMembership: null, canManage: false, isSheikh: false, timeZone: 'Africa/Cairo', teachingLanguage: 'ar' };

describe('error page', () => {
  it('replaces a broken page with a calm explanation, keeps the header, and sends a report with the details', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const api = createFakeApi();
    const fallback = api.get.getMockImplementation();
    api.get.mockImplementation(async (path) => (path === `/api/v1/circles/${CIRCLE}` ? broken : fallback(path)));
    api.post.mockImplementation(async () => ({ id: 'f1' }));
    renderApp(`/circles/${CIRCLE}`, { authClient: createFakeAuthClient({ signedIn: true }), api });

    const page = await screen.findByRole('alert', { name: 'عذرًا، حدث خطأ غير متوقَّع' });
    expect(screen.getByRole('banner')).toBeTruthy(); // the site header is still there
    expect(within(page).getByRole('button', { name: 'إعادة المحاولة' })).toBeTruthy();
    // The raw details are only inside a closed "technical details" section, never shown up front.
    expect(within(page).getByText('التفاصيل التقنية (لفريق الدعم)').closest('details').open).toBe(false);
    await user.type(within(page).getByLabelText(/ماذا كنت تفعل/), 'كنت أفتح الحلقة');
    await user.click(within(page).getByRole('button', { name: 'إرسال البلاغ' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/api/v1/feedback', expect.objectContaining({ kind: 'error', message: 'كنت أفتح الحلقة', page: `/circles/${CIRCLE}` })));
    const body = api.post.mock.calls.find(([path]) => path === '/api/v1/feedback')[1];
    expect(body.errorMessage).toMatch(/TypeError|undefined/);
    expect(await within(page).findByText('شكرًا لك، وصلت رسالتك')).toBeTruthy();
    console.error.mockRestore();
  });

  it('offers a feedback page from the footer, signed out too', async () => {
    const user = userEvent.setup();
    const api = createFakeApi();
    api.post.mockImplementation(async () => ({ id: 'f2' }));
    renderApp('/feedback', { api });
    expect(await screen.findByRole('heading', { name: 'أرسل ملاحظتك' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'إرسال' }));
    expect(await screen.findByText('اكتب رسالتك أولًا.')).toBeTruthy();
    await user.selectOptions(screen.getByLabelText('نوع الملاحظة'), 'suggestion');
    await user.type(screen.getByLabelText('رسالتك'), 'أضيفوا خطًا أكبر');
    await user.click(screen.getByRole('button', { name: 'إرسال' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/api/v1/feedback', expect.objectContaining({ kind: 'suggestion', message: 'أضيفوا خطًا أكبر' })));
  });
});
