export const AdminFormError = ({ id, message }: { id?: string; message?: string }) =>
  message ? (
    <p id={id} role="alert" className="text-destructive text-sm leading-6 break-words">
      {message}
    </p>
  ) : null;
