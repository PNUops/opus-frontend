import SignInForm from './SignInForm';
import SignInOptions from './SignInOptions';
import { Link, useLocation } from 'react-router-dom';
import { safeInvitationPath } from '@utils/invitation';

const SignInPage = () => {
  const invitation = safeInvitationPath(useLocation().state?.invitation);
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
      <h1 className="text-center text-3xl leading-tight font-semibold tracking-tight">로그인</h1>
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
