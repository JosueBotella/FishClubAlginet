import { Modal, Text, Button, Group, Stack } from '@mantine/core';

interface ConfirmationModalProps {
  opened: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationModal({
  opened,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  confirmColor = 'embalse',
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  const useEmbalseCta = confirmColor === 'embalse' || confirmColor === 'blue';

  return (
    <Modal
      opened={opened}
      onClose={onCancel}
      title={title}
      size="sm"
      centered
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          {description}
        </Text>
        <Group justify="flex-end" gap="sm" wrap="wrap">
          <Button
            type="button"
            className="embalse-secondary-btn"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            className={useEmbalseCta ? 'embalse-cta' : undefined}
            color={useEmbalseCta ? undefined : confirmColor}
            onClick={onConfirm}
            loading={isLoading}
          >
            {confirmLabel}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
