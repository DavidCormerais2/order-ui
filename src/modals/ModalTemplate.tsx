import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';
interface ModalTemplateProps {
  title: string;
  children: React.ReactNode;
  show: boolean;
  onClose: () => void;
  onConfirm?: () => void;
}
export function ModalTemplate({ title, children, show, onClose, onConfirm }: ModalTemplateProps) {
  return (
    <Modal show={show} onHide={onClose}>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>

      <Modal.Body>{children}</Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        {onConfirm && (
          <Button variant="primary" onClick={onConfirm}>
            Confirm
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
