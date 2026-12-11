import { ButtonLoadingContent, type ButtonLoadingProps } from '@components/ui/ButtonLoading';

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonLoadingProps {
  className?: string;
}

const RoundedButton = ({ className = '', children, loading, loadingVariant, disabled, ...props }: Props) => {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || props['aria-busy']}
      className={`border-lightGray hover:bg-mainGreen rounded-full border p-1 hover:text-white md:p-3 ${className}`}
    >
      <ButtonLoadingContent loading={loading} loadingVariant={loadingVariant}>
        {children}
      </ButtonLoadingContent>
    </button>
  );
};

export default RoundedButton;
