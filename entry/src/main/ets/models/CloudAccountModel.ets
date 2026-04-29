// CloudUserProfile 描述登录后的账号资料，后续可由 Account Kit 返回值填充。
export interface CloudUserProfile {
  userId: string;
  displayName: string;
  provider: string;
  openId: string;
  unionId: string;
  authToken?: string;
  avatarUrl: string;
  loginAt: string;
}
