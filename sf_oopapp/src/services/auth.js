import { getFromStorage } from "../utils";

export function authUser(login, password) {
  const users = getFromStorage("users") || [];

  return users.find(
    (user) => user.login === login && user.password === password,
  );
}
