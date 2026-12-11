import { Button } from '@components/ui/button';
import { Link } from 'react-router-dom';

interface Props {
  email: string;
}

const FindEmailResult = ({ email }: Props) => {
  return (
    <div className="my-10 flex flex-col items-center gap-10">
      <p className="text-xl">
        <span className="font-bold">{`"${email}"`}</span>
        입니다.
      </p>
      <Button
        asChild
        variant="outline"
        className="hover:bg-mainGreen h-auto min-w-32 rounded-full bg-transparent p-1 text-center text-base font-normal shadow-none hover:text-white md:p-3"
      >
        <Link to="/signin">로그인</Link>
      </Button>
    </div>
  );
};

export default FindEmailResult;
