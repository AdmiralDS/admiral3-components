import { getScrollContainer, lockScroll } from './scrollLock';

interface Container {
  container: HTMLElement;
  modals: HTMLElement[];
  restore: null | (() => void);
}

/**
 * Управляет регистрацией Modal и scroll locking для каждого контейнера.
 * Стили контейнера восстанавливаются после удаления последнего Modal.
 * Реализация основана на MUI ModalManager:
 * https://github.com/mui/material-ui/blob/c44c7ec0f0aa98bab878a0f34590a66b39ae439a/packages/mui-material/src/Modal/ModalManager.ts
 */
export class ModalManager {
  private containers: Container[] = [];
  private modals: HTMLElement[] = [];

  isTopModal(modalElement: HTMLElement): boolean {
    return this.modals[this.modals.length - 1] === modalElement;
  }

  add(modalElement: HTMLElement, container: HTMLElement): number {
    let modalIndex = this.modals.indexOf(modalElement);
    if (modalIndex !== -1) {
      return modalIndex;
    }

    modalIndex = this.modals.length;
    this.modals.push(modalElement);

    const scrollContainer = getScrollContainer(container);
    const containerIndex = this.containers.findIndex((item) => item.container === scrollContainer);
    if (containerIndex !== -1) {
      this.containers[containerIndex].modals.push(modalElement);
      return modalIndex;
    }

    this.containers.push({
      modals: [modalElement],
      container: scrollContainer,
      restore: null,
    });

    return modalIndex;
  }

  mount(modalElement: HTMLElement): void {
    const containerIndex = this.containers.findIndex((item) => item.modals.indexOf(modalElement) !== -1);
    const containerInfo = this.containers[containerIndex];

    if (!containerInfo.restore) {
      containerInfo.restore = lockScroll(containerInfo.container);
    }
  }

  remove(modalElement: HTMLElement): number {
    const modalIndex = this.modals.indexOf(modalElement);

    if (modalIndex === -1) {
      return modalIndex;
    }

    const containerIndex = this.containers.findIndex((item) => item.modals.indexOf(modalElement) !== -1);
    const containerInfo = this.containers[containerIndex];

    containerInfo.modals.splice(containerInfo.modals.indexOf(modalElement), 1);
    this.modals.splice(modalIndex, 1);

    if (containerInfo.modals.length === 0) {
      if (containerInfo.restore) {
        containerInfo.restore();
      }
      this.containers.splice(containerIndex, 1);
    }

    return modalIndex;
  }
}

export const manager = new ModalManager();
