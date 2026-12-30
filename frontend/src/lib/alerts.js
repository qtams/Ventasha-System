import Swal from 'sweetalert2'

const BTN = 'rounded-md px-3.5 py-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2'

// SweetAlert2 restyled with the app's colours.
const classes = (tone) => ({
  popup: 'rounded-xl! border! border-line! bg-surface! p-6! shadow-xl! text-left!',
  title: 'text-base! leading-snug! font-semibold! text-ink! p-0! text-left!',
  htmlContainer: 'text-sm! leading-relaxed! text-muted! m-0! mt-1.5! p-0! text-left!',
  actions: 'gap-2! mt-6! mb-0! justify-end! w-full! p-0!',
  confirmButton: `${BTN} ${tone === 'danger' ? 'bg-danger text-white hover:opacity-85' : 'bg-accent text-white hover:bg-accent-dark'}`,
  cancelButton: `${BTN} border border-line text-ink hover:bg-hover`,
})

// Ask before doing something. Resolves true when confirmed.
// tone: 'default' or 'danger' (red button, for deletes).
export async function confirm({ title, text, confirmText = 'Confirm', tone = 'default' }) {
  const result = await Swal.fire({
    title,
    text,
    width: 420,
    buttonsStyling: false,
    reverseButtons: true,
    showCancelButton: true,
    confirmButtonText: confirmText,
    focusCancel: tone === 'danger',
    showClass: { popup: 'drop-in', backdrop: 'swal2-backdrop-show' },
    hideClass: { popup: 'drop-out', backdrop: 'swal2-backdrop-hide' },
    customClass: classes(tone),
  })
  return result.isConfirmed
}

const SCAN_COLORS = { ok: 'bg-success!', refused: 'bg-danger!', failed: 'bg-ink!' }

// Full-colour result of a wristband scan, readable from a distance.
// kind: 'ok' (closes by itself), 'refused' or 'failed' (stay until closed or the next scan).
// focusBack: gets the cursor back at once, so the scanner keeps working while this is open.
export function scanAlert({ kind, title, text, date, note, focusBack }) {
  Swal.fire({
    titleText: title,
    text: date ? `${text}\n${date}` : text,
    footer: note,
    icon: { ok: 'success', refused: 'error', failed: 'warning' }[kind],
    iconColor: '#fff',
    width: 560,
    timer: kind === 'ok' ? 2500 : undefined,
    showConfirmButton: kind !== 'ok',
    confirmButtonText: 'OK',
    buttonsStyling: false,
    heightAuto: false,
    returnFocus: false,
    didOpen: focusBack,
    showClass: { popup: 'drop-in', backdrop: 'swal2-backdrop-show' },
    hideClass: { popup: 'drop-out', backdrop: 'swal2-backdrop-hide' },
    customClass: {
      popup: `rounded-2xl! p-8! text-white! shadow-2xl! ${SCAN_COLORS[kind]}`,
      icon: 'mt-0! mb-5! scale-125',
      title: 'p-0! text-4xl! leading-tight! font-bold! text-white! sm:text-5xl!',
      htmlContainer: 'm-0! mt-3! p-0! text-xl! whitespace-pre-line! text-white!',
      footer: 'order-1 m-0! mt-5! border-white/35! p-0! pt-5! text-2xl! font-semibold! text-white!',
      actions: 'order-2 mt-6! mb-0!',
      confirmButton: 'min-h-12 rounded-lg bg-white px-10 text-base font-semibold text-ink outline-none hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2',
    },
  })
}

export { Swal }
