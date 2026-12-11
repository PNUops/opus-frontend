import SignUpForm from './SignUpForm';

const SignUpPage = () => {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl leading-tight font-semibold tracking-tight">회원가입</h1>
      </div>
      <SignUpForm />
    </div>
  );
};

export default SignUpPage;
