import { API_BASE_URL } from '../../constants/env';
import { mockSignInResponsesByEmail } from '../data/sign-in';
import { invitationSignIn } from '../data/invitations';
import { http, HttpResponse } from 'msw';
import { SignInRequestDto } from '@dto/signInDto';

export const signInHandlers = [
  http.post(`${API_BASE_URL}/api/sign-in`, async ({ request }) => {
    const { email, password } = (await request.json()) as SignInRequestDto;
    const response = mockSignInResponsesByEmail[email];

    if (response && password === 'test') {
      return HttpResponse.json(await invitationSignIn(response));
    }

    return response
      ? HttpResponse.json({ message: '비밀번호가 틀렸습니다.' }, { status: 400 })
      : HttpResponse.json({ message: '회원을 찾을 수 없습니다.' }, { status: 404 });
  }),
];
