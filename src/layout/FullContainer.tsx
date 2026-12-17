import { cn } from '@utils/classname';

const FullContainer = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  return (
    <div
      className={cn(
        'container mx-auto my-10 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-48',
        'has-[>[data-deferred]]:grid has-[>[data-deferred]]:flex-1',
        className,
      )}
    >
      {children}
    </div>
  );
};

export default FullContainer;
