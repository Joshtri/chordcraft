import { AlertDialog } from '@base-ui/react/alert-dialog';
import { LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/components/ui/Button';
import {
  backdropClass,
  buttonClass,
  dialogActionsClass,
  dialogClass,
  dialogTextClass,
  dialogTitleClass,
} from '../ui/components/ui/recipes';
import { useSignedInAuth } from './AuthGate';

/** Confirms before logging out. Songs on the device stay. */
export function LogOutDialog({ open, onOpenChange }: { open: boolean; onOpenChange(open: boolean): void }) {
  const { user, logOut } = useSignedInAuth();
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    await logOut();
  }

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        onOpenChange(next);
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className={backdropClass} />
        <AlertDialog.Popup className={dialogClass}>
          <AlertDialog.Title className={dialogTitleClass}>Log out?</AlertDialog.Title>
          <AlertDialog.Description className={dialogTextClass}>
            You can keep using ChordCraft without an account, and log in again as {user.email} any time. Songs saved on this device are kept.
          </AlertDialog.Description>
          <div className={dialogActionsClass}>
            <AlertDialog.Close className={buttonClass({ variant: 'ghost' })} disabled={busy}>
              Cancel
            </AlertDialog.Close>
            <Button variant="primary" onClick={() => void confirm()} disabled={busy}>
              {busy && <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden />}
              {busy ? 'Logging out…' : 'Log out'}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
