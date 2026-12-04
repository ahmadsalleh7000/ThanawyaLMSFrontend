import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import FamilyLinkingPanel from './FamilyLinkingPanel';

vi.mock('../../../shared/api/repository', () => ({ isDemoMode: false }));
vi.mock('../../../shared/api/lmsApi', () => ({
  lmsApi: {
    createStudentLinkCode: vi.fn(),
    studentLinkRequests: vi.fn(),
    studentGuardianInvitations: vi.fn(),
    resendGuardianInvitation: vi.fn(),
    parentLinkRequests: vi.fn(),
    guardianInvitations: vi.fn(),
    decideGuardianInvitation: vi.fn(),
    redeemStudentLinkCode: vi.fn(),
    decideStudentLink: vi.fn(),
    unlinkStudentFamily: vi.fn(),
    unlinkParentFamily: vi.fn(),
  },
}));

const renderPanel = (role) =>
  render(
    <LanguageProvider>
      <FamilyLinkingPanel role={role} />
    </LanguageProvider>,
  );

describe('family linking panel', () => {
  beforeEach(() => {
    localStorage.setItem('language', 'en');
    vi.clearAllMocks();
    lmsApi.studentLinkRequests.mockResolvedValue([]);
    lmsApi.studentGuardianInvitations.mockResolvedValue([]);
    lmsApi.parentLinkRequests.mockResolvedValue([]);
    lmsApi.guardianInvitations.mockResolvedValue([]);
  });

  it('lets a student create a one-time linking code', async () => {
    lmsApi.createStudentLinkCode.mockResolvedValue({ code: 'ABCD-EFGH' });
    renderPanel('student');

    fireEvent.click(await screen.findByRole('button', { name: 'Create linking code' }));

    expect(await screen.findByText('ABCD-EFGH')).toBeVisible();
    expect(lmsApi.createStudentLinkCode).toHaveBeenCalledOnce();
  });

  it('shows delivery status and lets a student resend an eligible guardian invitation', async () => {
    lmsApi.studentGuardianInvitations
      .mockResolvedValueOnce([
        { id: 9, status: 'pending', deliveryStatus: 'failed', canResend: true },
      ])
      .mockResolvedValue([]);
    lmsApi.resendGuardianInvitation.mockResolvedValue({ status: 'pending' });
    renderPanel('student');

    expect(await screen.findByText('Guardian invitation')).toBeVisible();
    expect(screen.getByText(/Delivery failed/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Resend invitation' }));

    await waitFor(() => expect(lmsApi.resendGuardianInvitation).toHaveBeenCalledWith(9));
  });

  it('lets a parent submit a valid student code', async () => {
    lmsApi.redeemStudentLinkCode.mockResolvedValue({});
    renderPanel('parent');

    fireEvent.change(await screen.findByLabelText('Student linking code'), {
      target: { value: 'abcd-efgh' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send linking request' }));

    await waitFor(() => expect(lmsApi.redeemStudentLinkCode).toHaveBeenCalledWith('ABCD-EFGH'));
    expect(await screen.findByText('The family link status was updated.')).toBeVisible();
  });

  it('lets an existing parent accept a guardian invitation', async () => {
    lmsApi.guardianInvitations
      .mockResolvedValueOnce([
        {
          id: 17,
          status: 'pending',
          relationshipType: 'father',
          student: { id: 8, name: 'Mariam' },
        },
      ])
      .mockResolvedValue([]);
    lmsApi.decideGuardianInvitation.mockResolvedValue({ status: 'verified' });
    renderPanel('parent');

    expect(await screen.findByText('Mariam')).toBeVisible();
    expect(screen.getByText(/Invited as:/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    await waitFor(() => expect(lmsApi.decideGuardianInvitation).toHaveBeenCalledWith(17, 'accept'));
    expect(await screen.findByText('The family link status was updated.')).toBeVisible();
  });

  it('refreshes the parent dashboard once the child approves a pending link', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const link = {
      id: 5,
      status: 'pending',
      student: { id: 9, name: 'Mona', email: 'mona@example.test' },
    };
    lmsApi.parentLinkRequests
      .mockResolvedValueOnce([link])
      .mockResolvedValueOnce([link])
      .mockResolvedValue([{ ...link, status: 'accepted' }]);
    const onLinked = vi.fn();
    render(
      <LanguageProvider>
        <FamilyLinkingPanel role="parent" onLinked={onLinked} />
      </LanguageProvider>,
    );
    await waitFor(() => expect(lmsApi.parentLinkRequests).toHaveBeenCalledTimes(1));

    await vi.advanceTimersByTimeAsync(15000);
    expect(onLinked).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(15000);
    await waitFor(() => expect(onLinked).toHaveBeenCalledTimes(1));

    // Nothing pending any more: no further checks.
    await vi.advanceTimersByTimeAsync(60000);
    expect(lmsApi.parentLinkRequests).toHaveBeenCalledTimes(3);
    vi.useRealTimers();
  });
});
