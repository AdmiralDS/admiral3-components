import type { SVGProps } from 'react';

import type * as AdmiralIcons from '@admiral-ds/admiral3-icons';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ModalButtonPanel, ModalContent, ModalStatusIcon, ModalTitle } from './components';
import { MODAL_STATUS_ICON_TYPES } from './constants';
import { Modal } from './Modal';

vi.mock('@admiral-ds/admiral3-icons', async (importOriginal) => {
  const icons = await importOriginal<typeof AdmiralIcons>();
  const createIcon = (name: string) => (props: SVGProps<SVGSVGElement>) => <svg data-icon={name} {...props} />;

  return {
    ...icons,
    ServiceInfoOutline: createIcon('info'),
    ServiceCheckOutline: createIcon('success'),
    ServiceCloseCircleOutline: createIcon('error'),
    ServiceErrorOutline: createIcon('warning'),
  };
});

const STATUS_ICON_CASES = [
  ['info', 'info', '--admiral-color-primary-text-1-rest'],
  ['success', 'success', '--admiral-color-success-text-1-rest'],
  ['error', 'error', '--admiral-color-error-text-1-rest'],
  ['warning', 'warning', '--admiral-color-warning-text-1-rest'],
] as const;

describe('Modal subcomponents', () => {
  afterEach(() => {
    cleanup();
  });

  it.each([false, true])('renders ModalTitle as a level 2 heading when mobile is %s', (mobile) => {
    render(
      <Modal mobile={mobile}>
        <ModalTitle data-testid="title">Modal title</ModalTitle>
      </Modal>,
    );

    const title = screen.getByRole('heading', { level: 2, name: 'Modal title' });
    expect(title).toHaveAttribute('data-testid', 'title');
  });

  it.each([
    [true, '32px'],
    [false, '0px'],
  ] as const)('reserves title space for the close icon when showCloseIcon is %s', (showCloseIcon, marginRight) => {
    render(
      <Modal showCloseIcon={showCloseIcon}>
        <ModalTitle>Modal title</ModalTitle>
      </Modal>,
    );

    expect(screen.getByRole('heading', { name: 'Modal title' })).toHaveStyle({ marginRight });
  });

  it('forwards attributes to ModalContent', () => {
    render(
      <Modal>
        <ModalContent data-testid="content" aria-label="Details">
          Content
        </ModalContent>
      </Modal>,
    );

    expect(screen.getByTestId('content')).toHaveAccessibleName('Details');
    expect(screen.getByTestId('content')).toHaveTextContent('Content');
  });

  it.each([
    [false, 'row-reverse'],
    [true, 'column-reverse'],
  ] as const)('uses the expected button order when mobile is %s', (mobile, flexDirection) => {
    render(
      <Modal mobile={mobile}>
        <ModalButtonPanel data-testid="button-panel">Actions</ModalButtonPanel>
      </Modal>,
    );

    expect(screen.getByTestId('button-panel')).toHaveStyle({ flexDirection });
  });

  it.each(STATUS_ICON_CASES)(
    'renders the decorative %s icon with its semantic color token',
    (status, iconName, colorToken) => {
      render(
        <Modal>
          <ModalStatusIcon data-testid="status-icon" status={status} />
        </Modal>,
      );

      const wrapper = screen.getByTestId('status-icon');
      const icon = wrapper.querySelector('svg');

      expect(icon).toHaveAttribute('data-icon', iconName);
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      expect(getComputedStyle(wrapper).color).toContain(`var(${colorToken},`);
    },
  );

  it('covers every supported status in the icon mapping', () => {
    expect(STATUS_ICON_CASES.map(([status]) => status)).toEqual([...MODAL_STATUS_ICON_TYPES]);
  });
});
