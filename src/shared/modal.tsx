import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const Modal = ({
  children,
  title,
  description,
  open,
  onClose,
  isTriggerAvailable,
  trigger,
}: {
  children: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  open?: boolean;
  onClose?: () => void;
  isTriggerAvailable?: boolean;
  trigger?: React.ReactNode;
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      {isTriggerAvailable && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          {title && <DialogTitle>{title}</DialogTitle>}
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
};
