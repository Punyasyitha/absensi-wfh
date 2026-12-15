import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PhotoUpload } from '../components/PhotoUpload';

// applyAccept:false agar validasi di komponen (bukan filter bawaan browser) yang diuji
const user = () => userEvent.setup({ applyAccept: false });

describe('PhotoUpload', () => {
  it('menolak file yang bukan gambar', async () => {
    const onChange = vi.fn();
    render(<PhotoUpload file={null} onChange={onChange} />);
    const berkas = new File(['halo'], 'catatan.txt', { type: 'text/plain' });
    await user().upload(screen.getByTestId('input-file'), berkas);
    expect(screen.getByRole('alert')).toHaveTextContent(/JPG, PNG, atau WEBP/);
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('menolak foto lebih dari 2 MB', async () => {
    const onChange = vi.fn();
    render(<PhotoUpload file={null} onChange={onChange} />);
    const besar = new File([new Uint8Array(3 * 1024 * 1024)], 'besar.png', { type: 'image/png' });
    await user().upload(screen.getByTestId('input-file'), besar);
    expect(screen.getByRole('alert')).toHaveTextContent(/maksimal 2 MB/);
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('menerima gambar yang valid, juga dari input kamera', async () => {
    const onChange = vi.fn();
    render(<PhotoUpload file={null} onChange={onChange} />);
    const foto = new File([new Uint8Array(100)], 'foto.png', { type: 'image/png' });
    await user().upload(screen.getByTestId('input-kamera'), foto);
    expect(onChange).toHaveBeenCalledWith(foto);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('menampilkan pratinjau saat ada file', () => {
    const foto = new File([new Uint8Array(2048)], 'foto.png', { type: 'image/png' });
    render(<PhotoUpload file={foto} onChange={vi.fn()} />);
    expect(screen.getByAltText('Pratinjau foto bukti')).toBeInTheDocument();
    expect(screen.getByText('foto.png')).toBeInTheDocument();
  });
});
