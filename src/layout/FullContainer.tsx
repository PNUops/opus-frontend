import { cn } from '@utils/classname';

const FullContainer = ({
  children,
  fillViewport = true,
  className,
}: {
  children: React.ReactNode;
  fillViewport?: boolean;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        'container mx-auto my-10 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-48',
        fillViewport && 'min-h-screen',
        className,
      )}
    >
      {children}
    </div>
  );
};

export default FullContainer;
