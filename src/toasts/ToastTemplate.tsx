import Toast from 'react-bootstrap/Toast';
interface ToastTemplateProps {
  title: string;
  message: string;
  onClose?: () => void;
  show?: boolean;
}
export function ToastTemplate({ title, message, onClose, show }: ToastTemplateProps) {
  return (
    <Toast show={show} onClose={onClose}>
      <Toast.Header>
        <strong className="me-auto">{title}</strong>
      </Toast.Header>
      <Toast.Body>{message}</Toast.Body>
    </Toast>
  );
}
