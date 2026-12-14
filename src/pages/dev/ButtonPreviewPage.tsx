import { useEffect, useState, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button, type ButtonProps } from '@components/ui/button';
import FullContainer from '@layout/FullContainer';
import { authPrimaryButtonClass } from '@pages/auth/styles';

type ButtonExampleProps = Pick<ButtonProps, 'variant' | 'size' | 'loadingVariant' | 'aria-label' | 'className'> & {
  title: string;
  children: ReactNode;
};

function ButtonExample({ title, children, ...props }: ButtonExampleProps) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 2000);
    return () => window.clearTimeout(timer);
  }, [loading]);

  return (
    <li className="border-lightGray flex min-h-28 flex-col items-start justify-between gap-3 rounded-lg border bg-white p-4">
      <span className="text-sm text-neutral-600">{title}</span>
      <Button {...props} type="button" loading={loading} onClick={() => setLoading(true)}>
        {children}
      </Button>
    </li>
  );
}

export default function ButtonPreviewPage() {
  return (
    <FullContainer>
      <section className="mx-auto flex max-w-4xl flex-col gap-5" aria-labelledby="button-preview-title">
        <div>
          <h1 id="button-preview-title" className="text-2xl font-semibold text-neutral-900">
            버튼 미리보기
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Tab으로 이동해 포커스 효과를 확인하세요. 버튼을 누르면 2초 동안 로딩 표시가 나타납니다.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <ButtonExample title="Filled · default">저장</ButtonExample>
          <ButtonExample title="Filled · mainBlue" className={authPrimaryButtonClass}>
            로그인
          </ButtonExample>
          <ButtonExample
            title="Filled · mainGreen"
            className="bg-mainGreen hover:bg-mainGreen/90 text-white [--button-accent:var(--color-mainGreen)]"
          >
            등록
          </ButtonExample>
          <ButtonExample title="Outlined · outline" variant="outline">
            수정
          </ButtonExample>
          <ButtonExample title="Text · ghost" variant="ghost">
            취소
          </ButtonExample>
          <ButtonExample title="Secondary" variant="secondary">
            다음
          </ButtonExample>
          <ButtonExample title="Destructive" variant="destructive">
            삭제
          </ButtonExample>
          <ButtonExample title="Link" variant="link">
            자세히 보기
          </ButtonExample>
          <ButtonExample title="Icon · spinner" variant="outline" size="icon" aria-label="새로고침">
            <RefreshCw aria-hidden />
          </ButtonExample>
          <ButtonExample title="Dot flashing" loadingVariant="flashing">
            인증 확인
          </ButtonExample>
        </ul>
      </section>
    </FullContainer>
  );
}
