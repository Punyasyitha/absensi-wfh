import { AuthImage } from './AuthImage';
import { Modal } from './ui/Modal';

export function FotoModal({ path, onClose }: { path: string | null; onClose: () => void }) {
  return (
    <Modal open={path !== null} title="Foto bukti" onClose={onClose}>
      {path && <AuthImage path={path} alt="Foto bukti absensi" className="mx-auto max-h-[70vh] rounded-lg" />}
    </Modal>
  );
}
