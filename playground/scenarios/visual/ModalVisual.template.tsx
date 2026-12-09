import { useId, useState, type ReactNode } from 'react';

import styled, { css } from 'styled-components';

import {
  Button,
  Modal,
  ModalButtonPanel,
  ModalContent,
  ModalStatusIcon,
  ModalTitle,
  type ModalProps,
  type ModalStatusIconType,
} from '@admiral-ds/admiral3-components';

import {
  VisualGroup,
  VisualGroups,
  VisualGroupTitle,
  VisualLayout,
  VisualSamples,
  VisualSection,
  VisualTitle,
} from './VisualLayout';

const PARAGRAPH =
  'Экстраполяция расширения Вселенной назад во времени приводит к точке космической сингулярности, вблизи которой известные законы физики перестают работать.';

const Preview = styled.div<{ $width?: number }>`
  position: relative;
  width: ${({ $width = 600 }) => $width}px;
  max-width: 100%;
  height: 400px;
  overflow: hidden;
  background: var(--admiral-color-neutral-base-1-rest);
`;

const containedOverlay = css`
  position: absolute;
`;

const CustomContent = styled.div`
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 16px;
  align-items: center;
`;

const CustomMarker = styled.div`
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 50%;
  background: var(--admiral-color-primary-primary-10, #e8f2ff);
  color: var(--admiral-color-primary-text-1-rest, #0062c8);
  font-size: 24px;
`;

interface ModalSampleProps extends Pick<ModalProps, 'mobile' | 'showCloseIcon' | 'style' | 'width'> {
  children: (titleId: string) => ReactNode;
  previewWidth?: number;
}

const ModalSample = ({ children, previewWidth, style, ...props }: ModalSampleProps) => {
  const titleId = useId();
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <Preview ref={setContainer} $width={previewWidth}>
      {container && (
        <Modal
          {...props}
          aria-labelledby={titleId}
          container={container}
          overlayStyles={{ cssMixin: containedOverlay }}
          style={{ maxHeight: 'calc(100% - 32px)', ...style }}
        >
          {children(titleId)}
        </Modal>
      )}
    </Preview>
  );
};

const DefaultContent = ({ titleId, oneButton = false }: { titleId: string; oneButton?: boolean }) => (
  <>
    <ModalTitle id={titleId}>Заголовок модального окна</ModalTitle>
    <ModalContent>{PARAGRAPH}</ModalContent>
    <ModalButtonPanel>
      <Button dimension="m">Подтвердить</Button>
      {!oneButton && (
        <Button appearance="outline" dimension="m">
          Отмена
        </Button>
      )}
    </ModalButtonPanel>
  </>
);

const StatusContent = ({ status, titleId }: { status: ModalStatusIconType; titleId: string }) => (
  <>
    <ModalStatusIcon status={status} />
    <ModalTitle id={titleId}>Статус операции</ModalTitle>
    <ModalContent>{PARAGRAPH}</ModalContent>
    <ModalButtonPanel>
      <Button dimension="m">Понятно</Button>
    </ModalButtonPanel>
  </>
);

const SampleGroup = ({ children, title }: { children: ReactNode; title: string }) => (
  <VisualGroup>
    <VisualGroupTitle>{title}</VisualGroupTitle>
    <VisualSamples>{children}</VisualSamples>
  </VisualGroup>
);

export const ModalVisualTemplate = () => (
  <VisualLayout>
    <VisualSection>
      <VisualTitle>Layout</VisualTitle>
      <VisualGroups>
        <SampleGroup title="Desktop">
          <ModalSample width={480}>{(titleId) => <DefaultContent titleId={titleId} />}</ModalSample>
        </SampleGroup>
        <SampleGroup title="Mobile">
          <ModalSample mobile previewWidth={375} width={343}>
            {(titleId) => <DefaultContent titleId={titleId} />}
          </ModalSample>
        </SampleGroup>
        <SampleGroup title="Without close icon">
          <ModalSample showCloseIcon={false} width={480}>
            {(titleId) => <DefaultContent titleId={titleId} />}
          </ModalSample>
        </SampleGroup>
        <SampleGroup title="One button">
          <ModalSample width={480}>{(titleId) => <DefaultContent oneButton titleId={titleId} />}</ModalSample>
        </SampleGroup>
        <SampleGroup title="Narrow container">
          <ModalSample previewWidth={360} width={480}>
            {(titleId) => <DefaultContent titleId={titleId} />}
          </ModalSample>
        </SampleGroup>
      </VisualGroups>
    </VisualSection>

    <VisualSection>
      <VisualTitle>Status icons</VisualTitle>
      <VisualGroups>
        {(['info', 'success', 'warning', 'error'] as const).map((status) => (
          <SampleGroup key={status} title={status}>
            <ModalSample width={480}>{(titleId) => <StatusContent status={status} titleId={titleId} />}</ModalSample>
          </SampleGroup>
        ))}
      </VisualGroups>
    </VisualSection>

    <VisualSection>
      <VisualTitle>Content</VisualTitle>
      <VisualGroups>
        <SampleGroup title="Long title">
          <ModalSample width={480}>
            {(titleId) => (
              <>
                <ModalTitle id={titleId}>
                  Подтвердите изменение параметров обслуживания корпоративного клиента
                </ModalTitle>
                <ModalContent>{PARAGRAPH}</ModalContent>
                <ModalButtonPanel>
                  <Button dimension="m">Подтвердить</Button>
                  <Button appearance="outline" dimension="m">
                    Отмена
                  </Button>
                </ModalButtonPanel>
              </>
            )}
          </ModalSample>
        </SampleGroup>
        <SampleGroup title="Scrollable content">
          <ModalSample width={480}>
            {(titleId) => (
              <>
                <ModalTitle id={titleId}>Условия обслуживания</ModalTitle>
                <ModalContent>
                  {Array.from({ length: 8 }, (_, index) => (
                    <p key={index}>{PARAGRAPH}</p>
                  ))}
                </ModalContent>
                <ModalButtonPanel>
                  <Button dimension="m">Принять</Button>
                  <Button appearance="outline" dimension="m">
                    Отмена
                  </Button>
                </ModalButtonPanel>
              </>
            )}
          </ModalSample>
        </SampleGroup>
        <SampleGroup title="Custom content">
          <ModalSample width={480}>
            {(titleId) => (
              <>
                <ModalTitle id={titleId}>Новый документ</ModalTitle>
                <ModalContent>
                  <CustomContent>
                    <CustomMarker aria-hidden="true">✓</CustomMarker>
                    <div>
                      <strong>Документ сформирован</strong>
                      <div>Он доступен для скачивания в формате PDF.</div>
                    </div>
                  </CustomContent>
                </ModalContent>
                <ModalButtonPanel>
                  <Button dimension="m">Скачать</Button>
                </ModalButtonPanel>
              </>
            )}
          </ModalSample>
        </SampleGroup>
      </VisualGroups>
    </VisualSection>
  </VisualLayout>
);
