'use client'
import { Dialog, type DialogProps } from './dialog.js'

export type DrawerProps = Omit<DialogProps, 'variant'>
export function Drawer(props: DrawerProps) {
  return <Dialog {...props} variant="drawer" />
}

export {
  DialogTrigger as DrawerTrigger,
  DialogPortal as DrawerPortal,
  DialogOverlay as DrawerOverlay,
  DialogContent as DrawerContent,
  DialogHeader as DrawerHeader,
  DialogTitle as DrawerTitle,
  DialogDescription as DrawerDescription,
  DialogBody as DrawerBody,
  DialogFooter as DrawerFooter,
  DialogClose as DrawerClose,
  type DialogOverlayProps as DrawerOverlayProps,
  type DialogContentProps as DrawerContentProps,
} from './dialog.js'
