import SignInForm from './SignInForm';
import SignInOptions from './SignInOptions';
import { Link, useLocation } from 'react-router-dom';
import { safeInvitationPath } from '@utils/invitation';

const SignInPage = () => {
  const invitation = safeInvitationPath(useLocation().state?.invitation);
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
      {invitation && <p>초대받은 이메일의 계정으로 로그인해 주세요.</p>}
      <SignInForm invitation={invitation} />
      {invitation ? (
        <Link className="text-center underline" to={invitation} replace>
          초대 화면으로 돌아가기
        </Link>
      ) : (
        <SignInOptions />
      )}
    </div>
  );
};
export default SignInPage;
